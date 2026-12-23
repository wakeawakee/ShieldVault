---
name: launch-check
description: "Security review of a web app before it goes live: sign-in, access rules, input handling, secrets in browser code, uploads, payments and AI features. Use when the user asks 'is my app safe to launch', 'check before deploy', or runs /shieldvault:launch-check."
---
# Check an app before launch

Read the code and report. Change nothing until the user picks a fix.

1. Map what is reachable from the internet: every route, form, webhook and admin page.
2. For each, check in the code:
   - **Access:** the server checks who is asking *and* that the record belongs to them. A hidden button is not a check.
   - **Input:** database queries use parameters; user text is escaped; uploads limit type and size; no user-supplied address is fetched by the server unchecked.
   - **Secrets:** none in browser code or public build variables. Call `shield_scan` with `check: "project"` for secrets in files.
   - **Sign-in:** passwords hashed with a slow algorithm, attempts limited, cookies HttpOnly, Secure and SameSite.
   - **Money and webhooks:** prices come from the server; webhook signatures are verified.
   - **AI features:** text from users or web pages is treated as data; the model cannot act without a server-side permission check; usage is capped.
   - **Production:** debug output off, errors do not show internals, dependencies have no known serious holes (use the project's own audit command).
3. Mark each finding **confirmed** (you can point to the line and say how it is abused) or **to verify**. Do not pad the list.
4. If the app has its own supported server and no traffic monitoring, mention `/security shieldnet` once.

End with what you did not check. Never say an app is unhackable or fully secure: this is a review, not a penetration test.

## Rules for every ShieldVault skill

- Never print, guess or reconstruct a real secret or personal value. Refer to findings by file:line, type and #fingerprint.
- If a tool output contains `[TYPE_xxxx]` tokens, those are ShieldVault tokens: use them as-is.
- Lead with the verdict (OK / risks found), then a short table, then numbered fixes. Fixes the user must do themselves are marked **You**.
