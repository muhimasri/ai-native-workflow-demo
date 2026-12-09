import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createUserRepository } from "../src/repositories/user.repository.js";

const PASSWORD = "a-long-enough-password";

describe("POST /api/signup with an existing email", () => {
  let users;
  let app;
  const post = (email, password = PASSWORD) => request(app).post("/api/signup").send({ email, password });

  beforeEach(() => {
    users = createUserRepository();
    app = createApp({ userRepository: users });
  });

  it("returns 409 and keeps the original account", async () => {
    const first = await post("ana@example.com");
    const second = await post("ana@example.com", "a-different-password");

    expect(second.status).toBe(409);
    expect(second.body).toEqual({ error: { code: "CONFLICT", message: "An account with this email already exists" } });
    expect(users.findByEmail("ana@example.com").id).toBe(first.body.id);
  });

  it("returns 409, not 500, when two sign-ups for one email race", async () => {
    const results = await Promise.all([post("race@example.com"), post("race@example.com")]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  it("treats a different letter case as the same email", async () => {
    await post("ana@example.com");
    const res = await post("ANA@Example.com");
    expect(res.status).toBe(409);
  });
});
