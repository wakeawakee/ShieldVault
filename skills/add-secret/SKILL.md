---
name: add-secret
description: "Add a new secret (API key, password, token) to the project's .env without the value ever appearing in the chat or the model's context. Use when the user wants to give Claude a key, set up a new credential, or says 'here is my API key', or runs /shieldvault:add-secret."
argument-hint: "<ENV_NAME>"
---
# Add a secret safely

Never ask the user to type or paste a secret into the chat. ShieldVault blocks typed secrets anyway.

1. Ask only for the variable name if it was not given (for example `STRIPE_SECRET_KEY`).
2. Tell the user: save the value alone to a file inside the project, for example `.secret-tmp`, then run `/shieldvault paste .secret-tmp`.
3. When the `shield_paste` result arrives, write `<ENV_NAME>=<the token it returned>` into `.env` with Edit or Write. ShieldVault restores the real value into the file; Claude only ever sees the token.
4. Make sure `.env` is gitignored (add it if not, with the user's OK) and tell the user to delete `.secret-tmp`.
5. If the code needs it, add `<ENV_NAME>=` with an empty value to `.env.example`.

## Rules for every ShieldVault skill

- Never print, guess or reconstruct a real secret or personal value. Refer to findings by file:line, type and #fingerprint.
- If a tool output contains `[TYPE_xxxx]` tokens, those are ShieldVault tokens: use them as-is.
- Lead with the verdict (OK / risks found), then a short table, then numbered fixes. Fixes the user must do themselves (rotating a key at a provider) are marked **You**.
