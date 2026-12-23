---
name: audit
description: "Full security audit of this project for an AI coding agent: which secrets, sensitive files and personal data the agent can read, what is committed to git, and what the agent may do without asking. Use when the user asks for a security audit, what the agent can see, or whether the repo is safe."
---

# Security audit

Give a ranked report: what an AI agent working in this project could read or leak, and what to fix first.

1. **Sensitive files.** List environment files, private keys, certificates, cloud sign-in files and service account files in the project. Skip installed dependencies and git's own folder. For each, say whether git ignores it and whether git tracks it.
2. **Secrets in tracked files.** Search the files git tracks for key-shaped strings: the well-known key prefixes of Stripe, GitHub, AWS and Slack, and the header line of a private key. Also look for passwords and keys assigned directly in configuration. Return file names only.
3. **History.** Follow the git-leaks skill for secrets committed in the past.
4. **Personal data.** List data exports, database dumps and logs that look like they hold emails, phone numbers or customer records. Count the matching lines; never show rows.
5. **Permissions.** Follow the permissions skill.
6. **Report**, highest risk first: secrets committed to git, sensitive files not ignored, secrets in tracked files, personal data the agent can read, risky permissions. For each give one concrete fix.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Only look and advise. Do not change files, configuration or git history; the user makes every change.
