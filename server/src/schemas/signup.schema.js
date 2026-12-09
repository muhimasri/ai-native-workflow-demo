/**
 * Request schema for sign-up.
 * @module schemas/signup
 */
import { z } from "zod";

export const signupSchema = z.object({
  email: z.string(),
  password: z.string(),
});
