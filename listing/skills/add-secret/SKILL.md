---
name: add-secret
description: "Add a new secret (API key, password, token) to the project without the value appearing in the chat or the model's context. Use when the user wants to give Claude a key or set up a new key."
---

# Add a secret safely

1. Ask only for the name of the key, never the value. If the user pastes a value anyway, tell them it is now in the conversation and recommend rotating it.
2. Make sure the project has an environment file and that git ignores it. Ask before changing anything.
3. Tell the user to open that file in their own editor, add a line with the key name, an equals sign and the value, and save it. Do not read the file afterwards.
4. Add the key name to the example environment file with a clearly fake placeholder value.
5. Write code that reads the value from the environment, never a literal value.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Change nothing without asking first.
