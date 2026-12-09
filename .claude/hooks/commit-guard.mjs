#!/usr/bin/env node
/**
 * PreToolUse guard for shell commands.
 *
 * The agent may commit, push and open pull requests, but never on its own:
 * any `git commit`, `git push`, `gh pr create` or `gh pr merge` raises a
 * permission prompt the developer must answer. Everything else passes through.
 *
 * The match is deliberately broad; an extra prompt is cheaper than a silent commit.
 */
import { readStdin, decide } from "./lib.mjs";

const input = await readStdin();
const command = String(input?.tool_input?.command ?? "");

const GIT_WRITE = /\bgit\b[^|;&\n]*\s(commit|push)\b/;
const PR_WRITE = /\bgh\s+pr\s+(create|merge)\b/;

if (GIT_WRITE.test(command) || PR_WRITE.test(command)) {
  decide(
    "ask",
    "GUARDRAIL: the agent never commits, pushes or opens a PR on its own. " +
      "Approve only if you reviewed this task's diff and asked for this.",
  );
}
