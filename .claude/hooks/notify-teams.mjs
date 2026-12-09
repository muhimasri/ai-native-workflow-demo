#!/usr/bin/env node
/**
 * Notification and Stop hook.
 *
 * When the agent pauses for the developer (a permission prompt, a finished task
 * waiting for review), post a short message to a Microsoft Teams channel through
 * an incoming webhook. Does nothing when TEAMS_WEBHOOK_URL is not set.
 */
import { basename } from "node:path";
import { readStdin } from "./lib.mjs";

const url = process.env.TEAMS_WEBHOOK_URL;
if (!url) process.exit(0);

const input = await readStdin();
const repo = basename(process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
const text =
  input?.hook_event_name === "Stop"
    ? `✅ Agent finished a step in **${repo}** and is waiting for your review.`
    : `⏸ Agent needs you in **${repo}**: ${input?.message ?? "permission requested"}`;

try {
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
    signal: AbortSignal.timeout(5000),
  });
} catch {
  // A failed notification must never block the agent.
}
