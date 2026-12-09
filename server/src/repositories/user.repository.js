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
 * @property {string} passwordHash
 * @property {string} createdAt ISO timestamp
 */

/**
 * Creates an in-memory user repository. Each call returns an independent store.
 * `insert` throws DuplicateEmailError if the email is already stored, so a record is never overwritten.
 * @returns {{ findByEmail(email: string): UserRecord | null, insert(data: { email: string, passwordHash: string }): UserRecord }}
 */
export function createUserRepository() {
  /** @type {Map<string, UserRecord>} */
  const byEmail = new Map();

  return {
    findByEmail(email) {
      return byEmail.get(email) ?? null;
    },
    insert({ email, passwordHash }) {
      if (byEmail.has(email)) throw new DuplicateEmailError();
      const record = { id: randomUUID(), email, passwordHash, createdAt: new Date().toISOString() };
      byEmail.set(email, record);
      return record;
    },
  };
}
