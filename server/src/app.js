/**
 * Express application factory.
 * @module app
 */
import express from "express";
import { healthRoutes } from "./routes/health.routes.js";
import { contactHandler } from "./legacy/contact.js";
import { notFoundHandler, errorHandler } from "./middleware/error-handler.js";

/**
 * Creates the Express app. Dependencies are injected so tests get a fresh app each time.
 * @returns {import("express").Express}
 */
export function createApp() {
  const app = express();
  app.use(express.json({ limit: "10kb" }));

  app.use("/api/health", healthRoutes());
  app.post("/api/contact", contactHandler);

  app.use("/api", notFoundHandler);
  app.use(errorHandler);
  return app;
}
