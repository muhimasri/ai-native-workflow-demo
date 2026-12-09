import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createUserRepository } from "../src/repositories/user.repository.js";

describe("POST /api/signup validation", () => {
  let users;
  let app;
  const post = (body) => request(app).post("/api/signup").send(body);

  beforeEach(() => {
    users = createUserRepository();
    app = createApp({ userRepository: users });
  });

  it("trims and lower-cases the email before storing it", async () => {
    const res = await post({ email: "  Ana@Example.COM ", password: "a-long-enough-password" });
    expect(res.status).toBe(201);
    expect(res.body.email).toBe("ana@example.com");
    expect(users.findByEmail("ana@example.com")).not.toBeNull();
  });

  it.each([
    ["missing", undefined, "Email is required"],
    ["empty", "   ", "Email is required"],
    ["malformed", "not-an-email", "Enter a valid email address"],
    ["too long", `${"a".repeat(245)}@example.com`, "Email must be 254 characters or fewer"],
  ])("rejects a %s email", async (_label, email, message) => {
    const res = await post({ email, password: "a-long-enough-password" });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({ code: "VALIDATION_FAILED", fields: { email: message } });
  });

  it.each([
    [11, 400],
    [12, 201],
    [128, 201],
    [129, 400],
  ])("password of %i characters returns %i", async (length, status) => {
    const res = await post({ email: `len${length}@example.com`, password: "x".repeat(length) });
    expect(res.status).toBe(status);
    if (status === 400) expect(res.body.error.fields).toHaveProperty("password");
  });

  it("reports both fields when both are invalid", async () => {
    const res = await post({ email: "nope", password: "short" });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.fields).sort()).toEqual(["email", "password"]);
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await request(app).post("/api/signup").set("Content-Type", "application/json").send("{bad");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_FAILED");
  });
});
