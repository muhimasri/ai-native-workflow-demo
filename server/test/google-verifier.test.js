import { describe, it, expect, vi } from "vitest";
import { createGoogleVerifier } from "../src/services/google-verifier.js";

/** A stand-in for OAuth2Client with the two calls the verifier makes. */
function stubClient({ payload, verifyError, certsError } = {}) {
  return {
    issuers: ["accounts.google.com", "https://accounts.google.com"],
    getFederatedSignonCertsAsync: vi.fn(async () => {
      if (certsError) throw certsError;
      return { certs: { kid: "pem" } };
    }),
    verifySignedJwtWithCertsAsync: vi.fn(async () => {
      if (verifyError) throw verifyError;
      return { getPayload: () => payload };
    }),
  };
}

describe("google verifier", () => {
  it("returns the identity from a valid token, with the email lower-cased", async () => {
    const client = stubClient({ payload: { sub: "g-1", email: "Ana@Example.com", email_verified: true } });
    const verifier = createGoogleVerifier("client-id", client);

    expect(await verifier.verify("token")).toEqual({ googleId: "g-1", email: "ana@example.com", emailVerified: true });
    expect(client.verifySignedJwtWithCertsAsync).toHaveBeenCalledWith("token", { kid: "pem" }, "client-id", client.issuers);
  });

  it("reports an unverified email as such", async () => {
    const verifier = createGoogleVerifier("client-id", stubClient({ payload: { sub: "g-1", email: "a@b.co", email_verified: false } }));

    expect((await verifier.verify("token")).emailVerified).toBe(false);
  });

  it.each([["Token used too late"], ["Wrong recipient, payload audience != requiredAudience"], ["Invalid token signature"]])(
    "returns null when the library rejects the token: %s",
    async (message) => {
      const verifier = createGoogleVerifier("client-id", stubClient({ verifyError: new Error(message) }));

      expect(await verifier.verify("token")).toBeNull();
    },
  );

  it("returns null when the token has no subject or email", async () => {
    const verifier = createGoogleVerifier("client-id", stubClient({ payload: { email_verified: true } }));

    expect(await verifier.verify("token")).toBeNull();
  });

  it("lets a failure to fetch Google's keys propagate instead of calling it a bad token", async () => {
    const verifier = createGoogleVerifier("client-id", stubClient({ certsError: new Error("ECONNRESET") }));

    await expect(verifier.verify("token")).rejects.toThrow("ECONNRESET");
  });
});
