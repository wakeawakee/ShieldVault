# Security

**Supported version:** the latest release.

## Report a problem

Open an issue at https://github.com/wakeawakee/ShieldVault/issues titled "Security report", saying only which part is affected. **Leave out the steps and never include a real secret.** We will arrange a private way to share the details.

Useful reports: a secret reaching the model, a protected value leaving the machine, a token restored in the wrong place, or a way past the ShieldNet panel password.

## What is outside the promise

- Values ShieldVault does not recognise as sensitive.
- A program written to scramble a key in a new way, or to send it through a compiled program or an installed package.
- Archives that are encrypted or in a format other than zip, gzip and tar.
- Output of commands you run yourself with `!` in the chat, and a step you interrupt with Esc.
- Logs you switched on in Claude Code itself (telemetry), which record the original output.
- Anything done while protection is paused.
- Someone who already controls your computer or your user account.
- What an installed package or a downloaded script does by itself once you run it.
- Your app after it is live. The code checks find common mistakes by pattern; they cannot tell whether a visitor may open someone else's record.
- ShieldNet looks at request addresses only, not form or JSON contents.
