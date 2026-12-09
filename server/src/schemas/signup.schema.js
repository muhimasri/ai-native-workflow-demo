/**
 * Request schema for sign-up. The client mirrors these rules in validateSignUp.
 * @module schemas/signup
 */
import { z } from "zod";

export const EMAIL_MAX = 254;
export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 128;

export const signupSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .min(1, "Email is required")
    .max(EMAIL_MAX, `Email must be ${EMAIL_MAX} characters or fewer`)
    .email("Enter a valid email address"),
  password: z
    .string({ required_error: "Password is required" })
    .min(PASSWORD_MIN, `Password must be at least ${PASSWORD_MIN} characters`)
    .max(PASSWORD_MAX, `Password must be ${PASSWORD_MAX} characters or fewer`),
});
