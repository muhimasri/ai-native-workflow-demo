# Core Principles

- **Simplicity first.** Make the smallest change that fully solves the problem. Don't build abstractions for one caller.
- **Root causes, not patches.** No temporary fixes, no swallowed errors.
- **Scope discipline.** Deliver exactly what the task or spec asks for. Raise adjacent improvements as optional follow-ups; never fold them into the change.
- **Ground every claim in code.** Before naming a file, function or route in a plan, spec or question, confirm it exists.
- **Follow the reference code**, not whatever happens to sit nearby. See `legacy-areas.md`.

## Comments

- Comments describe the code as it is now. Never narrate history or reference a ticket, spec or task in source; that context lives in `workflow/` and git.
- JSDoc every exported function: one or two lines, plus `@param` / `@returns` when they add something.

## Git

- The agent never runs `git commit` or `git push` on its own. `implement-task` proposes a commit message; the developer commits. The commit guard hook asks for permission if the agent tries.
- Commit messages: `DEMO-12: <Imperative sentence>`.
- Branches: `spec/<KEY>` for spec PRs, `feature/<KEY>-<slug>` for code.
