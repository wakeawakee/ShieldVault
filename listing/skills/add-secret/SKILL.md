---
name: add-secret
description: "Add a new secret (API key, password, token) to the project's .env without the value appearing in the chat or the model's context. Use when the user wants to give Claude a key or set up a new credential."
---

# Add a secret safely

1. Ask only for the variable name (for example `STRIPE_SECRET_KEY`), never the value. If the user pastes a value anyway, tell them it is now in the conversation and recommend rotating it.
2. Make sure `.env` exists and is ignored by git (add it to `.gitignore` if needed, after asking).
3. Tell the user to open `.env` in their own editor and add the line `STRIPE_SECRET_KEY=` followed by the value, then save. Do not read the file afterwards.
4. Add the name with a placeholder to `.env.example` (`STRIPE_SECRET_KEY=YOUR_API_KEY`).
5. Write code that reads the variable from the environment, never a literal value.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the variable or key name, the file and line, the kind of secret and its length.
- Prefer commands that print names, counts or file paths only (for example `grep -l`, `grep -c`, or a pattern that matches up to the `=` sign). Do not open a credential file with Read.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the `rotate` skill).
- Change nothing without asking, except where a step below says so.
