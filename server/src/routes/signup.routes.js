/**
 * Sign-up routes.
 * @module routes/signup
 */
import { Router } from "express";
import { validateBody } from "../middleware/validate-body.js";
import { signupSchema } from "../schemas/signup.schema.js";
import { createSignupController } from "../controllers/signup.controller.js";

/**
 * Builds the router mounted at /api/signup.
 * @param {ReturnType<typeof import("../services/user.service.js").createUserService>} userService
 */
export function signupRoutes(userService) {
  const router = Router();
  router.post("/", validateBody(signupSchema), createSignupController(userService));
  return router;
}
