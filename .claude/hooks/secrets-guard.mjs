#!/usr/bin/env node
/**
 * PreToolUse guard for file reads and shell commands.
 *
 * Refuses any attempt to read environment files or key material, so secrets
 * never enter the model's context. `.env.example` files are allowed.
 */
import { readStdin, decide } from "./lib.mjs";

const input = await readStdin();
const ti = input?.tool_input ?? {};
const target = [ti.file_path, ti.path, ti.pattern, ti.command].filter(Boolean).join(" ");

const SECRET = /(^|[\s/\\"'])\.env(\.(?!example\b)[\w.-]+)?(?=$|[\s"'/\\;&|])|\.(pem|key|p12|pfx)\b|id_rsa\b/;

if (SECRET.test(target)) {
  decide("deny", "GUARDRAIL: reading .env files or key material is not allowed. Ask the developer for the value you need.");
}
