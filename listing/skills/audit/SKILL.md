---
name: audit
description: "Full security audit of this project for an AI coding agent: which secrets, credential files and personal data the agent can read, what is committed to git, which .env files are exposed, and what the agent may do without asking. Use when the user asks for a security audit, what the agent can see, or whether the repo is safe."
---

# Security audit

Give a ranked report: what an AI agent working in this project could read or leak, and what to fix first.

1. **Credential files.** List env files, private keys, certificate bundles, cloud credential files and service-account JSON files in the project (skip `node_modules` and `.git`). For each, say whether git ignores it (`git check-ignore`) and whether it is tracked (`git ls-files`).
2. **Secrets in tracked files.** Search tracked files for key-shaped strings with a files-only search, so values are not printed:
   ```bash
   git grep -lE '(sk_live_|ghp_|github_pat_|AKIA|xoxb-|BEGIN [A-Z ]*PRIVATE KEY)'
   ```
   Also look for assignments such as `password=` or `api_key:` in config files, again listing files only.
3. **History.** Run the `git-leaks` checks for secrets committed in the past.
4. **Personal data.** List data files (CSV, JSON exports, SQL dumps, logs) that look like they hold emails, phone numbers or customer records. Count matching lines with `grep -c`; never print rows.
5. **Agent permissions.** Run the `permissions` checks.
6. **Report**, highest risk first: secrets committed to git, credential files not ignored, secrets in tracked files, personal data the agent can read, risky permissions. For each give one concrete fix.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the variable or key name, the file and line, the kind of secret and its length.
- Prefer commands that print names, counts or file paths only (for example `grep -l`, `grep -c`, or a pattern that matches up to the `=` sign). Do not open a credential file with Read.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the `rotate` skill).
- Change nothing without asking, except where a step below says so.
