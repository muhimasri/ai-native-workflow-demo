/**
 * Sign-up controller.
 * @module controllers/signup
 */

/**
 * Builds the sign-up handler around the user service.
 * @param {ReturnType<typeof import("../services/user.service.js").createUserService>} userService
 * @returns {import("express").RequestHandler}
 */
export function createSignupController(userService) {
  return async function signup(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  };
}
