---
name: retro
description: After a feature merges, mine its review trail for lessons and propose ranked edits to the workflow (new checks, review standards, rule or skill edits, trims). Proposes only; edits nothing without the developer lead's approval.
argument-hint: "<TICKET-KEY>"
disable-model-invocation: true
---

Turn one merged change's review trail into workflow improvements. The goal: **never write the same review comment twice.**

## 1. Gather the trail

- `workflow/reviews/review-<KEY>.md` and `pr-<KEY>.md`
- `workflow/tasks/tasks-<KEY>.md`: which tasks needed fix rounds
- PR comments and any commits added after the last task commit (fixes a human asked for)

## 2. Find the patterns

For each finding, ask: would it recur on another feature? One-off mistakes are not lessons. Search earlier reviews in `workflow/reviews/` for the same issue; a repeat ranks higher.

## 3. Propose, ranked

Write `workflow/retros/retro-<KEY>.md`. Each item names its evidence and the exact edit:
- **New check:** a test, lint rule or gate command that catches it mechanically. Preferred: a check can't be skimmed past.
- **Review standard:** an addition to `.claude/review/standards.md` when it needs judgment.
- **Rule or skill edit:** when the implementer itself should have known.
- **Trim:** an instruction that was ignored, contradicted or is now enforced by a check.

## 4. Wait for approval

**PAUSE.** The developer lead picks items. Only then make those edits. Edits to hooks or settings are proposed as text for a human to apply.
