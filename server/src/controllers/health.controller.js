/**
 * Health check controller.
 * @module controllers/health
 */

/**
 * Reports that the API is up.
 * @type {import("express").RequestHandler}
 */
export function getHealth(_req, res) {
  res.json({ status: "ok" });
}
