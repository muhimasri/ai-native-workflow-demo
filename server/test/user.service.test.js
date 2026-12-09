import { describe, it, expect, beforeEach } from "vitest";
import { createUserRepository } from "../src/repositories/user.repository.js";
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
});
