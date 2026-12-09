# Review: DEMO-12: Sign up with email and password

Spec: [spec-DEMO-12.md](../specs/spec-DEMO-12.md) | Tasks: [tasks-DEMO-12.md](../tasks/tasks-DEMO-12.md) (4/4) | Branch: `feature/DEMO-12-email-signup` | Commits: `311ea95..542b146` (5) | Verified: 2026-12-08

**Verdict: 9 Met, 0 Partially met, 0 Not met.** The feature stays inside its own folders. The only shared code touched is `createApp` (backward compatible) and the global stylesheet. Two-way door.

## ⚠ Review these first

1. **Concurrent duplicate sign-up** (`server/src/services/user.service.js:28-35`). The security reviewer found that two sign-ups for one new email could both pass the duplicate check while the password hashes, and the loser got a 500. The fix maps the repository's `DuplicateEmailError` to `null`, so both paths return 409. This is the one piece of logic the spec's diagram doesn't show; read it.
2. **409 reveals that an email is registered.** This is an accepted gap, decided in the plan, and rate limiting is a follow-up ticket. Confirm you still accept it.
3. **Global submit-button style** (`client/src/styles.css:37-50`). `button[type="submit"]` now applies to every submit button in the client. Today that is only the sign-up form (the legacy contact form isn't mounted), but any future form inherits it.
4. **Service unit tests were missing on the first verification run.** The spec's Testing section and `testing.md` require direct service tests. They were added in `542b146` and the gate was re-run. See the *Verification runs* section.

Everything else is Met with a test behind it and reaches no further than the feature.

## Acceptance criteria

| AC | Verdict | Evidence |
| --- | --- | --- |
| AC1: 201 with `{ id, email, createdAt }`, stored | Met | `signup.controller.js:17`, `user.service.js:32`; `signup.test.js:18`, `user.service.test.js:15` |
| AC2: email trimmed and lower-cased | Met | `signup.schema.js:14-15`; `signup.validation.test.js:16` |
| AC3: 400 `VALIDATION_FAILED` with `fields`; 254 / 12–128 limits | Met | `signup.schema.js:16-22`; `signup.validation.test.js:23` (email cases), `:34` (11/12/128/129), `:45` (both fields); `signup.test.js:37` |
| AC4: 409 `CONFLICT` on any letter case, creates nothing | Met | `signup.controller.js:16`, `user.service.js:28,34`; `signup.duplicate.test.js:18`, `:27` (race), `:32` (case) |
| AC5: scrypt hash, random salt, never in a response or log | Met | `password.js:17-19,33`; `password.test.js:11`, `signup.test.js:27`, `user.service.test.js:15`. No logging added; the existing error handler logs only unhandled errors, never request bodies |
| AC6: labelled form; success replaces it with "Account created for…" | Met | `SignUpForm.jsx:31,50-70`; `SignUpForm.test.jsx:20` |
| AC7: field errors under inputs with `aria-invalid` / `aria-describedby`; client rules plus server `fields` | Met | `SignUpForm.jsx:14`; `SignUpForm.test.jsx:32`, `:45`, `:69`; `validateSignUp.test.js:8-25` |
| AC8: conflict message, typed values kept | Met | `useSignUp.js:8,47`; `SignUpForm.test.jsx:56` |
| AC9: disabled "Creating account…", generic failure message, re-enabled | Met | `SignUpForm.jsx:67-68`, `useSignUp.js:9,47`; `SignUpForm.test.jsx:86`, `:104`, `:114` |

## Scope drift

None. Every changed file traces to a task. `styles.css` gained form styles that Task 4 needed (`.field`, `.field-error`, `.form-error`, the submit button).

## Edge cases from the spec

| Edge case | Handled | Test |
| --- | --- | --- |
| `  Ana@Example.COM ` stored as `ana@example.com` | Yes | `signup.validation.test.js:16` |
| Different letter case is a duplicate | Yes | `signup.duplicate.test.js:32` |
| Password 12 and 128 accepted; 11 and 129 rejected | Yes | `signup.validation.test.js:34`, `validateSignUp.test.js:25` |
| Malformed JSON → 400 | Yes | `signup.validation.test.js:51` |
| Two field errors shown at once | Yes | `signup.validation.test.js:45`, `SignUpForm.test.jsx:32` |
| Double submit sends one request | Yes | `SignUpForm.test.jsx:86` |
| *Not in the spec:* two concurrent requests for one email | Yes (found in review) | `signup.duplicate.test.js:27`, `user.service.test.js:30` |

## Blast radius

| Shared code | Change | Callers (counted) | Risk |
| --- | --- | --- | --- |
| `createApp()` in `server/src/app.js` | Takes an optional `{ userRepository }`; mounts `/api/signup` | 5 files: `index.js` and 4 test files (`health`, `signup`, `signup.validation`, `signup.duplicate`). All work with no argument because of the default | Low |
| `client/src/styles.css` | New global rules, including `button[type="submit"]` | Imported once, by `main.jsx`; affects every submit button. Only `SignUpForm` today | Low |
| `client/src/App.jsx` | Renders `SignUpForm` in place of the placeholder text | Root component | Low |
| `errors.js`, `error-handler.js`, `validate-body.js`, `api/client.js` | Used, not changed | n/a | None |
| Legacy (`legacy/contact.js`, `OldContactForm.jsx`) | Not touched | n/a | None |

## Merge danger

**Two-way door.** No migration, no persisted data (in-memory store), no config or environment change, no change to an existing contract. Reverting the merge commit removes the route, the form and the styles completely.

- Risk: **Normal** overall; **High** for the password-handling files (`password.js`, `user.service.js`), which got security review on Tasks 1 and 3.
- Undo: `git revert -m 1 <merge commit>`. Nothing else to clean up.

## Automated verification

| Command | Result |
| --- | --- |
| `git log --oneline main..HEAD` | 5 commits, all `DEMO-12:` |
| `npm run check` (server tests, client tests, client build), first run | Pass: 24 server, 18 client, build OK. Found: no direct `user.service` tests |
| `npm run check` after `542b146` | Pass: 28 server, 18 client, build OK |

### Verification runs

1. First run: ACs all Met, but the spec's Testing section ("unit tests for … `user.service`") and `testing.md` ("Services are tested directly with a fresh in-memory repository per test") were not satisfied. The service was covered only through Supertest.
2. Added `server/test/user.service.test.js` (4 tests, including the race and the rethrow of non-duplicate errors), committed as `542b146`, and re-ran the gate: green.

### Review log per task (from `/implement-task`)

| Task | Reviewer findings | Outcome |
| --- | --- | --- |
| 1 | code-reviewer **Blocking**: repository `insert` silently overwrote an existing email | Fixed, with a test |
| 1 | code-reviewer and security-reviewer **Should fix**: request failure left the form stuck; password length unbounded | Deferred to Task 2, fixed there |
| 2 | code-reviewer **Should fix**: stale server field errors merged with new client errors | Test written first and seen failing, then fixed |
| 3 | security-reviewer **Should fix**: concurrent duplicate sign-up returned 500 | Test written first and seen failing, then fixed |
| 4 | Nitpick only (double-submit guard duplicates the disabled button) | Kept on purpose |

## Verify by hand

- [ ] Task 4 *Human-verify*: in the browser, throttle the network to Slow 3G, submit, and watch the button read "Creating account…" and stay disabled.
- [ ] Submit an email that is already registered and check the conflict message reads well next to the form.
- [ ] Tab through the form with a screen reader and confirm each error is announced with its field.
