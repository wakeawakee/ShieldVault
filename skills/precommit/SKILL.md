---
name: precommit
description: "Install a git pre-commit hook that blocks any commit (the user's or the agent's) that adds a secret, or check staged changes now. Use when the user asks to 'stop committing secrets', 'add a pre-commit secret check', or runs /shieldvault:precommit."
argument-hint: "[install|check]"
---
# Pre-commit secret guard

**check**: call `shield_scan` with `check: "staged"` and report.

**install** (default): call the `shield_guard` tool with `action: "install-precommit"`. If the tool is not available, run `node "${CLAUDE_PLUGIN_ROOT}/hooks/bin/scan.js" precommit-install` from the project root. Then tell the user:
- every `git commit` now fails if staged changes add a secret, and prints file, type and fingerprint (never the value);
- only the user may skip it, once, with `git commit --no-verify` in their own terminal; never add that option yourself;
- after updating the ShieldVault plugin, run this skill again (the hook points at the installed version).

## Rules for every ShieldVault skill

- Never print, guess or reconstruct a real secret or personal value. Refer to findings by file:line, type and #fingerprint.
- If a tool output contains `[TYPE_xxxx]` tokens, those are ShieldVault tokens: use them as-is.
- Lead with the verdict (OK / risks found), then a short table, then numbered fixes. Fixes the user must do themselves (rotating a key at a provider) are marked **You**.
