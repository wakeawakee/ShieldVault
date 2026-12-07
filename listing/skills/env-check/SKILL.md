---
name: env-check
description: "Audit .env files: key names, which look like live secrets, whether each file is gitignored or committed, and which keys are missing from .env.example. Use when the user asks about env files, environment variables, or whether their keys are safe."
---

# .env check

1. Find `.env` and `.env.*` files, two folders deep, skipping `node_modules`.
2. For each file list the key names only:
   ```bash
   grep -oE '^[A-Za-z_][A-Za-z0-9_]*=' .env | tr -d '='
   ```
3. Mark a key as a likely live secret when its name contains KEY, SECRET, TOKEN, PASSWORD, PRIVATE or DATABASE_URL. To check a value's shape without printing it, count matches, for example `grep -cE '^STRIPE_SECRET_KEY=sk_live_' .env`.
4. Say whether each file is ignored by git (`git check-ignore -q`) and whether it was ever committed (`git log --all --oneline -- .env`).
5. Compare key names with `.env.example` or `.env.sample`: keys missing from the example, and example keys missing locally.
6. Recommend fixes: add files to `.gitignore`, rotate anything committed, add missing example keys with placeholder values such as `YOUR_API_KEY`.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the variable or key name, the file and line, the kind of secret and its length.
- Prefer commands that print names, counts or file paths only (for example `grep -l`, `grep -c`, or a pattern that matches up to the `=` sign). Do not open a credential file with Read.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the `rotate` skill).
- Change nothing without asking, except where a step below says so.
