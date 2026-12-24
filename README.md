<p align="center">
  <img src="assets/banner.svg" alt="ShieldVault: your secrets never reach the model" width="900">
</p>

<h3 align="center">Your AI writes the code. It never sees your keys.</h3>

ShieldVault is a free plugin for Claude Code. It swaps passwords, API keys and customer details for stand-ins before Claude reads them, and puts the real values back only where they belong. Everything runs on your computer.

<p align="center">
  <a href="https://shieldvault-dev.pages.dev/"><b>See how it works</b></a> ·
  <a href="#install">Install</a> ·
  <a href="#commands">Commands</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="#contributing">Contributing</a>
</p>

<p align="center"><img src="assets/band-demo.svg" alt="ShieldVault at work in Claude Code" width="860"></p>

## Install

You need Node.js 20 or newer. Run this in a terminal:

```bash
claude plugin marketplace add wakeawakee/ShieldVault && claude plugin install shieldvault@shieldvault
```

Then start a new session. The ShieldVault shield appears above the chat box, which means protection is on. If the bar is red, protection is paused or Node.js is missing.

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
- **Stops** a protected value headed anywhere else, and says why.

## The same work, with far less risk

| What happens | Without | With ShieldVault |
|---|---|---|
| Claude opens your settings file | It reads every password in it | It reads stand-ins |
| An error message prints a key | The key lands in the chat | The key is swapped out first |
| A web page tricks Claude into sending your keys | The keys can leave | The call is refused, and you see why |
| Claude is about to commit a key | It goes into your history | The commit is stopped |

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

`/shieldvault` controls protection: `status`, `stats`, `report`, `pause`, `resume`, `policy`, `allow <word>` and `paste <file>`.

### Pause and resume

| Type this | What it does |
|---|---|
| `/shieldvault pause` | Turns protection off for this session. Claude sees real values, nothing is stopped, and stand-ins are not swapped back in files. The bar above your chat turns red so you don't forget. |
| `/shieldvault resume` | Turns protection back on. You can also press **Resume** in the red bar. |

Pause only when ShieldVault stops something you know is safe, and resume right after. Only you can type these commands, and other sessions stay protected. A new session always starts protected. Resuming can't take back what Claude saw during the pause, so don't open files with keys while paused.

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

No tool makes software unhackable. A secret in a shape ShieldVault does not recognise can get through, so can one that a program deliberately scrambles in a new way. Text that Claude Code attaches by itself, such as a selection in your editor or a file you changed after Claude read it, may reach Claude before ShieldVault can check it. It also does not replace updates, code review or good passwords.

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

It is made to stay quiet. You can run your app, test it on `localhost` and install packages as usual. If it refuses something harmless, please [tell us](https://github.com/wakeawakee/ShieldVault/issues): fixing false alarms comes first.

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

We test it on a Mac. It is built to run anywhere Claude Code and Node.js 20 do. If something is off on Windows or Linux, please tell us.

</details>

<details>
<summary><b>What is the difference from ShieldVault Security Skills?</b></summary>

The skills plugin in Claude's plugin directory checks your project and gives advice. This one also hides your keys and stops leaks while you work. You can use both.

</details>

<details>
<summary><b>Is it made by Anthropic?</b></summary>

No. ShieldVault is an independent plugin for Claude Code.

</details>

## Contributing

Contributions are welcome, and you don't need to write code to help.

- **Report a false alarm:** tell us which ordinary word or harmless action was stopped.
- **Report a miss:** tell us what kind of secret got through. Describe its shape and **never paste a real one**.
- **Suggest an idea:** a new command, a provider to support, or anything that was confusing.
- **Improve the words:** pull requests for this README, the website text and the skills in `skills/` and `listing/` are welcome.

This repository holds the built plugin, not its source code. For a change to how the protection works, please [open an issue](https://github.com/wakeawakee/ShieldVault/issues) first and we will build it with you. For a security hole, follow the [security policy](SECURITY.md) instead.

If ShieldVault saved one of your keys, a star helps other people find it.

[Website](https://shieldvault-dev.pages.dev/) · [Report a security problem](SECURITY.md) · [Ask a question](https://github.com/wakeawakee/ShieldVault/issues)

ShieldVault is an independent project, not affiliated with Anthropic. MIT licensed.
