/**
 * Final error handling: one response shape, no leaked internals.
 * @module middleware/error-handler
 */
import { AppError, ErrorCode } from "../errors.js";

/** Responds 404 for any unmatched /api route. */
export function notFoundHandler(_req, _res, next) {
  next(new AppError(404, ErrorCode.NOT_FOUND, "Not found"));
}

/**
 * Turns AppError into `{ error: { code, message, fields? } }`; anything else is a generic 500.
 * @type {import("express").ErrorRequestHandler}
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    const body = { code: err.code, message: err.message };
    if (err.fields) body.fields = err.fields;
    return res.status(err.status).json({ error: body });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: { code: ErrorCode.VALIDATION_FAILED, message: "Malformed JSON" } });
  }
  console.error("Unhandled error", err);
  res.status(500).json({ error: { code: ErrorCode.INTERNAL_ERROR, message: "Something went wrong" } });
}
