<p align="center">
  <img src="assets/banner.svg" alt="ShieldVault: your secrets never reach the model" width="900">
</p>

<h3 align="center">Your AI writes the code. It never sees your keys.</h3>

ShieldVault is a free plugin for Claude Code. It swaps passwords, API keys and customer details for stand-ins before Claude reads them, and puts the real values back only where they belong. Everything runs on your computer.

<p align="center">
  <a href="CHANGELOG.md"><img src="https://img.shields.io/github/v/tag/wakeawakee/ShieldVault?label=version&color=2f6feb" alt="Latest version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2f6feb" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/for-Claude%20Code-2f6feb" alt="For Claude Code">
  <img src="https://img.shields.io/badge/Node.js-20%2B-2f6feb" alt="Node.js 20 or newer">
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/contributions-welcome-2f6feb" alt="Contributions welcome"></a>
</p>

<p align="center">
  <a href="https://shieldvault-dev.pages.dev/"><b>See how it works</b></a> ·
  <a href="#install">Install</a> ·
  <a href="#commands">Commands</a> ·
  <a href="https://shieldvault-dev.pages.dev/docs/">Docs</a> ·
  <a href="#how-it-is-built-and-tested">Testing</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="#contributing">Contributing</a>
</p>

<p align="center"><img src="assets/band-demo.svg" alt="ShieldVault at work in Claude Code" width="860"></p>

## Install

You need Node.js 20 or newer on your computer.

**In Claude, for all your devices:**

1. Open **Plugins** in the Claude app or on [claude.ai](https://claude.ai/customize/plugins). If you do not see it, open **Customize**, then **Plugins**.
2. Choose **Add**, then **Add marketplace**, and type `wakeawakee/ShieldVault`.
3. Choose **ShieldVault**, then **Add**.
4. Open the menu beside the marketplace and turn on **Sync automatically**, so new versions arrive by themselves.

**Or in a terminal, for this computer only:**

```bash
claude plugin marketplace add wakeawakee/ShieldVault && claude plugin install shieldvault@shieldvault
```

Then press **Keep updated** in the ShieldVault bar once. It turns on Claude's own auto-update for ShieldVault, and new versions arrive by themselves.

Start a new session. The ShieldVault shield appears above the chat box, which means protection is on. If the bar is red, protection is paused or Node.js is missing.

**You do not see the bar?**

1. Close Claude completely (on a Mac with Cmd + Q) and open a new session. A session that was already open keeps the old version.
   If the bar is there but looks old, update it as below. If a device has both kinds of install, the terminal one wins, so update that one.
2. Check that you have the full plugin, named **ShieldVault** (in a terminal: `shieldvault@shieldvault` or `shieldvault@synced`). **ShieldVault Security Skills** from Claude's plugin directory has no bar and does not hide your keys. To get both, install the full plugin as above.
3. Update Claude itself. ShieldVault is tested with Claude Code 2.1.331 and newer.
4. Use a session on your own computer. Claude does not load plugins you installed there in cloud sessions or in WSL sessions of the desktop app.

### Update from the chat

Paste this into Claude Code and approve the command if it asks:

```text
Update my ShieldVault plugin to the latest version. Run: claude plugin marketplace update shieldvault && claude plugin update shieldvault@shieldvault
```

Then start a new session, because the new version loads only there. You can also run the command yourself in a terminal.

To remove ShieldVault, run `claude plugin uninstall shieldvault@shieldvault`.

## What it does

- **Hides** secrets in files, command output, errors and your own messages.
- **Restores** the real value when Claude writes a stand-in into an approved project file.
- **Lends** a key to its own provider, so a Stripe key works with Stripe and nowhere else.
- **Asks** you before a protected value goes to an outside address, and says what and where.
- **Points out** common security mistakes as Claude writes them, so they are fixed before your app goes live.

## The same work, with far less risk

| What happens | Without | With ShieldVault |
|---|---|---|
| Claude opens your settings file | It reads every password in it | It reads stand-ins |
| An error message prints a key | The key lands in the chat | The key is swapped out first |
| A web page tricks Claude into sending your keys | The keys can leave | It waits, and you decide |
| Claude is about to commit a key | It goes into your history | You are asked before it is saved |
| Claude leaves a database open to everyone | You find out when someone else does | Claude is told right away and can fix it |

## Commands

Protection runs by itself. When you want more, type one of these in Claude Code.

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
| `/security shieldnet` | ShieldNet, monitoring for your app: visitors, errors, speed, server health, alerts, attack guard and a private panel |

`/shieldvault` controls protection: `status`, `proof`, `stats`, `report`, `pause`, `resume`, `policy`, `allow <word>` and `paste <file>`.

### See the proof yourself

Type `/shieldvault proof` at any time. It compares every key and password ShieldVault holds with Claude Code's own record of your chat, and shows how often Claude received the stand-in and how often the real value:

```
✓ Claude received none of your 2 real values in this chat.

Stand-in         Claude got it in    Claude got the real value in
[API_KEY_zy2c]   4 messages          never
[SECRET_z7po]    3 messages          never
```

Or ask Claude to write out the exact key you gave it. It can only answer with the stand-in, while your app keeps working with the real key.

### Pause and resume

| Type this | What it does |
|---|---|
| `/shieldvault pause` | Turns protection off for this session. Claude sees real values, nothing is checked, and stand-ins are not swapped back in files. The bar above your chat turns red so you don't forget. |
| `/shieldvault resume` | Turns protection back on. You can also press **Resume** in the red bar. |

You should rarely need this. Pause only for something you know is safe, and resume right after. Only you can type these commands, and other sessions stay protected. A new session always starts protected. Resuming can't take back what Claude saw during the pause, so don't open files with keys while paused.

## Mistakes AI agents make

An app can work well and still be open to strangers. ShieldVault looks for mistakes that often slip into AI-written code, on your machine and with no AI call:

| It looks for | OWASP Top 10 (2025) |
|---|---|
| Supabase tables without access rules, Firebase rules open to everyone | Broken access control (A01) |
| Private keys in browser code, any website allowed to act for your visitors | Security misconfiguration (A02) |
| Database queries and system commands built from what a visitor typed | Injection (A05) |
| Sign-in tokens anyone could forge, passwords written in as a fallback | Authentication failures (A07) |
| Payment messages accepted without checking who sent them | Integrity failures (A08) |
| Answers from an AI model that run as code | Improper output handling (LLM05, from the list for AI apps) |
| Installed packages that behave like key stealers | Supply chain (A03) |

The clear cases are pointed out to Claude as it writes. For the full list, run `/security launch-check` before you go live and `/security audit` for your setup and packages.

This does not replace a security review. Patterns cannot tell whether a visitor may open someone else's record, so `/security launch-check` also asks Claude to read your code for that.

## If something goes wrong

- **An ordinary word is being hidden:** run `/shieldvault allow <word>`. Never use it for a real secret.
- **ShieldVault asked about something harmless:** choose Allow. You won't be asked about the same thing again in this session.
- **More help:** see [Troubleshooting](https://shieldvault-dev.pages.dev/docs/troubleshooting) in the docs.
- **A real secret reached Claude:** treat it as leaked and run `/security rotate`.

## Privacy and data handling

- **Runs locally.** ShieldVault has no account and no telemetry, and makes no network requests of its own.
- **Reads** your project's `.env` files, secret-named environment variables, your prompts, and the input and output of Claude's tools, in order to protect them.
- **Changes** what Claude sees (secrets become stand-ins), files Claude writes in your project (stand-ins become real values), and a `curl` to a key's own provider (the real key is added for that one call).
- **Updates** only through Claude Code, and only by itself if you press **Keep updated**. That press adds one switch, `autoUpdate`, to Claude Code's settings for ShieldVault and changes nothing else there.
- **Stores** an encrypted vault for each session in Claude Code's plugin data folder and deletes it when the session ends. Its log holds counts and types, never a real value.
- **Runs** small Node.js programs that come with the plugin: when a session starts and ends, when you send a prompt, and around Claude's tool calls. It also starts one local helper for the commands above. Nothing extra is downloaded, and it never approves an action for you.

## How it is built and tested

- **More than 1,000 automated tests** run before every release: attacks that try to get a key out, and everyday work that must not be stopped.
- **Tested the way you get it.** The exact files in this repository are tested again before they are published.
- **Mac and Ubuntu Linux** run the full test suite. Windows is tested with Windows paths and PowerShell commands, not yet on a Windows computer.
- **Fails safe.** If a check breaks, the content is held back instead of let through.
- **Nothing extra to install.** The plugin has no packages to download, which leaves less for an attacker to target.
- **Says what it can't do.** See [Limits](#limits) and the [security policy](SECURITY.md).

Every version is listed in the [changelog](CHANGELOG.md).

## Limits

No tool makes software unhackable. A secret in a shape ShieldVault does not recognise can get through, so can one that a program deliberately scrambles in a new way. Text that Claude Code attaches by itself, such as a selection in your editor or a file you changed after Claude read it, may reach Claude before ShieldVault can check it. The same goes for a command you run yourself with `!` in the chat, or a step you interrupt with Esc. It also does not replace updates, code review or good passwords.

## FAQ

<details>
<summary><b>Does it cost anything?</b></summary>

No. ShieldVault is free and needs no account. You only need Claude Code.

</details>

<details>
<summary><b>Does Claude get worse at its job?</b></summary>

It works with a stand-in the way it works with any value. It can place it in a file or compare it. It just can't read or send the real one.

</details>

<details>
<summary><b>Will it get in the way while I build?</b></summary>

It is made to stay quiet. You can run your app, test it on `localhost`, install packages and copy it to your own server as usual. When a real secret is about to go to an outside address, you get one question. Steps that only look risky are settled without one, and you can see them in the report. It also asks before a command that would wipe your home folder or a disk. If it asks about something harmless, please [tell us](https://github.com/wakeawakee/ShieldVault/issues): fixing false alarms comes first.

</details>

<details>
<summary><b>Where are my keys kept?</b></summary>

On your computer, in an encrypted vault that is deleted when the session ends. Your files keep the real values, so your app runs as before.

</details>

<details>
<summary><b>What if ShieldVault itself breaks?</b></summary>

If a check fails, the content is held back and risky actions are refused. If it can't run at all, the bar above your chat turns red.

</details>

<details>
<summary><b>Which computers does it work on?</b></summary>

Mac, Windows and Linux: anything that runs Claude Code and Node.js 20 or newer. The full test suite runs on a Mac and on Ubuntu Linux. The Windows support is tested with Windows paths and PowerShell commands, not yet on a Windows computer. If something is off, please tell us.

</details>

<details>
<summary><b>What is the difference from ShieldVault Security Skills?</b></summary>

The skills plugin in Claude's plugin directory checks your project and gives advice. This one also hides your keys and guards against leaks while you work. You can use both.

</details>

<details>
<summary><b>Is it made by Anthropic?</b></summary>

No. ShieldVault is an independent plugin for Claude Code.

</details>

## Contributing

Contributions are welcome, and you don't need to write code to help.

- **Report a false alarm:** tell us which ordinary word was hidden, or which harmless action it asked about.
- **Report a miss:** tell us what kind of secret got through. Describe its shape and **never paste a real one**.
- **Suggest an idea:** a new command, a provider to support, or anything that was confusing.
- **Improve the words:** pull requests for this README, the website text and the skills in `skills/` and `listing/` are welcome.

This repository holds the built plugin, not its source code. For a change to how the protection works, please [open an issue](https://github.com/wakeawakee/ShieldVault/issues) first and we will build it with you. For a security hole, follow the [security policy](SECURITY.md) instead. The [contributing guide](CONTRIBUTING.md) has the details.

If ShieldVault saved one of your keys, a star helps other people find it.

[Website](https://shieldvault-dev.pages.dev/) · [Report a security problem](SECURITY.md) · [Ask a question](https://github.com/wakeawakee/ShieldVault/issues)

ShieldVault is an independent project, not affiliated with Anthropic. MIT licensed.
