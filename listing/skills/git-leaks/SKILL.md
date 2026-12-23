---
name: git-leaks
description: "Scan git history on every branch for secrets that were ever committed, including ones later deleted, and say which must be rotated. Use when the user asks whether they ever committed a key, before making a repo public, or to scan history for secrets."
---

# Git history leaks

1. Search the history of every branch for changes that add or remove a key-shaped string: the well-known key prefixes of Stripe, GitHub, AWS and Slack, and the header line of a private key. List only the commit, its date and the file names, never the changed lines.
2. List environment files and private key files that were ever committed on any branch, even if they were deleted later.
3. For each finding say: the file, the first commit that added it, whether it is still in the current version, and the kind of secret. Do not show the matched text.
4. Treat anything that was ever pushed as leaked and recommend rotating it (the rotate skill). Removing it from history does not undo the leak; discuss cleaning the history only after rotation.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Only look and advise. Do not change files, configuration or git history; the user makes every change.
