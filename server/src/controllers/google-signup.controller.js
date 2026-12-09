/**
 * Google sign-up controller.
 * @module controllers/google-signup
 */
import { AppError, ErrorCode } from "../errors.js";

/**
 * Builds the Google sign-up handler: 201 created, 200 reused, 401 rejected token, 409 a different Google account.
 * @param {ReturnType<typeof import("../services/user.service.js").createUserService>} userService
 * @returns {import("express").RequestHandler}
 */
export function createGoogleSignupController(userService) {
  return async function googleSignup(req, res, next) {
    try {
      const result = await userService.signUpWithGoogle(req.body.credential);
      if (result.status === "rejected") throw new AppError(401, ErrorCode.UNAUTHORIZED, "Google sign-in failed");
      if (result.status === "conflict") {
        throw new AppError(409, ErrorCode.CONFLICT, "This email is linked to a different Google account");
      }
      res.status(result.status === "created" ? 201 : 200).json(result.user);
    } catch (err) {
      next(err);
    }
  };
}
