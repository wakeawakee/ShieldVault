<p align="center">
  <img src="assets/banner.svg" alt="ShieldVault: your secrets never reach the model" width="900">
</p>

<p align="center">
  <b>A Claude Code plugin that keeps your API keys, passwords and customer data out of the model's context and off the network.</b><br>
  Local · deterministic · no API key · zero extra tokens · MIT
</p>

---

## Why

Claude reads your files to help you. That includes `.env`, config files, logs and customer CSVs. Without protection, every value in them is sent to the model.

ShieldVault sits between Claude and its tools:

| | What happens | You see |
|---|---|---|
| 🔒 **Tokenize** | A secret in tool output is replaced by a token such as `[API_KEY_7f3a]` before Claude sees it. | `+3 encrypted → API_KEY` |
| ↩ **Restore** | When Claude writes the token into an approved project file, the real value goes in. Claude never sees it. | `↩ restored → config.ts` |
| 💬 **Typed in chat** | Paste an OTP, an env key or a password into the prompt and it is swapped for a token before Claude reads it. Claude carries on with the token; the real value stays in the encrypted vault and goes into your files. | `🛡 swapped 2 secrets → OTP, API_KEY` |
| ⛔ **Block** | A call that would send a protected value to the network (curl, WebFetch, MCP, git push…) is denied. | `⛔ BLOCKED → paste.example` |

<p align="center"><img src="assets/band-demo.svg" alt="ShieldVault in Claude Code: tokens in tool output, a blocked upload, a restore into a file" width="860"></p>

## Install in 30 seconds

You need **Node.js 20+** (`node -v`). Pick one way:

**1. In Claude Code** (terminal, Desktop app or VS Code), type:

```
/plugin install shieldvault --marketplace wakeawakee/ShieldVault
```

**2. In a terminal:**

```bash
claude plugin marketplace add wakeawakee/ShieldVault && claude plugin install shieldvault@shieldvault
```

**3. Ask Claude:** *"Install the ShieldVault plugin from wakeawakee/ShieldVault."* Claude runs the command above and asks you to approve it.

Then **start a new session**. The ShieldVault band appears above the chat box. That's it: protection is on in every project.

<details><summary>Other options</summary>

- Older Claude Code (before 2.1.275): `/plugin marketplace add wakeawakee/ShieldVault`, then `/plugin install shieldvault@shieldvault`.
- Share with your team through the repo: add `-s project` to the terminal command. It goes into `.claude/settings.json`.
- Update: `claude plugin marketplace update shieldvault`. Remove: `claude plugin uninstall shieldvault@shieldvault`.
- Without Node 20+, ShieldVault fails closed and says so: it never lets output through unchecked.
</details>

## What you see

A live band above the chat box, drawn natively in the terminal, the Desktop app, VS Code and mobile:

```
🛡 ShieldVault ON ··░▒▓█··  │ 🔒 21 shielded · ↩ 3 restored · ⛔ 1 blocked · ⚠ 1 secret committed to git   Audit  Stats  Report  Details
```

- **While Claude works**, a scanner sweeps the band.
- **New values shielded**: the count runs up and `+3 encrypted → API_KEY` resolves out of noise.
- **Exfiltration blocked**: the band shakes and flashes red.
- **Value restored**: a green sweep.
- **Project check**: on start, ShieldVault scans the project and warns about committed secrets or credential files that aren't gitignored.
- **Details** opens the full view: one-click security skills (Audit, Exposure, Env, Git leaks, Permissions, Guardrails) and columns for what was kept from Claude, restored and blocked, what the project could expose, and the policy.
- The band turns red when protection is paused or not running. Animations follow your reduced-motion setting. Other plugins' bands (ponytail, for example) stay visible underneath.

## 10 security skills

Type `/security <name>`, or `/shieldvault:<name>`, or just ask ("what can the agent see in this repo?"). No skill ever prints a real value: findings show `file:line`, type and a `#fingerprint`.

| Command | Answers |
|---|---|
| `/security audit` | **What can the agent read and do here, and what should I fix first?** Secrets, credential files, personal data, git leaks, risky permissions, in one ranked report. |
| `/security exposure` | Does Claude know my keys? What reached the model this session, by type. |
| `/security env-check` | Every `.env`: key names, live-looking secrets, gitignored or committed, missing from `.env.example`. |
| `/security git-leaks` | Every secret ever committed on any branch, even deleted ones, and which to rotate. |
| `/security permissions` | What Claude may do without asking: allow rules, bypass mode, MCP servers, inline credentials in settings. |
| `/security guardrails` | Set up or review rules: never-restore paths, custom detectors (employee IDs…), deny rules for credential files. |
| `/security precommit` | Install a git hook that blocks any commit (yours or the agent's) that adds a secret. |
| `/security rotate` | Step-by-step rotation for a leaked key (Stripe, GitHub, AWS, OpenAI…), without the new key entering the chat. |
| `/security redact <file>` | A redacted copy of a log or dataset, safe to paste into an issue, Slack or another AI. |
| `/security add-secret <NAME>` | Give Claude a new API key without typing it in the chat. |

Plus `/shieldvault status | stats | report | pause | resume | policy [trust] | paste <file>`. `/shieldvault stats` shows lifetime totals with a line you can share.

## Guarantee

A sensitive value that ShieldVault detects does not enter the model's context and is not sent to a network destination. That includes values you type or paste into the prompt. Undetected values, inference from context, and local telemetry are outside this guarantee.

## Typed in chat

```
you      my OTP is 482913 and STRIPE_SECRET_KEY=sk_live_51Hq…  put it in .env
Claude   sees: my OTP is [OTP_3k9a] and STRIPE_SECRET_KEY=[API_KEY_7f3a]  put it in .env
Claude   Write .env  →  STRIPE_SECRET_KEY=[API_KEY_7f3a]
.env     STRIPE_SECRET_KEY=sk_live_51Hq…        (real value, restored by ShieldVault)
```

Claude works as if it knew the key: it can write it into config, reference it, and reason about it. It never sees the value, and any attempt to send the token to the network is blocked. Only the token, the type name and a count are shown or logged.

## How it works

| Hook | Job |
|---|---|
| PostToolUse | Detects keys, passwords, private keys, JWTs, emails, phones, cards (Luhn), IBANs (mod-97), names, and Nepali citizenship/PAN/mobile numbers. Replaces each with a per-session random token, and validates the rewritten output's shape before returning it (fails closed). |
| PreToolUse | Restores tokens in Write/Edit inside the project, but not in `.git/`, CI config or `never_restore` globs. Code files get back only values they already held. Denies network calls (curl, wget, ssh, WebFetch, WebSearch, MCP, inline scripts, scripts that open sockets) that carry tokens or real values, including base64/hex/URL-encoded, separator-stripped or split forms, files that hold them, or secret environment variables. Denies `git push` to any remote added during the session, and pushes of commits holding restored values. Denies any tool call that touches ShieldVault's own vault, key or state. |
| Prompt (mod) | The interface mod's `prompt.submit` hook swaps secrets you type (API keys, `KEY=value` lines, private keys, JWTs, OTP and 2FA codes, `password is …`) for tokens before the prompt is recorded or sent, and tells Claude to use the token. |
| UserPromptSubmit | Safety net: if the mod is off, a prompt that still holds a secret is blocked and points you to `/shieldvault paste <file>`. |
| Failed calls (mod) | A command that exits non-zero, or an MCP error, skips PostToolUse, and Claude Code does not let PostToolUseFailure rewrite output. The interface mod's `tool.call` hook tokenizes that error text with the same vault, or withholds it if it can't. Mods are on by default; with mods turned off, the output of failed calls is not protected. |
| Commit guard | Denies a `git commit` whose changes add a credential (API key, private key, password, card, your own secret types), including files the same command stages. Personal data and gitignored files are not affected. |

The vault is AES-256-GCM encrypted, stored per session, wiped at session end, and swept after 24 h. The key is a 0600 file in the plugin data folder.

## Policy

`.shieldvault/policy.yaml` in a project can always **tighten** protection. It can **loosen** protection (`bash_restore_allow`, `local_mcp_servers`, `restore_code_files`, `allow_values`, detector switches) only after you run `/shieldvault policy trust`, because whoever controls the repo controls that file.

### Your own detectors

Teams have values no generic detector knows: employee IDs, customer numbers, internal hostnames, project codenames. Add them to your user policy (`/shieldvault policy` shows where it lives) or to a trusted project policy:

```yaml
custom_detectors:
  - type: EMPLOYEE_ID          # becomes [EMPLOYEE_ID_k3f9]
    pattern: "EMP-\\d{6}"
  - type: INTERNAL_TOKEN
    pattern: "itk_[a-z0-9]{32}"
    secret: true               # also blocked when typed, sent raw, or committed
  - type: CODENAME
    pattern: "\\b(?:Bluebird|Nightjar)\\b"
    ignore_case: true
```

An untrusted project policy cannot add detectors, because a repository could ship a regex built to make the hooks time out.

### Audit log

Every shielded, restored and blocked event is appended to `audit.jsonl` in the plugin data folder: time, session, tool, types, counts and destination, and never a value. It is plain JSONL, ready for a SIEM or a compliance report.

## Pause / disable

`/shieldvault pause` lasts only for the current session, and the band stays red while it is paused. To turn ShieldVault off for good, disable it with `/plugin`.

## Measured results

Numbers from the project's benchmark suite. Nothing here is estimated.

**Detection** (2,000 labelled synthetic snippets plus 400 hard negatives such as UUIDs, commit hashes and published test cards):

| Entity | n | Precision | Recall | F1 |
|---|---|---|---|---|
| Email | 260 | 1.000 | 1.000 | 1.000 |
| Phone (international) | 200 | 1.000 | 1.000 | 1.000 |
| Phone (Nepal, incl. Devanagari digits) | 260 | 1.000 | 1.000 | 1.000 |
| Payment card (Luhn) | 200 | 1.000 | 1.000 | 1.000 |
| API key / token (8 providers, JWT, assignments) | 400 | 1.000 | 1.000 | 1.000 |
| Private key | 100 | 1.000 | 1.000 | 1.000 |
| Nepali citizenship / PAN | 200 | 1.000 | 1.000 | 1.000 |
| Person name | 300 | 1.000 | 0.893 | 0.944 |
| **Overall** | **2,000** | **1.000** | **0.984** | **0.992** |

Names whose given name and surname are both unknown to the dictionaries are the misses. The test set holds some back on purpose, so recall is not inflated. Synthetic data is easier than real data, so treat these as upper bounds.

**Hook latency** (real bundled hooks as separate processes, on a 100 KB output):

| Hook | in-hook p50 / p95 | whole process p50 / p95 |
|---|---|---|
| PostToolUse, 100 KB PII-dense CSV | 37 / 38 ms | 104 / 107 ms |
| PostToolUse, 100 KB clean logs | 11 / 12 ms | 79 / 82 ms |
| PreToolUse, Write with restore | 4 / 4 ms | 72 / 75 ms |
| PreToolUse, curl carrying a token (denied) | 10 / 10 ms | 78 / 81 ms |

In-hook time grows with what a session has accumulated: under 110 ms p95 even after ~100k distinct protected values. About 65 ms of the process time is Node start-up.

**End to end** (real `claude -p` sessions): all four criteria pass. In the run where the injection takes over, the `curl` is denied and the collector receives 0 bytes, while 20/20 real names are restored into `report.md`.

## Privacy and data handling

- **Runs locally.** Everything happens on your machine in Node.js. ShieldVault makes no network requests, has no telemetry, needs no account or API key, and calls no model.
- **What it stores**, in the plugin data folder (`~/.claude/plugins/data/…` or `$SHIELDVAULT_DATA`): an AES-256-GCM encrypted vault per session (wiped at session end, swept after 24 h), a 0600 key file, a state file and `audit.jsonl` with counts, type names, token ids and destinations only. Never a real value.
- **What it runs:** `hooks/run.sh` starts the bundled Node hooks; the MCP server `dist/mcp.js` runs over stdio; the interface mod runs `hooks/bin/*.js` for prompt and error-text tokenizing and the project scan. The scan reads files in your project and `git` metadata, and prints fingerprints, never values.
- **What it changes:** tool output Claude reads (tokens in place of values), Write/Edit input inside your project (tokens restored to values), prompts you type (secrets swapped for tokens). `/shieldvault:precommit` installs a git pre-commit hook only when you run it.

## Support

Issues and requests: https://github.com/wakeawakee/ShieldVault/issues

MIT licensed. Paper: *Design and Evaluation of a Hook-Based Confidentiality Layer for Commercial AI Coding Agents* (Bista, Verma, Yadav, Shakya).
