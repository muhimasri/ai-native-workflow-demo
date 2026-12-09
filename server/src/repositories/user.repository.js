/**
 * User storage. The only module that touches the user store.
 * @module repositories/user
 */
import { randomUUID } from "node:crypto";

/** Thrown by `insert` when the email is already stored. */
export class DuplicateEmailError extends Error {
  constructor() {
    super("A user with this email already exists");
    this.name = "DuplicateEmailError";
  }
}

/**
 * @typedef {object} UserRecord
 * @property {string} id
 * @property {string} email lower-cased
 * @property {string | null} passwordHash null for accounts created with Google
 * @property {string | null} googleId the Google account's subject id, once linked
 * @property {string} createdAt ISO timestamp
 */

/**
 * Creates an in-memory user repository. Each call returns an independent store.
 * `insert` throws DuplicateEmailError if the email is already stored, so a record is never overwritten.
 * `linkGoogle` stores a Google id and clears the password hash: the email was never verified, so the password can't be trusted.
 * @returns {{
 *   findByEmail(email: string): UserRecord | null,
 *   insert(data: { email: string, passwordHash: string | null, googleId?: string | null }): UserRecord,
 *   linkGoogle(email: string, googleId: string): UserRecord
 * }}
 */
export function createUserRepository() {
  /** @type {Map<string, UserRecord>} */
  const byEmail = new Map();

  return {
    findByEmail(email) {
      return byEmail.get(email) ?? null;
    },
    insert({ email, passwordHash, googleId = null }) {
      if (byEmail.has(email)) throw new DuplicateEmailError();
      const record = { id: randomUUID(), email, passwordHash, googleId, createdAt: new Date().toISOString() };
      byEmail.set(email, record);
      return record;
    },
    linkGoogle(email, googleId) {
      const record = byEmail.get(email);
      if (!record) throw new Error("linkGoogle: no user with that email");
      record.googleId = googleId;
      record.passwordHash = null;
      return record;
    },
  };
}
