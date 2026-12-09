/**
 * Request body validation with Zod.
 * @module middleware/validate-body
 */
import { AppError, ErrorCode } from "../errors.js";

/**
 * Validates `req.body` against a Zod schema and replaces it with the parsed value.
 * Responds 400 with per-field messages when validation fails.
 * @param {import("zod").ZodTypeAny} schema
 * @returns {import("express").RequestHandler}
 */
export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const fields = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join(".") || "body";
        fields[key] ??= issue.message;
      }
      return next(new AppError(400, ErrorCode.VALIDATION_FAILED, "Some fields are invalid", fields));
    }
    req.body = result.data;
    next();
  };
}
