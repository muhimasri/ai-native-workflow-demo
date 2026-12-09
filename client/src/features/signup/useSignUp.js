/**
 * Sign-up request state.
 * @module features/signup/useSignUp
 */
import { useState } from "react";
import { postJson, ApiError } from "../../api/client.js";

/**
 * Owns the sign-up request: its status, the created account and the server's errors.
 * @returns {{
 *   status: "idle" | "submitting" | "success" | "error",
 *   user: { email: string } | null,
 *   fieldErrors: Record<string, string>,
 *   error: Error | null,
 *   signUp(values: { email: string, password: string }): Promise<void>
 * }}
 */
export function useSignUp() {
  const [status, setStatus] = useState("idle");
  const [user, setUser] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);

  async function signUp(values) {
    setStatus("submitting");
    setFieldErrors({});
    setError(null);
    try {
      setUser(await postJson("/api/signup", values));
      setStatus("success");
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setFieldErrors(err.fields);
        setStatus("idle");
        return;
      }
      setError(err);
      setStatus("error");
    }
  }

  return { status, user, fieldErrors, error, signUp };
}
