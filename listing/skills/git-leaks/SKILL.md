---
name: git-leaks
description: "Scan git history on every branch for secrets that were ever committed, including ones later deleted, and say which must be rotated. Use when the user asks whether they ever committed a key, before making a repo public, or to scan history for secrets."
---

# Git history leaks

1. List the commits on every branch whose changes add or remove a key-shaped string, with file names only:
   ```bash
   git log --all --no-color -G '(sk_live_|ghp_|github_pat_|AKIA|xoxb-|BEGIN [A-Z ]*PRIVATE KEY)' --format='commit %h %ad' --date=short --name-only
   ```
2. List credential files that were ever committed:
   ```bash
   git log --all --oneline --name-only -- '.env' '.env.*' '*.pem' 'id_rsa'
   ```
3. For each finding say: the file, the first commit that added it, whether it is still in the current tree, and the kind of secret. Do not show the matched text.
4. Anything ever pushed must be treated as leaked: recommend rotating it (the `rotate` skill). Removing it from history does not undo the leak; mention history-rewriting tools only after rotation.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the variable or key name, the file and line, the kind of secret and its length.
- Prefer commands that print names, counts or file paths only (for example `grep -l`, `grep -c`, or a pattern that matches up to the `=` sign). Do not open a credential file with Read.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the `rotate` skill).
- Change nothing without asking, except where a step below says so.
