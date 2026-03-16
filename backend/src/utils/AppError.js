export class AppError extends Error {
  /**
   * @param {string} message   - Human-readable error message (sent to client for operational errors)
   * @param {number} statusCode - HTTP status code
   * @param {Array}  fields    - Optional [{ field, message }] for validation errors
   */
  constructor(message, statusCode, fields = null) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.fields = fields;
    Error.captureStackTrace(this, this.constructor);
  }
}