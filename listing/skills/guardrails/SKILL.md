---
name: guardrails
description: "Set up or review guardrails for an AI coding agent in this project: deny rules for sensitive files, git ignore rules, a secret check before each commit and safe handling of keys. Use when the user asks to add guardrails, lock down secrets or control what the agent can access."
---

# Guardrails

1. Follow the exposure skill to see what is open.
2. Propose these, show each change, and apply only what the user approves:
   - deny rules that stop Claude from reading environment files, private keys and cloud sign-in folders;
   - git ignore rules for environment files, keys and local data exports;
   - an example environment file that lists the key names with clearly fake placeholder values;
   - a secret check before each commit (the precommit skill).
3. Explain the habit that matters most: secrets live in environment files the agent does not read, and code reads them from the environment.
4. Explain the limit: these guardrails reduce exposure, but they do not hide a value that sits in a file the agent is allowed to open.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Change nothing without asking first.
