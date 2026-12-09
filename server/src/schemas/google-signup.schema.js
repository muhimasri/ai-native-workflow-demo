/**
 * Request schema for Google sign-up. Only the ID token is accepted; any other field is dropped.
 * @module schemas/google-signup
 */
import { z } from "zod";

export const CREDENTIAL_MAX = 4096;

export const googleSignupSchema = z.object({
  credential: z
    .string({ required_error: "Credential is required" })
    .min(1, "Credential is required")
    .max(CREDENTIAL_MAX, `Credential must be ${CREDENTIAL_MAX} characters or fewer`),
});
