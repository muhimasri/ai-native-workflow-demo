# Architecture review: 2026-12-08

Scope: `server/src`, `client/src` as of `feature/DEMO-12-email-signup` (`6f49947`), the code `main` will hold once DEMO-12 merges.
Intended shape: `AGENTS.md`, `.claude/rules/conventions.md`, `legacy-areas.md`, `docs/architecture.md`.
For: an architect and a senior engineer to pick items. Each picked item becomes its own ticket or `/quick-task`.

**Summary:** the new code follows the layering, and no layer skips the one below it. The drift sits in the legacy areas and in two places DEMO-12 made convenient for one form and costly for the second, which DEMO-13 is about to add.

## Ranked by payoff over cost

### 1. Legacy contact handler logs an email address and hides failures as 200

- **Evidence:** `server/src/legacy/contact.js:5-6` (invalid input returns **200** `{ success: false }`), `:8` (`console.log` of the visitor's email), `:11-12` (raw `e.message` sent to the client). It is still mounted at `server/src/app.js:24`.
- **Departs from:** conventions (Zod via `validateBody`, `AppError`, no envelope, no leaked internals); the security standard of no personal data in logs.
- **Before → after:**
  ```
  POST /api/contact → contactHandler (inline checks, console.log, { success, data })
  POST /api/contact → validateBody(contactSchema) → contact.controller → contact.service
                       400 { error: { code, fields } } | 202 { id }
  ```
- **Cost:** small. **Payoff:** removes the only personal data written to logs. Needs a ticket, because `legacy-areas.md` says legacy migrates only when a spec says so.

### 2. One `Field` component and global form styles, ahead of the second form

- **Evidence:** `Field` lives inside `client/src/features/signup/SignUpForm.jsx:9-22`. `.field`, `.field-error`, `.form-error` and `button[type="submit"]` are global in `client/src/styles.css:14-50`.
- **Departs from:** "one folder per feature" works against reuse here. DEMO-13 adds a "Continue with Google" button and an error, so the next form will copy `Field` or reach into the sign-up feature's internals.
- **Before → after:**
  ```
  features/signup/SignUpForm.jsx  { Field, SignUpForm }      styles.css: .field, button[type=submit]
  components/Field.jsx, components/Button.jsx (+ .module.css)  features/* import from components/
  ```
- **Cost:** small. **Payoff:** high timing, best done before DEMO-13's slice 2.

### 3. Sign-up rules written twice

- **Evidence:** limits and messages exist in both `client/src/features/signup/validateSignUp.js:6-27` and `server/src/schemas/signup.schema.js:7-22`. The email checks already differ (a hand-written regex vs Zod's `.email()`; noted in Task 2's review).
- **Departs from:** no duplicated helpers. The two copies will drift, and the server's field errors only paper over it.
- **Before → after:**
  ```
  client: validateSignUp (own limits, own regex)   server: signupSchema (own limits)
  shared/signup-rules.js (limits + messages + zod schema) → used by both; validateSignUp = schema.safeParse
  ```
- **Cost:** medium (a shared workspace package plus Zod in the client bundle). **Payoff:** one place to change a rule.

### 4. Server data held in hook state

- **Evidence:** `client/src/features/signup/useSignUp.js:23-26` keeps status, `user`, field errors and error in four `useState`s.
- **Departs from:** conventions: "No server data copied into `useState` beyond what the form owns." Acceptable for one mutation; it won't scale to sign-in, "current user" and cache invalidation.
- **Before → after:**
  ```
  useSignUp: useState × 4 + try/catch
  useSignUp: useMutation({ mutationFn: (v) => postJson("/api/signup", v) })   (TanStack Query)
  ```
- **Cost:** medium (new dependency, provider in `main.jsx`). **Payoff:** grows with every feature that reads server data. Decide before sign-in.

### 5. Unhandled errors logged as raw objects

- **Evidence:** `server/src/middleware/error-handler.js:25` calls `console.error("Unhandled error", err)`.
- **Departs from:** no logger, no request id, no redaction. An error that carries request data would be printed whole.
- **Before → after:** `console.error(err)` becomes `logger.error({ requestId, code: err.code, message: err.message })` from a small `src/logger.js` that drops known sensitive keys.
- **Cost:** small. **Payoff:** medium; matters most once real storage is in place.

### 6. Dead legacy component

- **Evidence:** `client/src/legacy/OldContactForm.jsx` is imported nowhere (`grep -rn OldContactForm client/src` finds only the file itself).
- **Action:** delete it in the same ticket as item 1.

## Watched, no action yet

- `createApp` (`server/src/app.js:18-23`) builds each feature's service inline. That is fine for one feature. Revisit when it wires three or more.

## Picked items

_Architect and senior engineer:_ - [ ] 1  - [ ] 2  - [ ] 3  - [ ] 4  - [ ] 5  - [ ] 6
