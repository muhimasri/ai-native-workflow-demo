import { validateSignUp } from "./validateSignUp.js";

describe("validateSignUp", () => {
  it("accepts valid values", () => {
    expect(validateSignUp({ email: " ana@example.com ", password: "x".repeat(12) })).toEqual({});
  });

  it.each([
    ["", "Email is required"],
    ["   ", "Email is required"],
    ["ana@", "Enter a valid email address"],
    [`${"a".repeat(245)}@example.com`, "Email must be 254 characters or fewer"],
  ])("rejects email %j", (email, message) => {
    expect(validateSignUp({ email, password: "x".repeat(12) }).email).toBe(message);
  });

  it.each([
    ["", "Password is required"],
    ["x".repeat(11), "Password must be at least 12 characters"],
    ["x".repeat(129), "Password must be 128 characters or fewer"],
  ])("rejects a password of length %#", (password, message) => {
    expect(validateSignUp({ email: "ana@example.com", password }).password).toBe(message);
  });

  it("accepts the boundary lengths 12 and 128", () => {
    expect(validateSignUp({ email: "a@b.co", password: "x".repeat(12) })).toEqual({});
    expect(validateSignUp({ email: "a@b.co", password: "x".repeat(128) })).toEqual({});
  });
});
