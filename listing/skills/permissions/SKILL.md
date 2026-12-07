---
name: permissions
description: "Audit what Claude Code may do here without asking: permission allow rules, bypass mode, extra directories, hooks, plugins, MCP servers and credentials written inline in settings or .mcp.json. Use when the user asks what the agent can do or whether permissions and MCP servers are safe."
---

# Permissions audit

1. Read the Claude Code settings in the project (`.claude/settings.json`, `.claude/settings.local.json`) and the user's own settings in their home folder. Report:
   - `defaultMode`, flagging `bypassPermissions` as high risk;
   - allow rules that let commands reach the network or run anything (for example `Bash(curl:*)`, `Bash(*)`, `WebFetch`), and why each is risky;
   - `additionalDirectories` outside the project;
   - hooks and enabled plugins, by name.
2. Read `.mcp.json` and the `mcpServers` in settings: list each server and what it can reach. If a server's `env` or `args` hold what looks like a credential, report the server and variable name only, and recommend moving the value to an environment variable.
3. Suggest deny rules for credential files, for example `Read(./.env)` and `Read(./.env.*)`, and offer to add them to `.claude/settings.json` (ask first).

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the variable or key name, the file and line, the kind of secret and its length.
- Prefer commands that print names, counts or file paths only (for example `grep -l`, `grep -c`, or a pattern that matches up to the `=` sign). Do not open a credential file with Read.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the `rotate` skill).
- Change nothing without asking, except where a step below says so.
