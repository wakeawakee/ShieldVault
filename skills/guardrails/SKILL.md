---
name: guardrails
description: "Set up or review ShieldVault guardrails for this project: which files values may be restored into, which paths are never restored, allowed values, extra network commands, custom detectors, and Claude Code deny rules for credential files. Use when the user asks to 'add guardrails', 'lock down secrets', 'control what the agent can access', or runs /shieldvault:guardrails."
argument-hint: "[show|setup]"
---
# Guardrails

ShieldVault's built-in guardrails are always on: tokenize sensitive output, restore only into approved project files, ask the user before a protected value goes to an outside address or a real key is committed, and swap out secrets typed in the chat.

**show** (default): run `/shieldvault policy` and read `.shieldvault/policy.yaml` if it exists. Explain each rule in plain words, and which ones are not trusted yet (a project policy can only tighten until the user runs `/shieldvault policy trust`).

**setup**: first call `shield_scan` with `check: "project"` to learn which credential files and secret types exist, then propose a `.shieldvault/policy.yaml` such as:

```yaml
never_restore:        # files secrets must never be written into
  - "**/*.pem"
  - "**/fixtures/**"
network_commands_extra: ["httpie", "xh"]
custom_detectors:     # team patterns (honoured only after /shieldvault policy trust)
  - { type: EMPLOYEE_ID, pattern: "EMP-[0-9]{6}", secret: false }
```

Also propose Claude Code deny rules for credential files in `.claude/settings.json` (`"deny": ["Read(./**/*.pem)", "Read(./**/id_rsa*)"]`). Show the files and write them only after the user agrees. Remind the user that loosening rules need `/shieldvault policy trust`, which only they can run.

## Rules for every ShieldVault skill

- Never print, guess or reconstruct a real secret or personal value. Refer to findings by file:line, type and #fingerprint.
- If a tool output contains `[TYPE_xxxx]` tokens, those are ShieldVault tokens: use them as-is.
- Lead with the verdict (OK / risks found), then a short table, then numbered fixes. Fixes the user must do themselves (rotating a key at a provider) are marked **You**.
