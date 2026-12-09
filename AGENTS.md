# AGENTS.md

Project rules for any coding agent working in this repo (Claude Code, Devin, Copilot, Codex, Cursor and others that read `AGENTS.md`).

## What this repo is

A small sign-up app (React client, Node/Express server) built with a spec-driven, AI-native workflow. The app is deliberately small; the workflow around it is the point.

## Read before writing code

- `.claude/rules/core-principles.md`: how to work, comments, git
- `.claude/rules/conventions.md`: server and client patterns, with reference files
- `.claude/rules/legacy-areas.md`: code that must not be imitated
- `.claude/rules/testing.md`: how tests are written
- `.claude/rules/workflow-artifacts.md`: plan, spec, tasks and review formats

## Workflow

Every change is keyed by a ticket (`DEMO-12`). Run the skills in order, each one by hand:

```
/create-plan KEY     ticket + grilling → workflow/plans/plan-KEY.md          (developer approves)
/create-spec KEY     plan → workflow/specs/spec-KEY.md + tasks/tasks-KEY.md   (team approves in a spec PR)
/implement-task KEY  one vertical slice: code, tests, checks, AI review       (developer reviews and commits)
/verify-spec KEY     whole branch vs acceptance criteria → reviews/review-KEY.md
/create-pr KEY       PR description from the review packet                   (designated approvers merge)
/retro KEY           lessons → proposed rule, check and skill changes        (developer lead approves)
```

Small fixes use `/quick-task` instead: a one-file change note, still reviewed and verified.

## Commands

Run from the repo root:

- `npm test`: server and client tests
- `npm run build`: client production build
- `npm run check`: the full quality gate (tests + build)

## Hard rules

- Never commit or push on your own. A hook asks the developer every time.
- Never read `.env` files or secrets. A hook refuses.
- Never weaken, skip or delete a test to get green.
- New code follows the reference files in `conventions.md`, never the legacy areas.
