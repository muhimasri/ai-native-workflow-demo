/**
 * Application errors with an HTTP status and a stable machine-readable code.
 * @module errors
 */

export const ErrorCode = Object.freeze({
  VALIDATION_FAILED: "VALIDATION_FAILED",
  UNAUTHORIZED: "UNAUTHORIZED",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  INTERNAL_ERROR: "INTERNAL_ERROR",
});

/** An error the error handler turns into `{ error: { code, message, fields? } }`. */
export class AppError extends Error {
  /**
   * @param {number} status HTTP status code
   * @param {string} code one of ErrorCode
   * @param {string} message safe to show to the client
   * @param {Record<string, string>} [fields] per-field messages for validation errors
   */
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}
