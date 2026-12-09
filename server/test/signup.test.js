import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createUserRepository } from "../src/repositories/user.repository.js";
import { verifyPassword } from "../src/services/password.js";

const PASSWORD = "a-long-enough-password";

describe("POST /api/signup", () => {
  let users;
  let app;

  beforeEach(() => {
    users = createUserRepository();
    app = createApp({ userRepository: users });
  });

  it("creates an account and returns the public user", async () => {
    const res = await request(app).post("/api/signup").send({ email: "ana@example.com", password: PASSWORD });

    expect(res.status).toBe(201);
    expect(Object.keys(res.body).sort()).toEqual(["createdAt", "email", "id"]);
    expect(res.body.email).toBe("ana@example.com");
    expect(users.findByEmail("ana@example.com")?.id).toBe(res.body.id);
  });

  it("stores only a hash of the password and never returns it", async () => {
    const res = await request(app).post("/api/signup").send({ email: "ana@example.com", password: PASSWORD });
    const stored = users.findByEmail("ana@example.com");

    expect(stored.passwordHash).not.toContain(PASSWORD);
    expect(await verifyPassword(PASSWORD, stored.passwordHash)).toBe(true);
    expect(JSON.stringify(res.body)).not.toContain(stored.passwordHash);
    expect(JSON.stringify(res.body)).not.toContain(PASSWORD);
  });

  it("returns 400 when a field is missing", async () => {
    const res = await request(app).post("/api/signup").send({ email: "ana@example.com" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_FAILED");
    expect(res.body.error.fields).toHaveProperty("password");
  });
});
