# Workflow Artifacts

All workflow documents live under `workflow/`, keyed by ticket. They are committed, so the team can review them.

```
workflow/
  plans/         plan-<KEY>.md     /create-plan: ticket + grilling decisions, scope, size check
  specs/         spec-<KEY>.md     /create-spec: acceptance criteria, design, diagram if useful
  tasks/         tasks-<KEY>.md    /create-spec: ordered vertical slices, ticked by /implement-task
  reviews/       review-<KEY>.md   /verify-spec: AC verdicts, blast radius, merge danger
                 pr-<KEY>.md       /create-pr: the PR description
  retros/        retro-<KEY>.md    /retro: lessons and proposed workflow changes
  architecture/  architecture-review-<date>.md   /architecture-review: drift report
```

## Rules

- **One ticket = one plan = one spec = one tasks file = one feature branch = one PR.** If a ticket is too big, the plan says so and recommends a split.
- Plans and specs carry `Status: Draft | Approved`. A spec is approved only by merging its spec PR, which needs a designated approver (CODEOWNERS). The `spec-gate` check reads the spec from `main`.
- Each task is an independently buildable, testable vertical slice with optional `*Gate:*` and `*Human-verify:*` clauses.
- `/implement-task` ticks `- [x]` only when the gate and reviews are green, in the same commit as the code.
- Never edit an approved spec silently. If reality diverges, update the spec and add a `## Changelog` line.
