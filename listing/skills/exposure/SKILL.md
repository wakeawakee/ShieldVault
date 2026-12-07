---
name: exposure
description: "Show which sensitive files and values an AI agent could read in this project and which are already protected by deny rules or gitignore. Use when the user asks what the agent can see, whether Claude knows their keys, or what is exposed."
---

# Exposure check

1. List sensitive files the agent could open: env files, private keys, cloud credentials, database dumps, customer data exports, logs.
2. For each, say whether a Claude Code deny rule covers it (check `permissions.deny` in the settings files) and whether git ignores it.
3. Look back over this conversation: list any tool output that showed a credential or personal data, by file and kind only. If any did, recommend rotation for secrets.
4. Summarise as three lists: protected, readable but ignored by git, readable and tracked by git. Offer the `guardrails` skill to close the gaps.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the variable or key name, the file and line, the kind of secret and its length.
- Prefer commands that print names, counts or file paths only (for example `grep -l`, `grep -c`, or a pattern that matches up to the `=` sign). Do not open a credential file with Read.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the `rotate` skill).
- Change nothing without asking, except where a step below says so.
