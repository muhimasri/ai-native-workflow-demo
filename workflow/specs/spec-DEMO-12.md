# Spec: DEMO-12: Sign up with email and password

Status: Approved
Plan: workflow/plans/plan-DEMO-12.md | Ticket: DEMO-12

## Overview

Adds account creation with an email and a password. The server exposes `POST /api/signup`, which validates input, rejects a duplicate email with 409, hashes the password with scrypt and stores the account in an in-memory repository. The home page gets a sign-up form that validates as the user types, shows server errors under the right field, and confirms success. No session is created; sign-in is a separate ticket.

## Acceptance Criteria

- [ ] AC1: `POST /api/signup` with a valid email and password returns 201 with `{ id, email, createdAt }` and stores the account.
- [ ] AC2: The email is trimmed and lower-cased before validation and storage.
- [ ] AC3: Invalid input returns 400 `{ error: { code: "VALIDATION_FAILED", fields } }`: `fields.email` for a missing or malformed email or one over 254 characters, `fields.password` for a password under 12 or over 128 characters.
- [ ] AC4: An email that is already registered (in any letter case) returns 409 `{ error: { code: "CONFLICT", message: "An account with this email already exists" } }` and creates nothing.
- [ ] AC5: The password is stored only as a scrypt hash with a per-account random salt, and no response or log line ever contains the password or its hash.
- [ ] AC6: The home page shows a form with labelled Email and Password inputs and a "Create account" button. A successful submit replaces the form with "Account created for <email>."
- [ ] AC7: Field errors appear under the matching input, with `aria-invalid="true"` and `aria-describedby` pointing at the message. The client checks the same rules on submit before calling the API, and also shows the server's `fields` errors.
- [ ] AC8: On 409 the form shows "An account with this email already exists. Use a different email or sign in." and keeps what the user typed.
- [ ] AC9: While the request is in flight the button is disabled and reads "Creating account…". A network failure or 500 shows "Something went wrong. Please try again." and re-enables the button.

## Design

### Server

New files, following `.claude/rules/conventions.md`:

| Layer | File | Responsibility |
| --- | --- | --- |
| Schema | `src/schemas/signup.schema.js` | `signupSchema` (Zod): email trimmed, lower-cased, valid, ≤ 254; password 12–128 |
| Route | `src/routes/signup.routes.js` | `POST /` → `validateBody(signupSchema)` → `signup` |
| Controller | `src/controllers/signup.controller.js` | Calls the service; `null` → `AppError(409, CONFLICT)`; 201 with the public user |
| Service | `src/services/user.service.js` | `createUser({ email, password })`: duplicate check, scrypt hash, save; returns the public user or `null` |
| Repository | `src/repositories/user.repository.js` | `createUserRepository()` with `findByEmail` and `insert`; a `Map` keyed by email |
| Password | `src/services/password.js` | `hashPassword` / `verifyPassword` with `crypto.scrypt`, 16-byte salt, `timingSafeEqual` |

`createApp({ userRepository })` accepts the repository so each test gets a fresh store; it defaults to a new in-memory one.

### Client

New `src/features/signup/`:
- `validateSignUp.js`: the same rules as the server schema, returning `{ email?, password? }`.
- `useSignUp.js`: owns the request state (`idle | submitting | success | error`), calls `postJson("/api/signup")`, maps `ApiError` to field errors, the conflict message or the generic message.
- `SignUpForm.jsx`: renders the form, field errors and states. No `fetch` here.
- `App.jsx` renders `SignUpForm`.

### API contract

| Request | Response |
| --- | --- |
| `POST /api/signup` `{ email, password }` valid | 201 `{ id, email, createdAt }` |
| invalid body | 400 `{ error: { code: "VALIDATION_FAILED", message, fields } }` |
| duplicate email | 409 `{ error: { code: "CONFLICT", message } }` |
| unexpected failure | 500 `{ error: { code: "INTERNAL_ERROR", message: "Something went wrong" } }` |

## Design Diagram

sequenceDiagram: the sign-up request across client and server layers.

```mermaid
sequenceDiagram
  actor V as Visitor
  participant F as SignUpForm
  participant H as useSignUp
  participant R as POST /api/signup
  participant S as user.service
  participant DB as user.repository
  V->>F: submit email + password
  F->>F: validateSignUp (client rules)
  F->>H: signUp(values)
  H->>R: postJson
  R->>R: validateBody(signupSchema)
  R->>S: createUser
  S->>DB: findByEmail
  alt email already registered
    S-->>R: null
    R-->>H: 409 CONFLICT
    H-->>F: conflict message
  else new email
    S->>S: hashPassword (scrypt + salt)
    S->>DB: insert
    S-->>R: public user
    R-->>H: 201 { id, email, createdAt }
    H-->>F: success
  end
```

## Security

- Passwords hashed with scrypt and a 16-byte random salt per account; verification uses `timingSafeEqual`.
- The service returns a public user (`id`, `email`, `createdAt`) built field by field, so the hash can't leak through a spread.
- Bodies over 10 KB are rejected by `express.json({ limit })`; field limits bound the scrypt input.
- No logging of request bodies.
- Known gap, accepted in the plan: the 409 message reveals that an email is registered. Rate limiting is a follow-up.

## Edge Cases

- `  Ana@Example.COM ` signs up as `ana@example.com`.
- Signing up again with a different letter case is a duplicate (409).
- Password of exactly 12 and exactly 128 characters is accepted; 11 and 129 are rejected.
- Malformed JSON returns 400 through the existing error handler.
- Two field errors at once are both shown.
- Submitting twice quickly sends one request (button disabled while submitting).

## Testing

- Server: Supertest for 201, each 400 field, 409 and case-insensitivity against `createApp({ userRepository })`; unit tests for `hashPassword` / `verifyPassword` and `user.service`.
- Client: Testing Library for the form, client-side errors, server field errors, the conflict message, pending and failure states; unit tests for `validateSignUp`.

## Legacy touched

None.

## Out of Scope

Sign-in and sessions, email verification, rate limiting, Google sign-up (DEMO-13), the legacy contact form.

## Changelog

- 2026-12-08: Spec created.
