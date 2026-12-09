/**
 * Express application factory.
 * @module app
 */
import express from "express";
import { healthRoutes } from "./routes/health.routes.js";
import { signupRoutes } from "./routes/signup.routes.js";
import { googleSignupRoutes } from "./routes/google-signup.routes.js";
import { contactHandler } from "./legacy/contact.js";
import { notFoundHandler, errorHandler } from "./middleware/error-handler.js";
import { createUserRepository } from "./repositories/user.repository.js";
import { createUserService } from "./services/user.service.js";

/**
 * Creates the Express app. Dependencies are injected so tests get a fresh store each time.
 * The Google sign-up route is mounted only when a Google verifier is given.
 * @param {{
 *   userRepository?: ReturnType<typeof createUserRepository>,
 *   googleVerifier?: ReturnType<typeof import("./services/google-verifier.js").createGoogleVerifier>
 * }} [deps]
 * @returns {import("express").Express}
 */
export function createApp({ userRepository = createUserRepository(), googleVerifier } = {}) {
  const app = express();
  app.use(express.json({ limit: "10kb" }));

  app.use("/api/health", healthRoutes());
  const userService = createUserService(userRepository, { googleVerifier });
  if (googleVerifier) app.use("/api/signup/google", googleSignupRoutes(userService));
  app.use("/api/signup", signupRoutes(userService));
  app.post("/api/contact", contactHandler);

  app.use("/api", notFoundHandler);
  app.use(errorHandler);
  return app;
}
