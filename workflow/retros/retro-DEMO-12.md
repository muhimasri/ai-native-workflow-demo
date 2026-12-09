# Retro: DEMO-12: Sign up with email and password

Status: Proposed (developer lead picks items below)
Trail: [review-DEMO-12.md](../reviews/review-DEMO-12.md) | [pr-DEMO-12.md](../reviews/pr-DEMO-12.md) | [tasks-DEMO-12.md](../tasks/tasks-DEMO-12.md) | Date: 2026-12-08

Goal: **never write the same review comment twice.**

## What the trail shows

| | Count |
| --- | --- |
| Tasks | 4, all green on the gate before commit |
| AI review findings that changed code | 4 (1 Blocking, 3 Should fix) |
| Findings caught by the spec-verifier, not per-task review | 1 (missing service tests) |
| Findings deferred to a later task | 2 (both from Task 1) |
| Human PR comments | none yet |
| Earlier reviews to compare | none (first feature through the workflow) |

## Proposals, ranked

### 1. Storage enforces uniqueness; a check before an `await` is a race (review standard + spec edit)

**Evidence:** two findings, one root cause.
- Task 1: Blocking, because `insert` silently overwrote an existing email.
- Task 3: Should fix, because two concurrent sign-ups both passed `findByEmail` while scrypt ran, and the loser got a 500 (`user.service.js:28-35`).

The spec's edge-case list didn't mention concurrency, so nobody planned for it.

**This will recur:** every "create unless it exists" endpoint (Google sign-up in DEMO-13 is next).

**Edits:**
- `.claude/review/standards.md`, new section:
  > ## Invariants
  > - A uniqueness or existence check that runs before an `await` and is acted on after it is a race. The repository enforces the invariant and throws a named error; the service maps it to `null`. Ask for a concurrent test (`Promise.all`).
- `.agents/skills/create-spec/SKILL.md`, edge-cases step: "For every endpoint that creates something, list what happens when two requests for the same resource arrive at once."

### 2. Every service and repository has a direct test (new check)

**Evidence:** `testing.md` already says "Services are tested directly with a fresh in-memory repository per test". Tasks 1 and 3 both shipped without one, and both per-task reviews passed it. Only the spec-verifier caught it, which led to commit `542b146`. A rule that was read and skipped twice belongs in a check.

**Edit:** add `scripts/check-test-pairs.mjs` and run it first in `npm run check`. For each `server/src/services/*.js` and `server/src/repositories/*.js`, it fails unless `server/test/<same name>.test.js` exists. Today's files all pass. Then **trim** the `testing.md` line to "Enforced by `check-test-pairs`".

### 3. The first slice that accepts input carries its bounds and its failure path (skill edit)

**Evidence:** Task 1 shipped with an unbounded password and a form that stuck in "submitting" on failure. Both were deferred to Task 2. Deferring them was correct, but the slice order invited it.

**Edit:** `.agents/skills/create-spec/SKILL.md`, slicing step: "The first slice that accepts input includes its size limits and its failure path. Wording and polish of messages can come in later slices."

### 4. Show errors from one source at a time (conventions)

**Evidence:** Task 2 Should fix. `SignUpForm` merged stale server field errors with new client errors, so a field the user had fixed kept its old message. The fix was a test written first and seen failing. Any form with client and server validation can hit this.

**Edit:** `.claude/rules/conventions.md`, client forms bullet: "When errors come from the client and the server, show one source wholesale (client first); never merge them."

### 5. Say how server tests import Vitest (rule edit, low)

**Evidence:** the new `user.service.test.js` failed to load on its first run with `describe is not defined`. Server tests import `describe/it/expect` from `vitest`, while client tests use globals. It cost one gate run.

**Edit:** `.claude/rules/testing.md`: "Server tests import `describe`, `it`, `expect` from `vitest`; client tests use the globals set up in `vite.config.js`."

## Not lessons

- **Global `button[type="submit"]` style:** a one-off, passed to the architecture review instead.
- **409 reveals a registered email:** a product decision taken in the plan, not a review miss.

## Approved items

_The developer lead ticks items; only then are the edits made, each with the retro linked in the commit._

- [ ] 1  - [ ] 2  - [ ] 3  - [ ] 4  - [ ] 5
