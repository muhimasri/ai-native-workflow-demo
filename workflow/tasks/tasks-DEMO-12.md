# Tasks: DEMO-12: Sign up with email and password

Spec: workflow/specs/spec-DEMO-12.md
Branch: (set by /implement-task on task 1)

- [ ] **Task 1: Walking skeleton: create an account end to end**
      Server: `user.repository.js`, `password.js` (scrypt), `user.service.js` (`createUser` without the duplicate check yet), `signup.schema.js` with only "email is a string, password is a string", `signup.routes.js`, `signup.controller.js`, mounted at `/api/signup` in `app.js`; `createApp({ userRepository })`.
      Client: `features/signup/useSignUp.js` and `SignUpForm.jsx` with the two inputs and the button; success replaces the form; rendered in `App.jsx`.
      Tests: 201 response shape and storage, password stored as a hash and never returned, hash/verify unit tests; the form submits and shows the success message.
      Covers AC1, AC5, AC6.
      *Human-verify:* run both dev servers, create an account in the browser, see the success message.

- [ ] **Task 2: Validation on both sides**
      Server: full `signupSchema` rules (trim, lower-case, email format, ≤ 254; password 12–128).
      Client: `validateSignUp.js` with the same rules, run on submit; server `fields` errors mapped under the matching input with `aria-invalid` and `aria-describedby`.
      Tests: each 400 field, boundary lengths, normalisation; client-side errors block the request; server field errors render under the right input.
      Covers AC2, AC3, AC7.
      *Human-verify:* none.

- [ ] **Task 3: One account per email**
      Server: `findByEmail` check in `createUser` returning `null`; the controller maps it to 409 CONFLICT.
      Client: the conflict message, keeping the typed values.
      Tests: duplicate and different-case duplicate return 409 and store nothing new; the form shows the conflict message.
      Covers AC4, AC8.
      *Human-verify:* none.

- [ ] **Task 4: Pending and failure states**
      Client: disabled "Creating account…" button while submitting; generic message on network failure or 500, button re-enabled.
      Tests: pending state, double submit sends one request, 500 and network error messages.
      Covers AC9.
      *Human-verify:* throttle the network in dev tools and watch the pending state.
