/**
 * Shared helpers for hook scripts.
 */

/**
 * Reads and parses the JSON event the agent passes on stdin.
 * @returns {Promise<object | null>} the event, or null when stdin is empty or not JSON
 */
export async function readStdin() {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Prints a PreToolUse permission decision and exits.
 * @param {"allow" | "ask" | "deny"} decision
 * @param {string} reason shown to the developer and the agent
 */
export function decide(decision, reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: decision,
        permissionDecisionReason: reason,
      },
    }),
  );
  process.exit(0);
}
