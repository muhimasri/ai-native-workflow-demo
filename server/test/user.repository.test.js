import { describe, it, expect } from "vitest";
import { createUserRepository, DuplicateEmailError } from "../src/repositories/user.repository.js";

describe("user repository", () => {
  it("finds an inserted user by email", () => {
    const users = createUserRepository();
    const record = users.insert({ email: "ana@example.com", passwordHash: "h" });
    expect(users.findByEmail("ana@example.com")).toEqual(record);
    expect(users.findByEmail("bob@example.com")).toBeNull();
  });

  it("refuses to overwrite an existing email", () => {
    const users = createUserRepository();
    const first = users.insert({ email: "ana@example.com", passwordHash: "h1" });
    expect(() => users.insert({ email: "ana@example.com", passwordHash: "h2" })).toThrow(DuplicateEmailError);
    expect(users.findByEmail("ana@example.com")).toEqual(first);
  });

  it("links a Google id and clears the password hash", () => {
    const users = createUserRepository();
    users.insert({ email: "ana@example.com", passwordHash: "h1" });

    users.linkGoogle("ana@example.com", "g-ana");

    expect(users.findByEmail("ana@example.com")).toMatchObject({ googleId: "g-ana", passwordHash: null });
  });
});
