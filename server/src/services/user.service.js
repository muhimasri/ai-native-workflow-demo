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
 * @typedef {{ status: "created" | "reused", user: PublicUser } | { status: "rejected" | "conflict" }} GoogleSignUpResult
 */

/**
 * Picks the fields that may leave the server, one by one, so a stored secret can't leak through a spread.
 * @param {import("../repositories/user.repository.js").UserRecord} record
 * @returns {PublicUser}
 */
function toPublicUser(record) {
  return { id: record.id, email: record.email, createdAt: record.createdAt };
}

/**
 * Builds the user service on top of a repository.
 * @param {ReturnType<typeof import("../repositories/user.repository.js").createUserRepository>} users
 * @param {{ googleVerifier?: ReturnType<typeof import("./google-verifier.js").createGoogleVerifier> }} [deps]
 */
export function createUserService(users, { googleVerifier } = {}) {
  /**
   * Reuses the account for an email that is already stored. An account without a Google id is linked,
   * which also removes its unverified password.
   * @returns {GoogleSignUpResult}
   */
  function reuseForGoogle(email, googleId) {
    const record = users.findByEmail(email);
    if (record.googleId && record.googleId !== googleId) return { status: "conflict" };
    if (!record.googleId) users.linkGoogle(email, googleId);
    return { status: "reused", user: toPublicUser(record) };
  }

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
        return toPublicUser(users.insert({ email, passwordHash }));
      } catch (err) {
        if (err instanceof DuplicateEmailError) return null;
        throw err;
      }
    },

    /**
     * Creates or reuses an account from a Google ID token. Only the verified token is trusted.
     * @param {string} credential the ID token from Google Identity Services
     * @returns {Promise<GoogleSignUpResult>}
     */
    async signUpWithGoogle(credential) {
      const identity = await googleVerifier.verify(credential);
      if (!identity || !identity.emailVerified) return { status: "rejected" };
      const { email, googleId } = identity;

      if (!users.findByEmail(email)) {
        try {
          return { status: "created", user: toPublicUser(users.insert({ email, passwordHash: null, googleId })) };
        } catch (err) {
          if (!(err instanceof DuplicateEmailError)) throw err;
        }
      }
      return reuseForGoogle(email, googleId);
    },
  };
}
