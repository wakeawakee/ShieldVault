# ShieldVault Security Skills

Ten security skills for AI coding agents. Ask Claude what it can see in your project, whether your `.env` files are safe, whether a key was ever committed, and what Claude Code is allowed to do without asking, and get a ranked report with concrete fixes.

Every skill reports **names, counts and file locations, never secret values**. Claude is told to use commands that print key names or file paths only, and never to open a credential file.

## Skills

| Skill | Answers |
|---|---|
| `audit` | What can the agent read and do here, and what should I fix first? |
| `exposure` | Which sensitive files can the agent open, and which are protected? |
| `env-check` | Key names in every `.env`, live-looking secrets, gitignored or committed, missing from `.env.example`. |
| `git-leaks` | Secrets ever committed on any branch, even deleted ones, and which to rotate. |
| `permissions` | Allow rules, bypass mode, extra folders, hooks, plugins, MCP servers, credentials written inline. |
| `guardrails` | Deny rules for credential files, `.gitignore` entries, an example env file, a pre-commit check. |
| `precommit` | Check staged changes now, or set up a check that blocks commits adding a secret. |
| `rotate` | Step-by-step rotation for a leaked key, without the new key entering the chat. |
| `redact` | A redacted copy of a log or dataset, safe to share. |
| `add-secret` | Give Claude a new key without it ever appearing in the chat. |

Use them by name (`/shieldvault-skills:audit`) or just ask in plain words, for example:

- "Is my repo safe to make public?"
- "Did I ever commit an API key?"
- "What can Claude read in this project?"
- "Make a copy of this log I can share in a bug report."

## What this plugin contains and does

- Only Markdown instructions for Claude. No scripts, hooks, servers or network access.
- The skills use Claude Code's normal tools (Read, Grep, Glob, Bash with read-only `git` and `grep` commands), so every command goes through your usual permission prompts.
- Nothing is written to your project unless you approve it (deny rules, `.gitignore` entries, an example env file, a pre-commit hook).

## Privacy

This plugin collects nothing. It has no servers, no network access and no telemetry, and its author receives no data.

- The skills read files in your project on your own computer through Claude Code's normal tools, to report key names, counts and file locations. They are told never to print secret values or personal data.
- Nothing is stored by the plugin. Files it writes (a redacted copy, deny rules, `.gitignore` entries, a pre-commit hook) are written only to your project, and only after you approve them.
- What Claude itself does with your conversation is covered by your Claude plan's own privacy terms.

## Limits

The skills use pattern searches, so they can miss secrets in unusual formats and can flag test values as real. Treat the report as a checklist to review, not a guarantee. They work on the project folder you open in Claude Code and its git history; they do not check remote services, CI settings or cloud accounts.

## Support

Report a problem or ask a question: https://github.com/wakeawakee/ShieldVault/issues

## License

MIT
