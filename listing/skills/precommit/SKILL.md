---
name: precommit
description: "Check staged changes for secrets before a commit and say what to fix. Use when the user is about to commit, wants to stop committing secrets, or asks to scan their changes."
---

# Secret check before a commit

This check is read-only. It reports; the user decides what to do.

1. Search the staged changes for key-shaped strings: the well-known key prefixes of Stripe, GitHub, AWS and Slack, and the header line of a private key. List only the names of the files that match.
2. If any file matches, name the kind of secret, advise unstaging that file, and suggest moving the value to an environment file that git ignores.
3. If the secret is already in an earlier commit, recommend the git-leaks and rotate skills.
4. If nothing matches, say so, and say that a pattern search can miss secrets in unusual formats.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Only look and advise. Do not change files, configuration or git history; the user makes every change.
