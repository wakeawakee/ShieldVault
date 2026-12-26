---
name: redact
description: "Make a copy of a file, log or dataset with secrets and personal data replaced, safe to share. Use when the user wants to share a log or file safely."
argument-hint: "<file>"
---
# Redact for sharing

1. The argument is a file inside the project. Call the `shield_redact` tool with that `path`. If the tool is not available, run `node "${CLAUDE_PLUGIN_ROOT}/hooks/bin/scan.js" redact <file>`.
2. Report the new file's path and how many values were replaced. Do not print the file's content unless the user asks, and then only the redacted copy.
3. Note the limit in one line: redaction catches the patterns ShieldVault detects (keys, tokens, passwords in assignments, emails, phones, cards, IBANs, names); unusual internal identifiers need a custom detector (/shieldvault:guardrails).

## Rules for every ShieldVault skill

- Never print, guess or reconstruct a real secret or personal value. Refer to findings by file:line, type and #fingerprint.
- If a tool output contains `[TYPE_xxxx]` tokens, those are ShieldVault tokens: use them as-is.
- Lead with the verdict (OK / risks found), then a short table, then numbered fixes. Fixes the user must do themselves (rotating a key at a provider) are marked **You**.
