---
name: permissions
description: "Audit what Claude Code is allowed to do here without asking: permission allow rules, bypass mode, extra directories, hooks, plugins, MCP servers and inline credentials in settings or .mcp.json. Use when the user asks 'what can the agent do', 'are my permissions safe', 'check my MCP servers', or runs /shieldvault:permissions."
---
# Agent permissions audit

1. Call the `shield_scan` tool (ShieldVault MCP server) with `check: "settings"`. If that tool is not available, run `node "${CLAUDE_PLUGIN_ROOT}/hooks/bin/scan.js" settings` with Bash instead.
2. Report in three parts: **Runs without asking** (allow rules, bypass mode), **Can reach** (extra directories, MCP servers, remote URLs), **Credentials in config** (env blocks, inline MCP secrets).
3. For each risky rule, say what an injected instruction could do with it (for example `Bash(curl:*)` lets a hijacked agent post files to any server; ShieldVault still blocks protected values in it, but not other data).
4. Offer concrete edits (narrow `Bash(curl:*)` to the hosts needed, move inline tokens to env vars). Change settings files only after the user says yes.

## Rules for every ShieldVault skill

- Never print, guess or reconstruct a real secret or personal value. Refer to findings by file:line, type and #fingerprint.
- If a tool output contains `[TYPE_xxxx]` tokens, those are ShieldVault tokens: use them as-is.
- Lead with the verdict (OK / risks found), then a short table, then numbered fixes. Fixes the user must do themselves (rotating a key at a provider) are marked **You**.
