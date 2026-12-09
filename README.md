# AI-native workflow demo

A small sign-up app (React + Node) built with a spec-driven, AI-native development workflow. The app is deliberately small; the point is the ecosystem around it: rules, skills, subagents, hooks, artifacts, gates and a feedback loop.

Everything in `workflow/` was produced by running the skills in this repo with an AI coding agent. Where a step pauses for a developer decision, the recommended option was taken, and each plan's grilling log records it.

## The workflow

```mermaid
flowchart TD
  T["Ticket (tickets/DEMO-12.md)"] --> P["/create-plan: readiness check, grilling, size check"]
  P --> S["/create-spec: acceptance criteria, design, vertical slices"]
  S --> A{{"Spec PR: designated reviewer approves and merges"}}
  A --> B["/implement-task: one slice per run, tests, checks, AI code + security review"]
  B -->|"hook asks before every commit"| B
  B --> V["/verify-spec: every acceptance criterion, blast radius, merge danger"]
  V --> PR{{"Feature PR: spec-gate check + reviewer approval"}}
  PR --> R["/retro and /architecture-review: lessons become rules and checks"]
  R -.-> P
```

## Where to look

| What | Where |
| --- | --- |
| Project rules for any agent | [`AGENTS.md`](AGENTS.md), [`.claude/rules/`](.claude/rules) |
| Skills (open Agent Skills format) | [`.agents/skills/`](.agents/skills), mirrored at `.claude/skills` |
| Subagents | [`.claude/agents/`](.claude/agents) |
| Hooks and their wiring | [`.claude/hooks/`](.claude/hooks), [`.claude/settings.json`](.claude/settings.json) |
| Review standards | [`.claude/review/standards.md`](.claude/review/standards.md) |
| spec-gate check and CI | [`.github/workflows/`](.github/workflows) |
| Plans, specs, tasks, reviews, retros | [`workflow/`](workflow) |
| Tickets (standing in for Jira) | [`tickets/`](tickets) |

## Run it

```bash
npm ci --prefix server && npm ci --prefix client
npm run check          # tests + build: the same gate implement-task runs
npm run dev:server     # API on :3001
npm run dev:client     # app on :5173
```
