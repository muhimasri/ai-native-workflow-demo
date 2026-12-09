import { describe, it, expect, beforeEach } from "vitest";
import { createUserRepository, DuplicateEmailError } from "../src/repositories/user.repository.js";
import { createUserService } from "../src/services/user.service.js";
import { verifyPassword } from "../src/services/password.js";

describe("user service", () => {
  let users;
  let service;

  beforeEach(() => {
    users = createUserRepository();
    service = createUserService(users);
  });

  it("stores a verifiable hash and returns only public fields", async () => {
    const user = await service.createUser({ email: "ana@example.com", password: "a-long-enough-password" });

    expect(Object.keys(user).sort()).toEqual(["createdAt", "email", "id"]);
    const stored = users.findByEmail("ana@example.com");
    expect(stored.passwordHash).not.toContain("a-long-enough-password");
    expect(await verifyPassword("a-long-enough-password", stored.passwordHash)).toBe(true);
  });

  it("returns null for an email that is already registered", async () => {
    await service.createUser({ email: "ana@example.com", password: "a-long-enough-password" });

    expect(await service.createUser({ email: "ana@example.com", password: "another-long-password" })).toBeNull();
  });

  it("returns null when a concurrent sign-up stores the email first", async () => {
    const results = await Promise.all([
      service.createUser({ email: "ana@example.com", password: "a-long-enough-password" }),
      service.createUser({ email: "ana@example.com", password: "another-long-password" }),
    ]);

    expect(results.filter((r) => r === null)).toHaveLength(1);
  });

  it("rethrows repository errors that are not duplicates", async () => {
    const failing = createUserService({ findByEmail: () => null, insert: () => { throw new Error("store offline"); } });

    await expect(failing.createUser({ email: "ana@example.com", password: "a-long-enough-password" })).rejects.toThrow("store offline");
  });

  describe("signUpWithGoogle", () => {
    const ana = { googleId: "g-ana", email: "ana@example.com", emailVerified: true };
    const verifierFor = (identity) => ({ verify: async () => identity });

    it("creates an account with the Google id and no password hash", async () => {
      const google = createUserService(users, { googleVerifier: verifierFor(ana) });

      const result = await google.signUpWithGoogle("token");

      expect(result.status).toBe("created");
      expect(users.findByEmail("ana@example.com")).toMatchObject({ googleId: "g-ana", passwordHash: null });
    });

    it("rejects an unverified email and a token the verifier refuses", async () => {
      const unverified = createUserService(users, { googleVerifier: verifierFor({ ...ana, emailVerified: false }) });
      const refused = createUserService(users, { googleVerifier: verifierFor(null) });

      expect(await unverified.signUpWithGoogle("token")).toEqual({ status: "rejected" });
      expect(await refused.signUpWithGoogle("token")).toEqual({ status: "rejected" });
      expect(users.findByEmail("ana@example.com")).toBeNull();
    });

    it("links a password account and reports a different Google id as a conflict", async () => {
      await service.createUser({ email: "ana@example.com", password: "a-long-enough-password" });

      const linked = await createUserService(users, { googleVerifier: verifierFor(ana) }).signUpWithGoogle("token");
      const other = await createUserService(users, { googleVerifier: verifierFor({ ...ana, googleId: "g-other" }) }).signUpWithGoogle("token");

      expect(linked.status).toBe("reused");
      expect(other).toEqual({ status: "conflict" });
      expect(users.findByEmail("ana@example.com")).toMatchObject({ googleId: "g-ana", passwordHash: null });
    });

    it("reuses the account when a concurrent sign-up inserts the email first", async () => {
      const stored = { id: "1", email: "ana@example.com", passwordHash: null, googleId: "g-ana", createdAt: "2026-12-08T00:00:00.000Z" };
      let lookups = 0;
      const racingRepository = {
        findByEmail: () => (lookups++ === 0 ? null : stored),
        insert: () => {
          throw new DuplicateEmailError();
        },
        linkGoogle: () => stored,
      };
      const google = createUserService(racingRepository, { googleVerifier: verifierFor(ana) });

      expect(await google.signUpWithGoogle("token")).toEqual({ status: "reused", user: { id: "1", email: "ana@example.com", createdAt: stored.createdAt } });
    });
  });
});
