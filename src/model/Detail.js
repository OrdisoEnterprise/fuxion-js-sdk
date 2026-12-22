/**
 * Fuxion Server
 * REST API Server of Fuxion
 *
 * The version of the OpenAPI document: 0.1.0
 * 
 *
 * NOTE: Hand-written. The OpenAPI JavaScript generator does not support `anyOf` and emits an empty
 * module for this model, so this file is listed in .openapi-generator-ignore.
 *
 */

/**
 * Error detail: a message, or a map of strings such as {code, reason}.
 * The wire value is a plain String or Object, so it is passed through as is instead of being wrapped.
 * @module model/Detail
 * @version 0.1.0
 */
class Detail {
    /**
     * Returns the value received from the server, unchanged.
     * @param {String|Object} data The value of the property.
     * @return {String|Object} The same value.
     */
    static constructFromObject(data) {
        return data;
    }

    /**
     * Validates that the data matches one of the accepted types.
     * @param {*} data The value of the property.
     * @return {boolean} true when the value is valid.
     */
    static validateJSON(data) {
        if (typeof data === 'string' ||
            (data !== null && typeof data === 'object' && !Array.isArray(data) &&
                Object.values(data).every((value) => typeof value === 'string'))) {
            return true;
        }
        throw new Error("Expected `Detail` to be a string or a map of strings but got " + JSON.stringify(data));
    }
}

export default Detail;
