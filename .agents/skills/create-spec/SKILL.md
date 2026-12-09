---
name: create-spec
description: Turn an approved plan into a spec with acceptance criteria and an optional diagram, plus a separate tasks file of vertical slices. Saves workflow/specs/spec-<KEY>.md and workflow/tasks/tasks-<KEY>.md and pauses for approval. No code changes.
argument-hint: "<TICKET-KEY>  e.g. DEMO-12"
disable-model-invocation: true
---

Write the spec and the task breakdown for one planned ticket. Documents only.

## 0. Preconditions

- Read `workflow/plans/plan-<KEY>.md`. If missing, stop: run `/create-plan <KEY>` first.
- If its status isn't `Approved`, ask before continuing.

## 1. Delegate to `spec-writer`

Invoke the `spec-writer` subagent with the key, the plan path and today's date. It reads the plan, the rules and the code itself, and returns `=== SPEC ===`, `=== TASKS ===` and `=== OPEN QUESTIONS ===`.

## 2. Resolve open questions

Ask the developer (up to 4 per round, recommended option first), send the answers back to the same `spec-writer`, repeat until none are left.

## 3. Check the draft

- Every acceptance criterion is specific and testable, and covered by at least one task.
- Every task is a vertical slice: it builds, passes its own tests and can be committed on its own.
- A diagram appears only when it helps, and its type fits (sequence for call order, flowchart for branching, state for lifecycles, ER for data).
- Paths and symbols cited actually exist.
- The spec's sections follow the team's design template, so it can be published to Confluence unchanged.

## 4. Save and pause

Save both files with `Status: Draft`. Say:
"Spec and tasks ready. Push them on a `spec/<KEY>` branch and open a spec PR for the team."
**PAUSE.** The spec becomes `Approved` only when its PR is approved by a designated reviewer and merged. After that, a `publish-design` step can copy it to Confluence.
