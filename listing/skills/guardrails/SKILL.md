---
name: guardrails
description: "Review how well this project keeps secrets away from an AI coding agent and recommend improvements the user can make. Use when the user asks about guardrails, how to lock down secrets or how to limit what the agent can read."
---

# Guardrails

This is advice only. Describe each improvement and why it matters; the user makes the change.

1. Follow the exposure skill to see what is open.
2. Recommend what is missing from this list:
   - Claude is prevented from reading environment files, private keys and cloud sign-in folders;
   - git ignores environment files, keys and local data exports;
   - an example environment file lists the key names with clearly fake placeholder values;
   - staged changes are checked for secrets before a commit (the precommit skill).
3. Explain the habit that matters most: secrets live in environment files the agent does not read, and code reads them from the environment.
4. Explain the limit: these guardrails reduce exposure, but they do not hide a value that sits in a file the agent is allowed to open.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Only look and advise. Do not change files, configuration or git history; the user makes every change.
