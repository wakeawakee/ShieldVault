---
name: redact
description: "Make a redacted copy of a file, log or dataset with secrets and personal data replaced by placeholders, safe to paste into an issue, chat, support ticket or another AI tool. Use when the user wants to share a log or file safely."
---

# Redacted copy

1. Ask which file, and where the copy should go (default: the same folder, with `.redacted` before the extension).
2. Write the copy with a stream editor so the original values are never printed, replacing each kind of value with a labelled placeholder, for example:
   ```bash
   sed -E -e 's/[A-Za-z0-9._%+-]+[@][A-Za-z0-9.-]+[.][A-Za-z]{2,}/[EMAIL]/g' -e 's/(sk_live_|sk_test_|ghp_|github_pat_|xoxb-)[A-Za-z0-9_]+/[API_KEY]/g' -e 's/(password|secret|token)=[^ &]+/\1=[SECRET]/g' app.log > app.redacted.log
   ```
   Extend the patterns for phone numbers, card numbers, IP addresses or names when the file holds them.
3. Report how many replacements of each kind were made (`grep -c` on the placeholders), not the values.
4. Tell the user to skim the copy before sharing it, since no pattern list catches everything.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the variable or key name, the file and line, the kind of secret and its length.
- Prefer commands that print names, counts or file paths only (for example `grep -l`, `grep -c`, or a pattern that matches up to the `=` sign). Do not open a credential file with Read.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the `rotate` skill).
- Change nothing without asking, except where a step below says so.
