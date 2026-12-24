<p align="center">
  <img src="assets/banner.svg" alt="ShieldVault: your secrets never reach the model" width="900">
</p>

<h3 align="center">Your AI writes the code. It never sees your keys.</h3>

ShieldVault is a free plugin for Claude Code. It swaps passwords, API keys and customer details for stand-ins before Claude reads them, and puts the real values back only where they belong. Everything runs on your computer.

<p align="center"><img src="assets/band-demo.svg" alt="ShieldVault at work in Claude Code" width="860"></p>

## Install

You need Node.js 20 or newer. Run this in a terminal:

```bash
claude plugin marketplace add wakeawakee/ShieldVault && claude plugin install shieldvault@shieldvault
```

Then start a new session. The ShieldVault shield appears above the chat box, which means protection is on. If the bar is red, protection is paused or Node.js is missing.

- **Update:** `claude plugin marketplace update shieldvault`
- **Remove:** `claude plugin uninstall shieldvault@shieldvault`

## What it does

- **Hides** secrets in files, command output, errors and your own messages.
- **Restores** the real value when Claude writes a stand-in into an approved project file.
- **Lends** a key to its own provider, so a Stripe key works with Stripe and nowhere else.
- **Stops** a protected value headed anywhere else, and says why.

## Commands

| Command | What you get |
|---|---|
| `/security audit` | What Claude can read and do here, and what to fix first |
| `/security exposure` | What reached the model in this session |
| `/security env-check` | A check of your `.env` files |
| `/security git-leaks` | Secrets that were ever committed |
| `/security permissions` | What Claude may do without asking |
| `/security guardrails` | Your own rules for this project |
| `/security precommit` | A check that stops commits containing secrets |
| `/security rotate` | Help replacing a leaked key |
| `/security redact <file>` | A copy that is safe to share |
| `/security add-secret <NAME>` | A way to hand over a key without typing it in chat |
| `/security launch-check` | A security review before your app goes live |
| `/security shieldnet` | ShieldNet, a safety net with a private traffic panel for your app |

`/shieldvault` controls protection: `status`, `stats`, `report`, `pause`, `resume`, `policy`, `allow <word>` and `paste <file>`.

## If something goes wrong

- **An ordinary word is being hidden:** run `/shieldvault allow <word>`. Never use it for a real secret.
- **A harmless action was refused:** read the reason under the action. You can run the command yourself, or use `/shieldvault pause` for this session. While paused, nothing is protected.
- **A real secret reached Claude:** treat it as leaked and run `/security rotate`.

## Privacy and data handling

- **Runs locally.** ShieldVault has no account and no telemetry, and makes no network requests of its own.
- **Reads** your project's `.env` files, secret-named environment variables, your prompts, and the input and output of Claude's tools, in order to protect them.
- **Changes** what Claude sees (secrets become stand-ins), files Claude writes in your project (stand-ins become real values), and a `curl` to a key's own provider (the real key is added for that one call).
- **Stores** an encrypted vault for each session in Claude Code's plugin data folder and deletes it when the session ends. Its log holds counts and types, never a real value.
- **Runs** small Node.js programs that come with the plugin: when a session starts and ends, when you send a prompt, and around Claude's tool calls. It also starts one local helper for the commands above. Nothing extra is downloaded, and it never approves an action for you.

## Limits

No tool makes software unhackable. A secret in a shape ShieldVault does not recognise can get through, so can one that a program deliberately scrambles in a new way, and it does not replace updates, code review or good passwords.

[Website](https://shieldvault-dev.pages.dev/) · [Report a security problem](SECURITY.md) · [Ask a question](https://github.com/wakeawakee/ShieldVault/issues)

ShieldVault is an independent project, not affiliated with Anthropic. MIT licensed.
