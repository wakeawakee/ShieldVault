# ShieldVault Security Skills

Twelve security skills for AI coding agents. Ask Claude what it can see in your project, whether your environment files are safe, whether a key was ever committed, and what Claude Code is allowed to do without asking, and get a ranked report with concrete fixes.

Every skill reports **names, counts and file locations, never secret values**. Claude is told to search in ways that return key names or file names only, and never to open a file that holds secrets.

## Looking for the ShieldVault bar?

This plugin gives advice only. It has no bar and does not hide your keys. Both are in the full **ShieldVault** plugin, a separate install that you add yourself: https://github.com/wakeawakee/ShieldVault

You need only one of them. The full plugin has almost all of these skills too.

## Skills

| Skill | Answers |
|---|---|
| `audit` | What can the agent read and do here, and what should I fix first? |
| `exposure` | Which sensitive files can the agent open, and which are protected? |
| `env-check` | Key names in every environment file, live-looking secrets, ignored by git or committed, missing from the example file. |
| `git-leaks` | Secrets ever committed on any branch, even deleted ones, and which to rotate. |
| `permissions` | What Claude may do without asking, which folders and connected tools it can reach, and what is risky. |
| `guardrails` | What is missing to keep secrets away from the agent, and what you can change yourself. |
| `precommit` | Do my staged changes contain a secret? |
| `rotate` | Step-by-step rotation for a leaked key, without the new key entering the chat. |
| `redact` | A redacted copy of a log or dataset, safe to share. |
| `add-secret` | Give Claude a new key without it ever appearing in the chat. |
| `launch-check` | Does my web app have common security mistakes before it goes live, and what breaks first with many users? |
| `ai-safety` | Can the AI feature in my app be tricked, or leak data? |

Use them by name (`/shieldvault-skills:audit`) or just ask in plain words, for example:

- "Is my repo safe to make public?"
- "Did I ever commit an API key?"
- "What can Claude read in this project?"
- "Make a copy of this log I can share in a bug report."

## What this plugin contains and does

- Only Markdown instructions for Claude. No programs, servers or network access.
- The skills use Claude Code's normal tools to search files and git history, so your usual permission prompts apply.
- The skills only look and advise; you make every change yourself. The one exception is `redact`, which writes the redacted copy you ask for.

## Privacy

This plugin collects nothing. It has no servers, no network access and no telemetry, and its author receives no data.

- The skills read files in your project on your own computer through Claude Code's normal tools, to report key names, counts and file locations. They are told never to print secret values or personal data.
- Nothing is stored by the plugin. The only file it writes is the redacted copy you ask for, on your own computer.
- What Claude itself does with your conversation is covered by your Claude plan's own privacy terms.

## Limits

The skills use pattern searches, so they can miss secrets in unusual formats and can flag test values as real. Treat the report as a checklist to review, not a guarantee. They work on the project folder you open in Claude Code and its git history; they do not check remote services, CI settings or cloud accounts.

## Support

Report a problem or ask a question: https://github.com/wakeawakee/ShieldVault/issues

## License

MIT
