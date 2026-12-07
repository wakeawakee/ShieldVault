---
name: precommit
description: "Set up a git pre-commit check that blocks any commit, the user's or the agent's, that adds a secret, or check the staged changes now. Use when the user wants to stop committing secrets or add a pre-commit secret scan."
---

# Pre-commit secret check

1. **Check now:** list staged files that hold key-shaped strings, without printing them:
   ```bash
   git diff --cached --name-only -G '(sk_live_|ghp_|github_pat_|AKIA|xoxb-|BEGIN [A-Z ]*PRIVATE KEY)'
   ```
2. **Set up a permanent check:** recommend an established scanner the team can trust, such as gitleaks or the pre-commit framework's secret hooks, and point to its official installation guide rather than running installers. If the project already uses one of them, show how to add a secret-scanning hook to its existing configuration.
3. If the user prefers no new tool, offer to write a small `.git/hooks/pre-commit` that runs the check from step 1 and stops the commit when it lists any file. Show the file before writing it, and write it only after the user agrees.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the variable or key name, the file and line, the kind of secret and its length.
- Prefer commands that print names, counts or file paths only (for example `grep -l`, `grep -c`, or a pattern that matches up to the `=` sign). Do not open a credential file with Read.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the `rotate` skill).
- Change nothing without asking, except where a step below says so.
