# Plan: DEMO-12: Sign up with email and password

Status: Approved
Ticket: DEMO-12 (`tickets/DEMO-12.md`) | Type: Story | Readiness: Ready with assumptions | Created: 2026-12-08

## Context

Visitors can't create an account yet. The ticket asks for a sign-up form on the home page and an API that creates the account, with an error for invalid input and one account per email.

Current state, grounded in code:
- The server has the layering in place but no service or repository yet: `server/src/app.js` mounts only `/api/health` and the legacy `/api/contact`. `validateBody` (`server/src/middleware/validate-body.js`) and `AppError` (`server/src/errors.js`) are ready to use.
- The client has an empty page (`client/src/App.jsx`) and the shared `postJson` (`client/src/api/client.js`), which already turns error bodies into `ApiError` with `fields`.
- Legacy: `server/src/legacy/contact.js` and `client/src/legacy/OldContactForm.jsx` are the closest existing form code and must not be copied.

## Readiness check

**Ready with assumptions.** The goal and the one-account-per-email rule are clear. Gaps, resolved in grilling below:
- No password rules or input limits.
- "Shows an error" doesn't say where or what.
- Nothing about what happens after sign-up (signed in or not).
- "Stored securely" doesn't say how; no storage exists yet.

Questions to paste back to the ticket for the product owner:
1. Should a new account be signed in straight away, or is sign-in a separate story?
2. Is it acceptable that the duplicate-email message reveals an account exists for that email?

## Decisions

- **Storage:** an in-memory `UserRepository` behind a small interface, because there is no database yet and a real one can replace it without touching the service.
- **Password rules:** 12 to 128 characters, no composition rules (NIST 800-63B style), because length beats character-class rules and long limits stop hashing abuse.
- **Hashing:** Node's built-in `scrypt` with a per-user random salt, because it needs no native dependency.
- **Duplicate email:** 409 with "An account with this email already exists", matching the ticket's acceptance criterion. Email enumeration risk accepted for now; rate limiting is a follow-up.
- **After sign-up:** show a success message; no session. Sign-in is a separate ticket.
- **Validation:** on both sides. The server is the source of truth; the client checks the same rules before submitting so most errors appear without a round trip.
- **Email handling:** trimmed and lower-cased before validation and storage, so `A@x.com` and `a@x.com` are one account.

## Scope

**In:** `POST /api/signup` (route, controller, service, repository); scrypt hashing; validation on both sides; the sign-up form with field errors, duplicate-email message, pending and failure states; tests at every layer.

**Out / deferred:** sign-in and sessions; email verification; rate limiting; Google sign-up (DEMO-13); any change to the legacy contact form.

## Approach outline

1. Server: a `users` slice following the conventions table: `routes/signup.routes.js` → `controllers/signup.controller.js` → `services/user.service.js` → `repositories/user.repository.js`, mounted in `app.js`.
2. Server: a Zod `signupSchema` through `validateBody`, shared limits exported for reuse in tests.
3. Server: `user.service` hashes with scrypt and returns `null` on a duplicate; the controller maps that to `AppError(409, CONFLICT)`.
4. Client: `features/signup/` with `SignUpForm.jsx`, a `useSignUp` hook calling `postJson`, and a small `validateSignUp` helper mirroring the server rules.
5. Client: render `SignUpForm` in `App.jsx`.

## Affected areas

`server/src/app.js` (one mount line), new files under `server/src/{routes,controllers,services,repositories,schemas}/`, new `client/src/features/signup/`, `client/src/App.jsx`. Legacy code: not touched.

## Risks and open questions

- Email enumeration through the 409 message. Accepted per the decision above; flagged to the product owner.
- An in-memory store loses accounts on restart. Accepted for this stage; the repository interface keeps the swap cheap.

## Size check

Fits one spec and one PR: about four vertical slices.

## Grilling log

| # | Question | Options (recommended first) | Answer |
| --- | --- | --- | --- |
| 1 | Where do accounts live until a database exists? | **A. In-memory repository behind an interface (Recommended)** · B. SQLite file · C. JSON file on disk | A |
| 2 | What password rules? | **A. 12–128 chars, no composition rules (Recommended)** · B. 8+ chars with upper, lower, digit and symbol · C. 8+ chars | A |
| 3 | What happens when the email is already registered? | **A. 409 with a clear message (Recommended)** · B. Generic success, then email the owner (needs an email service) | A |
| 4 | What happens after a successful sign-up? | **A. Success message, no session; sign-in is its own ticket (Recommended)** · B. Sign the user in with a session cookie | A |
| 5 | How are passwords hashed? | **A. Node `crypto.scrypt`, per-user salt (Recommended)** · B. `bcrypt` package | A |
| 6 | Where is input validated? | **A. Both: server is the source of truth, client mirrors it (Recommended)** · B. Server only | A |
| 7 | Rate limiting on sign-up? | **A. Out of scope; follow-up ticket (Recommended)** · B. Add `express-rate-limit` now | A |
