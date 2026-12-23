---
name: exposure
description: "Show which sensitive files and values an AI agent could read in this project and which are already protected by deny rules or ignored by git. Use when the user asks what the agent can see, whether Claude knows their keys, or what is exposed."
---

# Exposure check

1. List the sensitive files the agent could open: environment files, private keys, cloud sign-in files, database dumps, customer data exports and logs.
2. For each, say whether a Claude Code deny rule covers it and whether git ignores it.
3. Look back over this conversation: list any tool output that showed a secret or personal data, by file and kind only. If a secret was shown, recommend rotating it.
4. Summarise as three lists: protected, readable but ignored by git, readable and tracked by git. Offer the guardrails skill to close the gaps.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Only look and advise. Do not change files, configuration or git history; the user makes every change.
