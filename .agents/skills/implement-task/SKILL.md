---
name: implement-task
description: Implement exactly one task from workflow/tasks/tasks-<KEY>.md. Creates the branch on the first task, writes code and tests, runs the checks, runs the code and security reviewers, ticks the task and stops with a proposed commit message. Never commits on its own.
argument-hint: "<TICKET-KEY> [task-number]  e.g. DEMO-12 or DEMO-12 3"
disable-model-invocation: true
---

Implement **one** task, then stop for the developer. One command runs every step below; it pauses for review, and the commit guard hook asks before any commit.

## 0. Preconditions

- Read `workflow/tasks/tasks-<KEY>.md` and `workflow/specs/spec-<KEY>.md`. If the spec isn't `Approved`, warn and continue only on an explicit yes.
- Pick task `N` if given, otherwise the first unchecked `- [ ]`. If all are ticked, point to `/verify-spec <KEY>`.

## 1. Branch

First task: from an up-to-date `main`, create `feature/<KEY>-<slug>` and record it as `Branch:` in the tasks file. Later tasks: confirm you're on that branch.

## 2. Understand the task

Read the task, its ACs and the relevant spec sections, the rules, and the reference files for the pattern you're about to write. If the task is ambiguous or conflicts with the code, ask before writing code.

## 3. Implement

- Follow the spec and the reference code. Leave legacy code alone unless the task needs it.
- Add tests for this task's behaviour, including the error paths the spec lists.
- JSDoc on exported functions. Comments describe the code as it is now.

## 4. Checks

Run `npm run check` (tests + build) plus the task's own `*Gate:*` commands.

- On a failure caused by this task: fix the cause and re-run. **At most 2 fix attempts.** Still red: stop and report. Don't tick the task.
- **Never weaken, skip, delete or loosen an existing test** to get green.

## 5. AI review

Run the reviewers in parallel on the uncommitted diff, passing the task text and the spec path:
- `code-reviewer`: always.
- `security-reviewer`: when the diff touches routes, middleware, validation schemas, auth, password handling, storage, `.env*` or server bootstrap.

Fix every **Blocking** finding and re-run the checks (its own budget of 2 rounds). Fix **Should fix** items or list them as deferred.

## 6. Tripwires (stop, don't commit)

- An existing test was removed or loosened, or `.skip` / `.only` / `.todo` added.
- The diff touches `.claude/hooks/**`, `.claude/settings*.json` or `.agents/skills/**`.

## 7. Tick and hand over

Tick the task `- [x]`, update the spec with a `## Changelog` line if reality diverged, then print:

```
✅ Task <N>/<total> of <KEY> ready for your review: <title>
Checks: tests ✓ (<n>) | build ✓
Review: code-reviewer <result> | security-reviewer <result or "not needed">
Human-verify: <the task's clause>

Proposed commit:
  <KEY>: <Imperative title>
```

**STOP.** The developer reviews the diff and commits. If the agent is asked to commit, the commit guard hook raises a permission prompt.
