---
name: rotate
description: "Step-by-step playbook to rotate a leaked or exposed secret (API key, token, password, private key) at its provider and replace it everywhere, without the new value entering the chat. Use when a key was committed, pasted, or exposed, the user says 'I leaked a key', or runs /shieldvault:rotate."
argument-hint: "[provider or token]"
---
# Rotate a leaked secret

1. Identify the secret by type, file:line or fingerprint (from /shieldvault:audit or /shieldvault:git-leaks), or by the ShieldVault token the user mentions. Never ask the user to paste the value.
2. Name the provider from the key name or prefix (Stripe `sk_live_`, GitHub `ghp_`/`github_pat_`, AWS `AKIA`, OpenAI/Anthropic `sk-`, Slack `xox`, Google `AIza`, a database URL, an SSH key) and give its exact rotation steps: where in the dashboard or which CLI command creates the new credential and revokes the old one. Mark these **You**: Claude must not log in or click for them.
3. Say what to check for misuse at that provider (access logs, billing, recent API calls) for the window it was exposed.
4. To put the new value in place without it entering the chat: the user saves it to a file inside the project, then runs `/shieldvault paste <file>`; Claude then writes the token into `.env` and ShieldVault restores the real value. The user deletes the temp file.
5. Finish with /shieldvault:git-leaks if the old value is in git history.

## Rules for every ShieldVault skill

- Never print, guess or reconstruct a real secret or personal value. Refer to findings by file:line, type and #fingerprint.
- If a tool output contains `[TYPE_xxxx]` tokens, those are ShieldVault tokens: use them as-is.
- Lead with the verdict (OK / risks found), then a short table, then numbered fixes. Fixes the user must do themselves (rotating a key at a provider) are marked **You**.
