/**
 * User business rules.
 * @module services/user
 */
import { hashPassword } from "./password.js";
import { DuplicateEmailError } from "../repositories/user.repository.js";

/**
 * @typedef {object} PublicUser
 * @property {string} id
 * @property {string} email
 * @property {string} createdAt
 */

/**
 * Builds the user service on top of a repository.
 * @param {ReturnType<typeof import("../repositories/user.repository.js").createUserRepository>} users
 */
export function createUserService(users) {
  return {
    /**
     * Creates an account.
     * @param {{ email: string, password: string }} input already validated
     * @returns {Promise<PublicUser | null>} null when the email is already registered,
     *   including when a concurrent sign-up for the same email wins the race
     */
    async createUser({ email, password }) {
      if (users.findByEmail(email)) return null;
      const passwordHash = await hashPassword(password);
      try {
        const record = users.insert({ email, passwordHash });
        return { id: record.id, email: record.email, createdAt: record.createdAt };
      } catch (err) {
        if (err instanceof DuplicateEmailError) return null;
        throw err;
      }
    },
  };
}
