---
name: audit
description: "Full security audit of this project for an AI agent: which secrets, credential files and personal data the agent can read, what is committed to git, which .env files are exposed, and what the agent is allowed to do without asking. Use when the user asks for a security audit, 'what can the agent see', 'is my repo safe', or runs /shieldvault:audit."
argument-hint: "[quick]"
---
# Security audit

Answer one question for the user: **what sensitive data and powers does the agent have in this project, and what should be fixed first?**

1. Call the `shield_scan` tool (ShieldVault MCP server) with `check: "project"`. If that tool is not available, run `node "${CLAUDE_PLUGIN_ROOT}/hooks/bin/scan.js" project` with Bash instead.
2. Call `shield_scan` with `check: "env"`.
3. Call `shield_scan` with `check: "settings"`.
4. Unless the user said `quick`, call `shield_scan` with `check: "git"`.
5. Unless the user said `quick`, call `shield_scan` with `check: "packages"` (installed packages that behave like key stealers) and `check: "code"` (common security mistakes in the app itself). Look at each named line before you report it.
6. Call `shield_status` to show what ShieldVault already kept out of the agent's context this session.

Then write the report:

```
🛡 ShieldVault audit · <project>   Verdict: <SAFE | 2 HIGH, 3 MEDIUM …>
Agent can read: <n> secrets · <n> personal values · <n> credential files
Already leaked: <n> in git (committed/history)      Agent powers: <summary of risky permissions>
```

Then a table of the HIGH and MEDIUM findings (what, where, why it matters), then **Fix in this order** as a numbered list. Close with one line on what ShieldVault does about the rest (secrets reach the model only as tokens; egress is denied).

## Rules for every ShieldVault skill

- Never print, guess or reconstruct a real secret or personal value. Refer to findings by file:line, type and #fingerprint.
- If a tool output contains `[TYPE_xxxx]` tokens, those are ShieldVault tokens: use them as-is.
- Lead with the verdict (OK / risks found), then a short table, then numbered fixes. Fixes the user must do themselves (rotating a key at a provider) are marked **You**.
