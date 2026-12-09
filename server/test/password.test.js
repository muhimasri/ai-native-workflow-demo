import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "../src/services/password.js";

describe("password hashing", () => {
  it("verifies the original password and rejects a different one", async () => {
    const stored = await hashPassword("correct horse battery staple");
    expect(await verifyPassword("correct horse battery staple", stored)).toBe(true);
    expect(await verifyPassword("correct horse battery stapl", stored)).toBe(false);
  });

  it("never contains the password and salts each hash", async () => {
    const a = await hashPassword("same-password-123");
    const b = await hashPassword("same-password-123");
    expect(a).not.toContain("same-password-123");
    expect(a).toMatch(/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    expect(a).not.toBe(b);
  });

  it("returns false for a malformed stored value", async () => {
    expect(await verifyPassword("anything", "not-a-hash")).toBe(false);
  });

  it("returns false for an account with no password hash, such as one created with Google", async () => {
    expect(await verifyPassword("anything-at-all", null)).toBe(false);
  });
});
