---
name: redact
description: "Make a redacted copy of a file, log or dataset with secrets and personal data replaced by placeholders, safe to paste into an issue, chat, support ticket or another AI tool. Use when the user wants to share a log or file safely."
---

# Redacted copy

1. Ask which file, and where the copy should go. By default put it in the same folder with the word redacted added to its name. Never change the original.
2. Write the copy with a find-and-replace that goes straight from the original file to the new file, so the original values are never shown. Replace each kind of value with a label in square brackets: [EMAIL], [PHONE], [CARD], [API KEY], [PASSWORD], [IP ADDRESS], [NAME].
3. Cover at least email addresses, provider keys, and any value assigned to a password, secret or token. Add phone numbers, card numbers, network addresses and names when the file holds them.
4. Report how many replacements of each kind were made, by counting the labels in the copy, not the values.
5. Tell the user to skim the copy before sharing it, since no pattern list catches everything.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- The only file to create is the redacted copy the user asked for. Change nothing else.
