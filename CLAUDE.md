@AGENTS.md

## Claude Code specifics

- Skills live in `.agents/skills/` (the open Agent Skills location). `.claude/skills` is a symlink to it so Claude Code finds the same files.
- Subagents live in `.claude/agents/`. Skills dispatch them; you don't call them directly.
- Hooks are wired in `.claude/settings.json`; their scripts are in `.claude/hooks/`.
