/**
 * Sign-up request state.
 * @module features/signup/useSignUp
 */
import { useState } from "react";
import { postJson } from "../../api/client.js";

/**
 * Owns the sign-up request: its status and the created account.
 * @returns {{ status: "idle" | "submitting" | "success", user: { email: string } | null, signUp(values: { email: string, password: string }): Promise<void> }}
 */
export function useSignUp() {
  const [status, setStatus] = useState("idle");
  const [user, setUser] = useState(null);

  async function signUp(values) {
    setStatus("submitting");
    const created = await postJson("/api/signup", values);
    setUser(created);
    setStatus("success");
  }

  return { status, user, signUp };
}
