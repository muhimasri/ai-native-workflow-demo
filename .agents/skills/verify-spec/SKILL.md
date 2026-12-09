---
name: verify-spec
description: Verify a finished feature branch against workflow/specs/spec-<KEY>.md with the spec-verifier subagent. Writes workflow/reviews/review-<KEY>.md (acceptance verdicts, blast radius, merge danger, human checks). Read-only on code.
argument-hint: "<TICKET-KEY>"
disable-model-invocation: true
---

Check the whole branch against its spec before the PR. Never changes code.

1. Read the spec and tasks. List any unchecked tasks and ask whether to verify anyway.
2. Invoke the `spec-verifier` subagent with the spec path, the tasks path and base branch `main`.
3. Write `workflow/reviews/review-<KEY>.md`:

```markdown
# Review: <KEY>: <title>
Spec | Tasks | Branch | Commits | Verified: <date>

## ⚠ Review these first
## Acceptance criteria
## Blast radius
## Merge danger
## Automated verification
## Verify by hand
```

4. Report the "Review these first" list and the verdict summary (`7 Met, 1 Not verifiable from diff`). Say plainly if anything is `Not met` or `Partially met`.
5. Point to `/create-pr <KEY>`.
