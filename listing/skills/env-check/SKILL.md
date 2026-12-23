---
name: env-check
description: "Check a project's environment files: key names, which look like live secrets, whether each file is ignored by git or committed, and which keys are missing from the shared example file. Use when the user asks about environment files, environment variables, or whether their keys are safe."
---

# Environment file check

1. Find the project's environment files, up to two folders deep. Skip installed dependencies.
2. For each file list the key names only: the part of each line before the equals sign. Use a search that returns only that part, so no value is shown.
3. Mark a key as a likely live secret when its name suggests a key, secret, token, password, private value or database address. To check whether a value is a live key or a test key, count the lines that start with the provider's live prefix and report the count.
4. Say whether git ignores each file and whether the file was ever committed on any branch.
5. Compare the key names with the project's example environment file: keys missing from the example, and example keys missing locally.
6. Recommend fixes: have git ignore the file, rotate anything that was committed, and add missing names to the example file with clearly fake placeholder values.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Only look and advise. Do not change files, configuration or git history; the user makes every change.
