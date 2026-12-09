import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createUserRepository } from "../src/repositories/user.repository.js";

const identities = {
  "token-ana": { googleId: "g-ana", email: "ana@example.com", emailVerified: true },
  "token-ana-other-google": { googleId: "g-someone-else", email: "ana@example.com", emailVerified: true },
  "token-unverified": { googleId: "g-bo", email: "bo@example.com", emailVerified: false },
};

/** A verifier that knows a fixed set of tokens and rejects everything else. */
const fakeVerifier = { verify: async (credential) => identities[credential] ?? null };

describe("POST /api/signup/google", () => {
  let users;
  let app;

  beforeEach(() => {
    users = createUserRepository();
    app = createApp({ userRepository: users, googleVerifier: fakeVerifier });
  });

  const post = (body) => request(app).post("/api/signup/google").send(body);

  it("creates an account with the Google id and no password", async () => {
    const res = await post({ credential: "token-ana" });

    expect(res.status).toBe(201);
    expect(Object.keys(res.body).sort()).toEqual(["createdAt", "email", "id"]);
    expect(res.body.email).toBe("ana@example.com");
    expect(users.findByEmail("ana@example.com")).toMatchObject({ googleId: "g-ana", passwordHash: null });
  });

  it("reuses a password account with the same email, stores the Google id and removes the unverified password", async () => {
    await request(app).post("/api/signup").send({ email: "Ana@Example.com", password: "a-long-enough-password" });
    const before = users.findByEmail("ana@example.com");

    const res = await post({ credential: "token-ana" });

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(before.id);
    expect(users.findByEmail("ana@example.com")).toMatchObject({ googleId: "g-ana", passwordHash: null });
  });

  it("reuses an account created with the same Google account", async () => {
    const first = await post({ credential: "token-ana" });
    const again = await post({ credential: "token-ana" });

    expect(again.status).toBe(200);
    expect(again.body.id).toBe(first.body.id);
  });

  it.each([
    ["a token the verifier rejects", "token-forged"],
    ["an unverified Google email", "token-unverified"],
  ])("returns 401 for %s and stores nothing", async (_case, credential) => {
    const res = await post({ credential });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: { code: "UNAUTHORIZED", message: "Google sign-in failed" } });
    expect(users.findByEmail("bo@example.com")).toBeNull();
  });

  it.each([
    ["missing", {}],
    ["empty", { credential: "" }],
    ["too long", { credential: "x".repeat(4097) }],
  ])("returns 400 when the credential is %s", async (_case, body) => {
    const res = await post(body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_FAILED");
    expect(res.body.error.fields).toHaveProperty("credential");
  });

  it("returns 409 when the account holds a different Google id, and changes nothing", async () => {
    await post({ credential: "token-ana" });

    const res = await post({ credential: "token-ana-other-google" });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("CONFLICT");
    expect(users.findByEmail("ana@example.com").googleId).toBe("g-ana");
  });

  it("creates one account when two Google sign-ups for one email race", async () => {
    const results = await Promise.all([post({ credential: "token-ana" }), post({ credential: "token-ana" })]);

    expect(results.map((r) => r.status).sort()).toEqual([200, 201]);
    expect(results[0].body.id).toBe(results[1].body.id);
  });

  it("ignores an email sent in the body; only the token's email counts", async () => {
    const res = await post({ credential: "token-ana", email: "mallory@example.com" });

    expect(res.body.email).toBe("ana@example.com");
    expect(users.findByEmail("mallory@example.com")).toBeNull();
  });

  it("is not mounted without a Google verifier, and email sign-up still works", async () => {
    const plain = createApp({ userRepository: createUserRepository() });

    expect((await request(plain).post("/api/signup/google").send({ credential: "token-ana" })).status).toBe(404);
    expect((await request(plain).post("/api/signup").send({ email: "ana@example.com", password: "a-long-enough-password" })).status).toBe(201);
  });
});
