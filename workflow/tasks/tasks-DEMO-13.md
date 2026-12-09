# Tasks: DEMO-13: Sign up with Google

Spec: workflow/specs/spec-DEMO-13.md
Branch: feature/DEMO-13-google-signup

- [ ] **Task 1: Server: Google sign-up endpoint**
      Server: `ErrorCode.UNAUTHORIZED`; `google-verifier.js` wrapping `google-auth-library`; repository `insert` with `googleId` and `setGoogleId`; `user.service.signUpWithGoogle`; `google-signup.schema.js`, route and controller; `createApp({ googleVerifier })` mounts the route only when given; `index.js` reads `GOOGLE_CLIENT_ID`; `.env.example`.
      Tests: 201 new, 200 for a password account and a Google account, 401 for each rejection kind, 400, 409, the concurrent case, 404 when not configured; service tests; verifier unit test with a stubbed client.
      Covers AC1–AC7 (server side of AC7).
      *Gate:* `npm run check`.
      *Human-verify:* none.

- [ ] **Task 2: Client: Continue with Google**
      Client: `useGoogleSignIn.js` (script loading, credential post, status) and `GoogleSignUpButton.jsx` above the email form with the "or" divider; both success messages; no button without `VITE_GOOGLE_CLIENT_ID`.
      Tests: button rendered through a fake `google.accounts.id`; 201 and 200 messages; hidden without a client ID.
      Covers AC7 (client side), AC8.
      *Human-verify:* with a real client ID for `http://localhost:5173`, sign up with a Google account, then again to see "Welcome back".

- [ ] **Task 3: Client: Google failure states**
      Client: the alert on script load failure, 401 and 409; the email form stays usable; closing Google's prompt shows nothing.
      Tests: script `onerror`, 401, 409, then a successful email sign-up on the same page.
      Covers AC9.
      *Human-verify:* block `accounts.google.com` in dev tools and check the alert and the email form.
