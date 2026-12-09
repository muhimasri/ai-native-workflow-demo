/**
 * Client-side mirror of the server's sign-up rules (server/src/schemas/signup.schema.js).
 * @module features/signup/validateSignUp
 */

export const EMAIL_MAX = 254;
export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 128;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates sign-up values with the same rules and messages as the server.
 * @param {{ email: string, password: string }} values
 * @returns {{ email?: string, password?: string }} an empty object when valid
 */
export function validateSignUp({ email, password }) {
  const errors = {};
  const trimmed = email.trim();

  if (!trimmed) errors.email = "Email is required";
  else if (trimmed.length > EMAIL_MAX) errors.email = `Email must be ${EMAIL_MAX} characters or fewer`;
  else if (!EMAIL_PATTERN.test(trimmed)) errors.email = "Enter a valid email address";

  if (!password) errors.password = "Password is required";
  else if (password.length < PASSWORD_MIN) errors.password = `Password must be at least ${PASSWORD_MIN} characters`;
  else if (password.length > PASSWORD_MAX) errors.password = `Password must be ${PASSWORD_MAX} characters or fewer`;

  return errors;
}
