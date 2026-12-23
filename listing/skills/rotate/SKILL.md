---
name: rotate
description: "Step-by-step playbook to rotate a leaked or exposed secret (API key, token, password, private key) at its provider and replace it everywhere, without the new value entering the chat. Use when a key was committed, pasted or exposed."
---

# Rotate a leaked secret

1. Identify the provider from the key's name (Stripe, GitHub, AWS, OpenAI, Anthropic, Slack, Google, a database, a server login key). Do not ask the user to paste the key.
2. Give the provider's steps to create a new key and revoke the old one, naming the page in its dashboard. Revoke after the new key is in place, unless the leak is public: then revoke first.
3. Find every place that uses it, by name: environment files, build systems, deployment configuration, other services. List them as a checklist.
4. The user puts the new value in place themselves, in their editor or the hosting dashboard. Do not type or read the value.
5. Ask the user to check the provider's logs for use of the old key since the leak, and say what to look for.
6. If it was committed, suggest the git-leaks skill to look for other leaks, and the precommit skill before the next commit.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Only look and advise. Do not change files, configuration or git history; the user makes every change.
