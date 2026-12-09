---
name: architecture-review
description: Periodic scan of the codebase for architectural drift (code that strays from the conventions, shallow modules, duplicated helpers, leaky boundaries). Writes a ranked report with before/after sketches for an architect and a senior engineer to discuss. Writes no code.
disable-model-invocation: true
---

Run it every few features, not per change.

1. **Load the intended shape:** `AGENTS.md`, `.claude/rules/conventions.md`, `legacy-areas.md`, `docs/architecture.md`.
2. **Scan for drift** (delegate a wide sweep to an explore subagent):
   - Drift: code in a layer the conventions say it doesn't belong in (logic in a route, `fetch` in a component, storage outside a repository).
   - Shallow modules: a wrapper whose interface is as big as its body.
   - Duplicated helpers: the same logic in two places under different names.
   - Leaky boundaries: a response exposing storage shape, a component reaching into another feature's internals.
   - Growth hotspots: a component or file collecting props, state or responsibilities faster than the rest.
3. **Write** `workflow/architecture/architecture-review-<YYYY-MM-DD>.md`, at most ten items, ranked by payoff over cost. Each item: title, evidence as `file:line`, the rule it departs from, and a short before/after sketch.
4. **Pause.** An architect and a senior engineer pick items; each picked item becomes its own `/quick-task` or ticket.
