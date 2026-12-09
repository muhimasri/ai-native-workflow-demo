# Plan: DEMO-13: Sign up with Google

Status: Approved
Ticket: DEMO-13 (`tickets/DEMO-13.md`) | Type: Story | Readiness: Ready with assumptions | Depends on: DEMO-12 | Created: 2026-12-08

## Context

Visitors want to sign up without another password. The ticket asks for a "Continue with Google" button that creates an account or reuses the one with the same email, a visible error when Google fails, and server-side token verification.

Current state, grounded in code (DEMO-12's branch `feature/DEMO-12-email-signup`, in review):
- `POST /api/signup` follows the layering: `routes/signup.routes.js` → `controllers/signup.controller.js` → `services/user.service.js` → `repositories/user.repository.js`.
- The repository stores `{ id, email, passwordHash, createdAt }` keyed by email and throws `DuplicateEmailError` on a second insert. It has no way to update a record.
- `user.service.createUser` already handles two concurrent requests for one email (the race found in DEMO-12's review). Google sign-up must too.
- `errors.js` has no code for an authentication failure.
- The client has `features/signup/` (`SignUpForm.jsx`, `useSignUp.js`) and `postJson`. No third-party script is loaded anywhere yet.
- Legacy: none touched.

## Readiness check

**Ready with assumptions.** The goal and the server-side verification are clear. Gaps, resolved in grilling below:
- "Reuses the one with the same email" doesn't say whether a Google login may take over an account created with a password.
- No status codes or error wording.
- "Comes from configuration" doesn't say what happens when the client ID isn't set.
- Nothing about unverified Google emails.

Questions to paste back to the ticket for the product owner:
1. May a Google sign-in attach to an existing email-and-password account with the same verified email? (We assume yes.)
2. Is "Welcome back" the right wording when the account already existed?

## Decisions

- **Verification:** the official `google-auth-library` (`OAuth2Client.verifyIdToken`), checking signature, expiry, issuer and audience against `GOOGLE_CLIENT_ID`. It's wrapped in an injectable `googleVerifier` so tests never call Google.
- **Trust:** the server takes only the Google ID token (`credential`). Email and Google id come from the verified token, never from the request body.
- **Unverified email:** rejected like an invalid token, because linking by email is only safe when Google vouches for it.
- **Reuse:** an existing account with the same email is reused and its Google id is stored if it has none. If it already holds a *different* Google id, respond 409 and change nothing.
- **Statuses:** 201 when created, 200 when reused, 401 `UNAUTHORIZED` "Google sign-in failed" for any rejected token (one message, so the response doesn't say why), 400 for a missing or oversized credential.
- **No configuration:** without `GOOGLE_CLIENT_ID` the server doesn't mount the route, and without `VITE_GOOGLE_CLIENT_ID` the client hides the button. The email form keeps working.
- **Client:** Google Identity Services script loaded on demand by a hook; the button is rendered by Google into a container we own. No session, same as DEMO-12.

## Scope

**In:** `POST /api/signup/google` (schema, route, controller, service method, repository additions), the verifier wrapper, the `UNAUTHORIZED` error code, the Google button with its success and failure states, configuration handling, tests at every layer.

**Out / deferred:** sign-in and sessions; other providers; unlinking a Google account; the architecture review's shared `Field` component (separate ticket).

## Approach outline

1. Server: `services/google-verifier.js` (`createGoogleVerifier(clientId)` → `verify(credential)` returning `{ googleId, email, emailVerified }` or `null`).
2. Server: repository gains `insert` with an optional `googleId` (and a null `passwordHash`) plus `setGoogleId(email, googleId)`.
3. Server: `user.service.signUpWithGoogle(credential)` → `{ user, created }` or a typed failure; the controller maps it to 201/200/401/409.
4. Server: `createApp({ userRepository, googleVerifier })` mounts `/api/signup/google` only when a verifier exists; `index.js` builds it from `GOOGLE_CLIENT_ID`.
5. Client: `features/signup/useGoogleSignIn.js` (script loading, credential → `postJson`) and `GoogleSignUpButton.jsx`, shown above the email form.

## Affected areas

`server/src/app.js`, `server/src/index.js`, `server/src/errors.js` (one code), `user.repository.js`, `user.service.js`, new Google files under `server/src/{services,schemas,routes,controllers}/`, `client/src/features/signup/`, `.env.example` (two variable names, no values). Legacy code: not touched.

## Risks and open questions

- Account takeover by email: mitigated by requiring `email_verified` and refusing a second Google id on one account.
- The verifier library downloads Google's signing keys at runtime. It needs outbound HTTPS from the server; flagged for deployment.

## Size check

Fits one spec and one PR: three vertical slices.

## Grilling log

| # | Question | Options (recommended first) | Answer |
| --- | --- | --- | --- |
| 1 | How is the Google token verified? | **A. `google-auth-library` `verifyIdToken` (Recommended)** · B. `jose` with Google's JWKS, hand-checked claims · C. Google's `tokeninfo` endpoint per request | A |
| 2 | May Google sign-in reuse an account created with a password? | **A. Yes, when Google says the email is verified; store the Google id (Recommended)** · B. No, 409 and ask them to use the password · C. Yes, always | A |
| 3 | What does a rejected token return? | **A. One 401 "Google sign-in failed" for every reason (Recommended)** · B. A distinct code per reason (expired, audience, unverified) | A |
| 4 | What if the account already holds a different Google id? | **A. 409, change nothing (Recommended)** · B. Replace the stored Google id | A |
| 5 | What happens when the client ID isn't configured? | **A. Route not mounted; button hidden; email sign-up unaffected (Recommended)** · B. Route returns 503; button shows and fails | A |
| 6 | How does the client get the Google button? | **A. Google Identity Services script loaded on demand, button rendered by Google (Recommended)** · B. Our own button with the OAuth redirect flow | A |
