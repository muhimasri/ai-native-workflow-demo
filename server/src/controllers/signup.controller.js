/**
 * Sign-up controller.
 * @module controllers/signup
 */
import { AppError, ErrorCode } from "../errors.js";

/**
 * Builds the sign-up handler around the user service.
 * @param {ReturnType<typeof import("../services/user.service.js").createUserService>} userService
 * @returns {import("express").RequestHandler}
 */
export function createSignupController(userService) {
  return async function signup(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      if (!user) throw new AppError(409, ErrorCode.CONFLICT, "An account with this email already exists");
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  };
}
