/**
 * Google sign-up routes.
 * @module routes/google-signup
 */
import { Router } from "express";
import { validateBody } from "../middleware/validate-body.js";
import { googleSignupSchema } from "../schemas/google-signup.schema.js";
import { createGoogleSignupController } from "../controllers/google-signup.controller.js";

/**
 * Builds the router mounted at /api/signup/google.
 * @param {ReturnType<typeof import("../services/user.service.js").createUserService>} userService
 */
export function googleSignupRoutes(userService) {
  const router = Router();
  router.post("/", validateBody(googleSignupSchema), createGoogleSignupController(userService));
  return router;
}
