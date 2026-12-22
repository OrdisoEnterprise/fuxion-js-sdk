'use strict';

// Hand-written tests: they run the client against a local HTTP server, unlike the generated stubs in
// test/api and test/model.

const http = require('http');
const expect = require('expect.js');
const FuxionServer = require('../../src/index');

const ACCOUNT = {
  id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  bank_name: 'BBVA',
  account_id: 'ES00',
  account_name: 'Nómina',
};

describe('ApiClient over HTTP', () => {
  let server;
  let client;
  let requests;
  let reply;

  beforeEach((done) => {
    requests = [];
    reply = { status: 200, body: {}, headers: {} };
    server = http.createServer((req, res) => {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => {
        requests.push({ method: req.method, url: req.url, headers: req.headers, body });
        res.writeHead(reply.status, { 'Content-Type': 'application/json', ...reply.headers });
        res.end(JSON.stringify(reply.body));
      });
    });
    server.listen(0, '127.0.0.1', () => {
      client = new FuxionServer.ApiClient(`http://127.0.0.1:${server.address().port}/fuxion-server/`);
      done();
    });
  });

  afterEach((done) => {
    server.close(done);
    server.closeAllConnections();
  });

  it('sends the bearer token and turns the response into models', (done) => {
    reply.body = [ACCOUNT];
    client.authentications.OAuth2PasswordBearer.accessToken = 'token-123';

    new FuxionServer.AccountsApi(client).restReadItemsApiAccountsGet({ skip: 5, limit: 10 }, (error, data) => {
      if (error) return done(error);
      expect(requests[0].method).to.be('GET');
      expect(requests[0].url).to.be('/fuxion-server/api/accounts/?skip=5&limit=10');
      expect(requests[0].headers.authorization).to.be('Bearer token-123');
      expect(data).to.have.length(1);
      expect(data[0]).to.be.a(FuxionServer.AccountReturnSchema);
      expect(data[0].account_name).to.be('Nómina');
      done();
    });
  });

  it('sends JSON bodies', (done) => {
    reply.body = ACCOUNT;
    const { id, ...account } = ACCOUNT;

    new FuxionServer.AccountsApi(client).restCreateItemApiAccountsPost(account, (error, data) => {
      if (error) return done(error);
      expect(requests[0].headers['content-type']).to.be('application/json');
      expect(JSON.parse(requests[0].body)).to.eql(account);
      expect(data.id).to.be(id);
      done();
    });
  });

  it('sends the login as a URL-encoded form', (done) => {
    reply.body = { access_token: 'abc', token_type: 'bearer' };

    new FuxionServer.AuthApi(client).authJwtLoginAuthJwtLoginPost('a@b.es', 'p&ss', {}, (error, data) => {
      if (error) return done(error);
      expect(requests[0].headers['content-type']).to.be('application/x-www-form-urlencoded');
      expect(new URLSearchParams(requests[0].body).get('username')).to.be('a@b.es');
      expect(new URLSearchParams(requests[0].body).get('password')).to.be('p&ss');
      expect(data.access_token).to.be('abc');
      done();
    });
  });

  it('reports HTTP errors to the callback', (done) => {
    reply.status = 401;
    reply.body = { detail: 'Unauthorized' };

    new FuxionServer.AccountsApi(client).restReadItemsApiAccountsGet({}, (error, data, response) => {
      expect(error.status).to.be(401);
      expect(data).to.be(null);
      expect(response.body.detail).to.be('Unauthorized');
      done();
    });
  });

  it('sends back saved cookies when they are enabled', (done) => {
    reply.body = [];
    reply.headers = { 'Set-Cookie': 'session=xyz; Path=/' };
    client.enableCookies = true;
    const api = new FuxionServer.AccountsApi(client);

    api.restReadItemsApiAccountsGet({}, (firstError) => {
      if (firstError) return done(firstError);
      api.restReadItemsApiAccountsGet({}, (error) => {
        if (error) return done(error);
        expect(requests[1].headers.cookie).to.be('session=xyz');
        done();
      });
    });
  });
});

describe('anyOf models', () => {
  it('reads an error whose detail is a message', () => {
    const data = { detail: 'LOGIN_BAD_CREDENTIALS' };
    expect(FuxionServer.ErrorModel.validateJSON(data)).to.be(true);
    expect(FuxionServer.ErrorModel.constructFromObject(data).detail).to.be('LOGIN_BAD_CREDENTIALS');
  });

  it('reads an error whose detail is a map', () => {
    const data = { detail: { code: 'REGISTER_INVALID_PASSWORD', reason: 'Too short' } };
    expect(FuxionServer.ErrorModel.validateJSON(data)).to.be(true);
    expect(FuxionServer.ErrorModel.constructFromObject(data).detail).to.eql(data.detail);
  });

  it('reads the path of a validation error', () => {
    const data = { detail: [{ loc: ['body', 0, 'amount'], msg: 'Field required', type: 'missing' }] };
    expect(FuxionServer.HTTPValidationError.validateJSON(data)).to.be(true);
    expect(FuxionServer.HTTPValidationError.constructFromObject(data).detail[0].loc).to.eql(['body', 0, 'amount']);
  });

  it('rejects values of any other type', () => {
    expect(() => FuxionServer.Detail.validateJSON([1])).to.throwError();
    expect(() => FuxionServer.ValidationErrorLocInner.validateJSON(1.5)).to.throwError();
  });
});
