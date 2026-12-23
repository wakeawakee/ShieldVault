# Troubleshooting

**There is no shield above the chat box.** Start a new session after installing. Then check that `node -v` shows 20 or newer.

**The bar is red.** Protection is paused or not running. `/shieldvault status` says why, and `/shieldvault resume` ends a pause.

**An ordinary word is being hidden.** Run `/shieldvault allow <word>`, typing the word as it appears in your file. Only you can run this. Never use it for a real secret.

**A harmless action was refused.** Read the reason under the action. ShieldVault is strict about anything that could reach the internet, so a command that mentions `curl` or `aws` next to a protected value can be caught. Run that command yourself, or use `/shieldvault pause` for this session. While paused, nothing is protected.

**Claude cannot use my API key.** Keys work with their own provider only, in one plain `curl`. The README explains how to add another provider under "Using keys without seeing them".

**A real secret reached Claude.** Treat it as leaked: run `/security rotate`. Then please [report it](../SECURITY.md) without including the secret.

**Update or remove**

```bash
claude plugin marketplace update shieldvault
claude plugin uninstall shieldvault@shieldvault
```
