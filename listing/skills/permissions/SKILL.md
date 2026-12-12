---
name: permissions
description: "Review what Claude Code may do here without asking: allow rules, modes that skip approval, extra folders, automations, plugins, connected MCP servers and secrets written directly in configuration. Use when the user asks what Claude can do or whether permissions and MCP servers are safe."
---

# Permissions review

1. Review the Claude Code configuration for this project and, if the user agrees, their personal configuration. Report:
   - the default permission mode, marking any mode that skips approval as high risk;
   - allow rules that permit network access or any command at all, and why each is risky;
   - folders outside the project that Claude may use;
   - automations that run by themselves and enabled plugins, by name.
2. List each connected MCP server and what it can reach. Return server names and key names only. If a server has a secret written directly in its configuration, report the server and the key name, and recommend moving the value out of the file.
3. Suggest deny rules that stop Claude from reading environment files and private keys. Show the exact change and add it only after the user agrees.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Change nothing without asking first.
