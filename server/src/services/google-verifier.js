/**
 * Verifies Google ID tokens from Google Identity Services.
 * @module services/google-verifier
 */
import { OAuth2Client } from "google-auth-library";

/**
 * @typedef {object} GoogleIdentity
 * @property {string} googleId the token's `sub`
 * @property {string} email lower-cased
 * @property {boolean} emailVerified
 */

/**
 * Builds a verifier bound to one OAuth client ID (the token's required audience).
 * Fetching Google's signing keys can fail for reasons unrelated to the token; those
 * errors propagate. Any failure of the signature or claims check means the token is rejected.
 * @param {string} clientId
 * @param {Pick<OAuth2Client, "getFederatedSignonCertsAsync" | "verifySignedJwtWithCertsAsync" | "issuers">} [client]
 * @returns {{ verify(credential: string): Promise<GoogleIdentity | null> }}
 */
export function createGoogleVerifier(clientId, client = new OAuth2Client(clientId)) {
  return {
    async verify(credential) {
      const { certs } = await client.getFederatedSignonCertsAsync();
      let payload;
      try {
        const ticket = await client.verifySignedJwtWithCertsAsync(credential, certs, clientId, client.issuers);
        payload = ticket.getPayload();
      } catch {
        return null;
      }
      if (!payload?.sub || !payload.email) return null;
      return { googleId: payload.sub, email: payload.email.toLowerCase(), emailVerified: payload.email_verified === true };
    },
  };
}
