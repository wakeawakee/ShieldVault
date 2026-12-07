---
name: rotate
description: "Step-by-step playbook to rotate a leaked or exposed secret (API key, token, password, private key) at its provider and replace it everywhere, without the new value entering the chat. Use when a key was committed, pasted or exposed."
---

# Rotate a leaked secret

1. Identify the provider from the key's name or prefix (Stripe, GitHub, AWS, OpenAI, Anthropic, Slack, Google, a database, an SSH key). Do not ask the user to paste the key.
2. Give the provider's exact steps to create a new key and revoke the old one, naming the page in its dashboard. Revoke after the new key is in place, unless the leak is public: then revoke first.
3. Find every place that uses it, by name: env files, CI secrets, deployment settings, other services. List them as a checklist.
4. The user puts the new value in place themselves (their editor, the CI or hosting dashboard). Do not type or read the value.
5. Check the provider's logs for use of the old key since the leak, and say what to look for.
6. If it was committed, run the `git-leaks` checks and the `precommit` setup so it does not happen again.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the variable or key name, the file and line, the kind of secret and its length.
- Prefer commands that print names, counts or file paths only (for example `grep -l`, `grep -c`, or a pattern that matches up to the `=` sign). Do not open a credential file with Read.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the `rotate` skill).
- Change nothing without asking, except where a step below says so.
