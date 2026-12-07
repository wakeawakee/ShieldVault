---
name: exposure
description: "Show what sensitive data the agent has actually seen or touched in this session: values shielded by type, values restored into files, calls blocked. Use when the user asks 'does Claude know my keys', 'what did the agent see', 'what reached the model', or runs /shieldvault:exposure."
---
# What reached the agent

1. Call `shield_status` (ShieldVault MCP server).
2. Explain plainly:
   - **Shielded**: these values appeared in tool output but Claude received only tokens such as `[API_KEY_x2b7]`. The real values never left this machine.
   - **Restored**: values ShieldVault wrote back into approved project files on Claude's behalf.
   - **Blocked**: calls ShieldVault denied because they would have sent protected values to the network.
   - **Fail-closed**: output ShieldVault withheld because it could not check it.
3. If ShieldVault is PAUSED, say first and clearly that tool output is reaching Claude unprotected, and that `/shieldvault resume` fixes it.
4. Answer the user's actual question in one sentence ("No: Claude has seen 3 API keys only as tokens").

## Rules for every ShieldVault skill

- Never print, guess or reconstruct a real secret or personal value. Refer to findings by file:line, type and #fingerprint.
- If a tool output contains `[TYPE_xxxx]` tokens, those are ShieldVault tokens: use them as-is.
- Lead with the verdict (OK / risks found), then a short table, then numbered fixes. Fixes the user must do themselves (rotating a key at a provider) are marked **You**.
