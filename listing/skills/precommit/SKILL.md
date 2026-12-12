---
name: precommit
description: "Check staged changes for secrets now, or set up a check that stops a commit when it adds a secret. Use when the user wants to stop committing secrets or scan changes before a commit."
---

# Secret check before a commit

1. **Check now.** Search the staged changes for key-shaped strings: the well-known key prefixes of Stripe, GitHub, AWS and Slack, and the header line of a private key. List only the names of the files that match.
2. If any file matches, name the kind of secret, advise unstaging that file, and suggest moving the value to an environment file that git ignores.
3. **Set up a permanent check.** If the project already uses a secret scanner, show how to turn it on for every commit. If not, recommend that the team pick an established scanner and follow its official guide. Do not install anything.
4. If the user prefers no new tool, offer to write a small local check that repeats step 1 and stops the commit when any file matches. Show it in full first, and write it only after the user agrees.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Change nothing without asking first.
