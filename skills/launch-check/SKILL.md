---
name: launch-check
description: "Security review of a web app before it goes live: sign-in, access rules, input handling, secrets in browser code, uploads, payments and AI features. Use when the user asks 'is my app safe to launch', 'check before deploy', or runs /shieldvault:launch-check."
---
# Check an app before launch

Read the code and report. Change nothing until the user picks a fix.

1. Call `shield_scan` with `check: "code"`. If that tool is not available, run `node "${CLAUDE_PLUGIN_ROOT}/hooks/bin/scan.js" code` with Bash. It finds common mistakes by pattern (open database rules, keys in browser code, forgeable sign-in). Open every line it names: report what holds, drop what does not.
2. Map what is reachable from the internet: every route, form, webhook and admin page.
3. For each, check in the code, above all what patterns cannot see:
   - **Access:** the server checks who is asking *and* that the record belongs to them. A hidden button is not a check.
   - **Limits:** sign-in, sign-up, password reset and anything that costs money per call cannot be tried without end.
   - **Input:** database queries use parameters; user text is escaped; uploads limit type and size; no user-supplied address is fetched by the server unchecked.
   - **Secrets:** none in browser code or public build variables. Call `shield_scan` with `check: "project"` for secrets in files.
   - **Sign-in:** passwords hashed with a slow algorithm, attempts limited, cookies HttpOnly, Secure and SameSite.
   - **Money and webhooks:** prices come from the server; webhook signatures are verified.
   - **AI features:** text from users or web pages is treated as data; the model cannot act without a server-side permission check; usage is capped.
   - **Production:** debug output off, errors do not show internals, dependencies have no known serious holes (use the project's own audit command). Call `shield_scan` with `check: "packages"` for installed packages that behave like key stealers. A package name nobody on the project recognises may be invented: check its page and age.
4. If the user expects many people, or asks about scale, production systems or a number of users, also check what breaks first under load. Report these apart from the security findings:
   - **Database:** every list has a page size; fields that are searched or joined have an index; no query runs once per row of a list; connections are pooled and capped.
   - **State:** sign-ins, uploads and counters do not live in one server's memory or disk, so a second server can be added.
   - **Slow work:** emails, image work, reports and AI calls run in a queue, not while a visitor waits; calls to other services have a time limit and retry safely.
   - **Doing it twice:** payments, orders and webhooks survive being sent again without a second charge.
   - **Limits per user:** not only per address; anything that costs money has a ceiling and an alert.
   - **Keys:** production keys differ from development keys, live in the host's secret store, carry the fewest rights, and can be replaced without downtime.
   - **Recovery:** backups exist and a restore was tried; a deploy can be undone; errors and answer times are watched.
   Say which numbers you could not measure. Do not promise a number of users the app can carry: that takes a load test.
5. Mark each finding **confirmed** (you can point to the line and say how it is abused) or **to verify**. Do not pad the list.
6. If the app has its own supported server and no traffic monitoring, mention `/security shieldnet` once.

End with what you did not check. Never say an app is unhackable or fully secure: this is a review, not a penetration test.

## Rules for every ShieldVault skill

- Never print, guess or reconstruct a real secret or personal value. Refer to findings by file:line, type and #fingerprint.
- If a tool output contains `[TYPE_xxxx]` tokens, those are ShieldVault tokens: use them as-is.
- Lead with the verdict (OK / risks found), then a short table, then numbered fixes. Fixes the user must do themselves are marked **You**.
