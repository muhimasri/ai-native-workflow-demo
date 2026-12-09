---
name: quick-task
description: Build one small change (a bug fix or minor enhancement) without a spec. Writes a self-contained change note, runs one implement-task cycle, verifies it and opens the PR.
argument-hint: "<what to fix or change>"
disable-model-invocation: true
---

The small sibling of the full workflow: same checks, same review, same verification, minus the plan and the spec.

Use it only when the work is one buildable, testable slice. If it needs more than one commit to make sense, stop and run `/create-plan` instead.

1. Ground the change in real files. Ask only the questions that change what you build.
2. Write `workflow/changes/<NN>-<name>.md` with Context, an Acceptance checklist and a single `- [ ] Task 1` with its `*Gate:*` and `*Human-verify:*` clauses. **Pause for approval.**
3. Run one `/implement-task` cycle against the change note.
4. Run `spec-verifier` against the note's Acceptance list and append its report as `## Verification`.
5. Run `/create-pr`, linking the change note instead of a spec. `spec-gate` accepts change notes.
