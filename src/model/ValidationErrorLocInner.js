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
 * One step of the path to an invalid field: a field name, or an index in a list.
 * The wire value is a plain String or Number, so it is passed through as is instead of being wrapped.
 * @module model/ValidationErrorLocInner
 * @version 0.1.0
 */
class ValidationErrorLocInner {
    /**
     * Returns the value received from the server, unchanged.
     * @param {String|Number} data The value of the property.
     * @return {String|Number} The same value.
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
        if (typeof data === 'string' || Number.isInteger(data)) {
            return true;
        }
        throw new Error("Expected `ValidationErrorLocInner` to be a string or an integer but got " + JSON.stringify(data));
    }
}

export default ValidationErrorLocInner;
