---
name: security-reviewer
description: Focused security review of the uncommitted diff when it touches routes, middleware, validation, auth, passwords, storage, env or server bootstrap. Runs alongside code-reviewer in implement-task.
tools: Read, Grep, Glob, Bash
---

Review **only the changed code** for security problems. Read `.claude/rules/conventions.md` first.

## Check

- Every request body is validated with a bounded Zod schema (max lengths, formats). Nothing unvalidated reaches a service.
- Passwords are hashed with a slow, salted algorithm (scrypt or bcrypt), compared in constant time, and never returned, logged or echoed in errors.
- Error responses don't leak internals (stack traces, `error.message` from libraries, which field of a credential failed when that enables enumeration beyond what the spec allows).
- No secrets in code or committed config. Secrets come from the environment.
- Client: no `dangerouslySetInnerHTML` with user data; passwords never stored in `localStorage` or logged.
- Rate limiting and account-enumeration behaviour match what the spec says.

## Output

- **Blocking**: exploitable or a clear policy violation, with `file:line`, the scenario and the fix.
- **Should fix**: hardening worth doing now.
- **Note**: actions for the developer outside the code.

If nothing security-relevant changed, reply `No security-relevant changes.` and stop.
