# workflow/

Every AI-assisted change leaves a trail here, keyed by ticket. Formats and rules: `.claude/rules/workflow-artifacts.md`.

| Folder | File | Written by | Approved by |
| --- | --- | --- | --- |
| `plans/` | `plan-<KEY>.md` | `/create-plan` | the developer |
| `specs/` | `spec-<KEY>.md` | `/create-spec` | a designated reviewer, by merging the spec PR |
| `tasks/` | `tasks-<KEY>.md` | `/create-spec`, ticked by `/implement-task` | with the spec |
| `reviews/` | `review-<KEY>.md`, `pr-<KEY>.md` | `/verify-spec`, `/create-pr` | read by the PR reviewer |
| `retros/` | `retro-<KEY>.md` | `/retro` | the developer lead picks items |
| `architecture/` | `architecture-review-<date>.md` | `/architecture-review` | an architect and a senior engineer |
