## DEMO-12: Sign up with email and password

Spec: [workflow/specs/spec-DEMO-12.md](../specs/spec-DEMO-12.md) | Tasks: 4/4 | Review packet: [review-DEMO-12.md](review-DEMO-12.md)

### Why

Visitors can't create an account yet. This adds `POST /api/signup` (validated, scrypt-hashed, duplicate-safe) and a sign-up form on the home page. Sign-in, sessions and rate limiting are separate tickets.

### ⚠ Review these first

1. **Concurrent duplicate sign-up** (`server/src/services/user.service.js:28-35`). A race found in security review now returns 409 instead of 500. This logic isn't in the spec diagram.
2. **409 reveals a registered email.** Accepted in the plan; rate limiting is the follow-up.
3. **Global `button[type="submit"]` style** (`client/src/styles.css:37-50`) applies to every future form.
4. **Direct service tests were missing** on the first verification run; added in `542b146`.

### Acceptance criteria

- AC1 201 with the public user: **Met**
- AC2 email trimmed and lower-cased: **Met**
- AC3 400 with field errors and limits: **Met**
- AC4 409 on duplicate, any case, creates nothing: **Met**
- AC5 scrypt hash, never in a response or log: **Met**
- AC6 labelled form, success message: **Met**
- AC7 accessible field errors, client and server rules: **Met**
- AC8 conflict message keeps typed values: **Met**
- AC9 pending and failure states: **Met**

### Blast radius

| Shared code | Callers | Risk |
| --- | --- | --- |
| `createApp()` gains an optional `{ userRepository }` | 5 files; all still work with no argument | Low |
| `client/src/styles.css` global form and button rules | 1 import (`main.jsx`), every submit button | Low |
| `App.jsx` renders the form | root | Low |

Legacy code: not touched.

### Merge danger

**Two-way door.** No migration, no persisted data, no config change, no existing contract changed.
Risk: Normal (High for `password.js` and `user.service.js`, both security-reviewed).
Undo: `git revert -m 1 <merge commit>`.

### How tested

- [x] `npm run check`: 28 server tests, 18 client tests, client build
- [x] Every route covers 201, each 400 field, 409, case-insensitive 409, concurrent 409 and malformed JSON
- [x] Per-task AI code and security review (log in the review packet)

### Verify by hand

- [ ] Throttle the network to Slow 3G and watch "Creating account…" stay disabled
- [ ] Register the same email twice and read the conflict message in place
- [ ] Tab through with a screen reader and hear each field error

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_011zPiwbPg4DXKq6AwXP5zn1
