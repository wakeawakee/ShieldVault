---
name: permissions
description: "Review what Claude may do in this project without asking: which actions are approved in advance, which folders and connected tools it can reach, and what is risky. Use when the user asks what Claude can do on its own or whether its access is too wide."
---

# Permissions review

This review is read-only. Describe each risk and the fix; the user makes the change.

1. List the actions Claude may take in this project without asking first. Mark these as high risk:
   - approval switched off for everything;
   - any action that can run whatever it likes;
   - open access to the internet.
2. List the folders outside this project that Claude can reach, and say whether the work needs them.
3. List the plugins and connected tools in use, by name, and what each one can reach: files, the internet, or an account. Suggest disconnecting any the user does not need.
4. If a connected tool has a secret stored next to it in plain text, report the name of the tool and the kind of secret only. Recommend moving the secret to an environment file that git ignores, and rotating it if the file was ever committed.
5. Say whether Claude is prevented from reading environment files and private keys. If not, recommend it.
6. **Report**, highest risk first, with one concrete fix for each.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Only look and advise. Do not change files, configuration or git history; the user makes every change.
