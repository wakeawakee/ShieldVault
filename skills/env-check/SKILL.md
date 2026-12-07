---
name: env-check
description: "Audit .env files: key names, whether each value looks like a live secret, whether the file is gitignored or committed, and which keys are missing from .env.example. Use when the user asks about env files, environment variables, 'are my keys safe', or runs /shieldvault:env-check."
---
# .env check

1. Call the `shield_scan` tool (ShieldVault MCP server) with `check: "env"`. If that tool is not available, run `node "${CLAUDE_PLUGIN_ROOT}/hooks/bin/scan.js" env` with Bash instead.
2. Report each env file as: file · git status · key count, then the keys that matter (live-looking secrets, keys missing from the example).
3. Fixes, only for what was found:
   - Not gitignored → offer to add the pattern to `.gitignore` (edit it if the user agrees).
   - Committed → **You** rotate every live-looking secret in it (see /shieldvault:rotate), then remove the file from git with `git rm --cached <file>`.
   - No `.env.example` → offer to create one with the same key names and placeholder values (never copy values).

## Rules for every ShieldVault skill

- Never print, guess or reconstruct a real secret or personal value. Refer to findings by file:line, type and #fingerprint.
- If a tool output contains `[TYPE_xxxx]` tokens, those are ShieldVault tokens: use them as-is.
- Lead with the verdict (OK / risks found), then a short table, then numbered fixes. Fixes the user must do themselves (rotating a key at a provider) are marked **You**.
