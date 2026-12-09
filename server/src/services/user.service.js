/**
 * User business rules.
 * @module services/user
 */
import { hashPassword } from "./password.js";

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
     * @returns {Promise<PublicUser>}
     */
    async createUser({ email, password }) {
      const passwordHash = await hashPassword(password);
      const record = users.insert({ email, passwordHash });
      return { id: record.id, email: record.email, createdAt: record.createdAt };
    },
  };
}
