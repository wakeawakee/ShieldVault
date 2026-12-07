---
name: guardrails
description: "Set up or review guardrails for an AI coding agent in this project: deny rules for credential files, gitignore entries, a pre-commit secret check and safe handling of keys. Use when the user asks to add guardrails, lock down secrets or control what the agent can access."
---

# Guardrails

1. Run the `exposure` checks to see what is open.
2. Propose, then apply only what the user approves:
   - deny rules in `.claude/settings.json` for env files, private keys and credential folders;
   - `.gitignore` entries for env files, keys and local data exports;
   - an `.env.example` with placeholder values such as `YOUR_API_KEY`;
   - a pre-commit secret check (the `precommit` skill).
3. Explain the habit that matters most: secrets live in env files the agent does not read, and code reads them from the environment.
4. Explain that these guardrails reduce exposure but do not stop a value that is already in a file the agent reads; the reliable fix is to keep secrets out of files the agent is allowed to open.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the variable or key name, the file and line, the kind of secret and its length.
- Prefer commands that print names, counts or file paths only (for example `grep -l`, `grep -c`, or a pattern that matches up to the `=` sign). Do not open a credential file with Read.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the `rotate` skill).
- Change nothing without asking, except where a step below says so.
