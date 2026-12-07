---
name: git-leaks
description: "Scan git history on every branch for secrets that were ever committed, including ones deleted from the tree, and say which must be rotated. Use when the user asks 'did I ever commit a key', 'scan history for secrets', before making a repo public, or runs /shieldvault:git-leaks."
argument-hint: "[max-commits]"
---
# Git leak scan

1. Call the `shield_scan` tool with `check: "git"` and `max_commits` set to the argument if one was given (default 500). If the tool is not available, run `node "${CLAUDE_PLUGIN_ROOT}/hooks/bin/scan.js" git --max <n>`.
2. Then call `shield_scan` with `check: "staged"` to catch secrets about to be committed.
3. Report: a table of distinct secrets (fingerprint, type, first commit, file, still in tree).
4. Explain: a secret that was ever pushed is leaked even after deletion. The fix order is always **rotate first**, then clean history only if the repo is private and the team can re-clone after a force-push (`git filter-repo`). Offer /shieldvault:precommit so it does not happen again.
5. If the user is about to make the repo public and anything was found, say clearly: do not publish until every listed secret is rotated.

## Rules for every ShieldVault skill

- Never print, guess or reconstruct a real secret or personal value. Refer to findings by file:line, type and #fingerprint.
- If a tool output contains `[TYPE_xxxx]` tokens, those are ShieldVault tokens: use them as-is.
- Lead with the verdict (OK / risks found), then a short table, then numbered fixes. Fixes the user must do themselves (rotating a key at a provider) are marked **You**.
