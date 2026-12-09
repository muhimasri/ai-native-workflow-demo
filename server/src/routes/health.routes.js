/**
 * Health routes.
 * @module routes/health
 */
import { Router } from "express";
import { getHealth } from "../controllers/health.controller.js";

/** Builds the router mounted at /api/health. */
export function healthRoutes() {
  const router = Router();
  router.get("/", getHealth);
  return router;
}
