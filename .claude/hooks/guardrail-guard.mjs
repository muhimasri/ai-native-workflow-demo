#!/usr/bin/env node
/**
 * PreToolUse guard for file edits.
 *
 * The guardrails themselves (hooks, settings, skills, subagents) are owned by
 * the team. An agent editing them is always a high-risk change, so it asks first.
 */
import { readStdin, decide } from "./lib.mjs";

const input = await readStdin();
const path = String(input?.tool_input?.file_path ?? "").replaceAll("\\", "/");

const GUARDED = /(^|\/)(\.claude\/(hooks|settings[^/]*\.json|agents)|\.agents\/skills)(\/|$)/;

if (GUARDED.test(path)) {
  decide(
    "ask",
    `GUARDRAIL: ${path} is part of the team's guardrails (hooks, settings, skills or subagents). ` +
      "Changes here go through review like code. Approve only if you asked for this edit.",
  );
}
