# Spec: DEMO-13: Sign up with Google

Status: Approved
Plan: workflow/plans/plan-DEMO-13.md | Ticket: DEMO-13 | Depends on: DEMO-12

## Overview

Adds "Continue with Google" to the sign-up page. The browser gets an ID token from Google Identity Services and posts it to `POST /api/signup/google`. The server verifies the token with Google's library, then creates an account or reuses the one with the same verified email. Nothing from the request body except the token is trusted. Without configuration the feature is simply absent, and email sign-up is unaffected.

## Acceptance Criteria

- [ ] AC1: `POST /api/signup/google` `{ credential }` with a token the verifier accepts, for an email with no account, returns 201 `{ id, email, createdAt }` and stores the account with its Google id and no password hash.
- [ ] AC2: For an email that already has an account (created with a password or with Google), it returns 200 with that account, stores the Google id if the account had none, and creates nothing. Linking Google to an account with a password removes the password hash, because that email was never verified.
- [ ] AC3: A token the verifier rejects (bad signature, expired, wrong audience, wrong issuer, or `email_verified` false) returns 401 `{ error: { code: "UNAUTHORIZED", message: "Google sign-in failed" } }` and stores nothing.
- [ ] AC4: A missing, empty or over-4096-character `credential` returns 400 `VALIDATION_FAILED` with `fields.credential`.
- [ ] AC5: An account that already holds a different Google id returns 409 `CONFLICT` and is not changed.
- [ ] AC6: Two concurrent Google sign-ups for one new email create exactly one account; one gets 201, the other 200.
- [ ] AC7: Without `GOOGLE_CLIENT_ID` the route is not mounted (404). Without `VITE_GOOGLE_CLIENT_ID` the page shows no Google button. Email sign-up works in both cases.
- [ ] AC8: The sign-up page shows Google's "Continue with Google" button above the email form, separated by "or". Success replaces the page content with "Account created for <email>." (201) or "Welcome back, <email>." (200).
- [ ] AC9: If the Google script fails to load or the server returns 401 or 409, an alert reads "Google sign-in didn't work. Try again or use your email." and the email form stays usable.

## Design

### Server

| Layer | File | Responsibility |
| --- | --- | --- |
| Verifier | `src/services/google-verifier.js` | `createGoogleVerifier(clientId)` → `{ verify(credential) }` resolving `{ googleId, email, emailVerified }` or `null`; wraps `OAuth2Client.verifyIdToken` |
| Schema | `src/schemas/google-signup.schema.js` | `googleSignupSchema` (Zod): `credential` string, 1–4096 |
| Route | `src/routes/google-signup.routes.js` | `POST /` → `validateBody(googleSignupSchema)` → `googleSignup` |
| Controller | `src/controllers/google-signup.controller.js` | Maps the service result to 201 / 200 / 401 / 409 |
| Service | `src/services/user.service.js` | `signUpWithGoogle(credential)` → `{ status: "created" \| "reused" \| "rejected" \| "conflict", user? }` |
| Repository | `src/repositories/user.repository.js` | `insert` accepts `{ email, passwordHash: null, googleId }`; new `linkGoogle(email, googleId)` |
| Errors | `src/errors.js` | Adds `ErrorCode.UNAUTHORIZED` |

`createApp({ userRepository, googleVerifier })` mounts `/api/signup/google` only when `googleVerifier` is given. `index.js` creates it from `GOOGLE_CLIENT_ID` when set.

Service rules for `signUpWithGoogle`:
1. `verify(credential)`; `null` or `emailVerified === false` → `rejected`.
2. Account exists, no Google id → `linkGoogle` (stores the Google id, clears any password hash), `reused`.
3. Account exists, same Google id → `reused`.
4. Account exists, different Google id → `conflict`.
5. No account → `insert`; on `DuplicateEmailError` (a concurrent sign-up won) go back to step 2.

### Client

In `src/features/signup/`:
- `useGoogleSignIn.js`: loads `https://accounts.google.com/gsi/client` once, initialises it with `VITE_GOOGLE_CLIENT_ID`, renders Google's button into a ref, and posts the credential with `postJson("/api/signup/google")`. Owns `status` (`idle | loading | success | error`) and the result. Returns `{ enabled: false }` when no client ID is configured.
- `GoogleSignUpButton.jsx`: the button container, the "or" divider and the alert. No `fetch`, no script tags.
- `SignUpForm.jsx`: renders `GoogleSignUpButton` above the email fields; either path's success replaces the page content.

### API contract

| Request | Response |
| --- | --- |
| `POST /api/signup/google` `{ credential }`, new email | 201 `{ id, email, createdAt }` |
| existing email | 200 `{ id, email, createdAt }` |
| rejected token | 401 `{ error: { code: "UNAUTHORIZED", message: "Google sign-in failed" } }` |
| missing or oversized credential | 400 `{ error: { code: "VALIDATION_FAILED", message, fields: { credential } } }` |
| different Google id on the account | 409 `{ error: { code: "CONFLICT", message: "This email is linked to a different Google account" } }` |
| not configured | 404 (route absent) |

## Design Diagram

sequenceDiagram: Google sign-up across the browser, Google and the server.

```mermaid
sequenceDiagram
  actor V as Visitor
  participant B as GoogleSignUpButton
  participant G as Google Identity Services
  participant R as POST /api/signup/google
  participant S as user.service
  participant GV as googleVerifier
  participant DB as user.repository
  V->>B: Continue with Google
  B->>G: prompt
  G-->>B: credential (ID token)
  B->>R: postJson { credential }
  R->>R: validateBody(googleSignupSchema)
  R->>S: signUpWithGoogle(credential)
  S->>GV: verify(credential)
  alt invalid or email not verified
    GV-->>S: null
    S-->>R: rejected → 401
  else verified
    S->>DB: findByEmail(email)
    alt no account
      S->>DB: insert { email, googleId }
      S-->>R: created → 201
    else account, no or same Google id
      S->>DB: linkGoogle (if none)
      S-->>R: reused → 200
    else different Google id
      S-->>R: conflict → 409
    end
  end
  R-->>B: response
  B-->>V: "Account created…" / "Welcome back…" / alert
```

## Security

- The token's signature, expiry, issuer and audience are checked by `google-auth-library` against `GOOGLE_CLIENT_ID`; the email is linked only when `email_verified` is true.
- Email and Google id come from the verified token only; any other body field is ignored by the schema.
- One 401 message for every rejection, so the response doesn't reveal why.
- Pre-account hijacking: someone could create a password account with another person's email (DEMO-12 doesn't verify emails) and keep using that password after the owner signs in with Google. Linking Google therefore clears the password hash; once email verification exists, a verified password account can keep its password.
- The credential is never logged or returned. Accounts created through Google have no password hash, so password sign-in (a later ticket) can't open them.
- `.env.example` lists `GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID` without values; the client ID is public, the server holds no Google secret.

## Edge Cases

- Mixed-case email from Google is lower-cased like DEMO-12's.
- A password account whose owner then uses Google: reused, Google id stored, password removed (AC2).
- Two Google sign-ups for one new email at once (AC6).
- The visitor closes Google's prompt: no request, no error shown.
- Google script blocked by an extension: alert, email form still works (AC9).

## Testing

- Server: Supertest against `createApp({ userRepository, googleVerifier: fake })` for 201, 200 (password account and Google account), 401 for each rejection kind, 400, 409, the concurrent case and the unmounted route; service tests with a fresh repository; a unit test of `createGoogleVerifier` with a stubbed `OAuth2Client`.
- Client: Testing Library with a fake `google.accounts.id` on `window` for the button, both success messages, the alert on 401 and on script failure, and no button without a client ID.

## Legacy touched

None.

## Out of Scope

Sign-in and sessions, other identity providers, unlinking Google, a shared `Field` component.

## Changelog

- 2026-12-08: Spec created.
- 2026-12-08: AC2 and Security: linking Google removes an unverified password (pre-account hijacking, found in Task 1 security review). Repository method renamed `linkGoogle`.
