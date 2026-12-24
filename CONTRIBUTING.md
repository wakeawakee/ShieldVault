# Contributing

Thank you for helping. You don't need to write code to make ShieldVault better.

| You want to | Do this |
|---|---|
| Report something harmless that was stopped | [Open a false alarm report](https://github.com/wakeawakee/ShieldVault/issues/new?template=false-alarm.yml) |
| Report a secret that got through | [Open a miss report](https://github.com/wakeawakee/ShieldVault/issues/new?template=missed-secret.yml) |
| Suggest an idea | [Open an idea](https://github.com/wakeawakee/ShieldVault/issues/new?template=idea.yml) |
| Report a security hole | Follow the [security policy](SECURITY.md) |
| Improve the words | Send a pull request for the README, this guide, or the text in `skills/` |

## Before you post

- **Never paste a real key, password or customer detail.** Describe its shape instead, for example "starts with `abc_`, then 32 letters and digits".
- Say which version you use (`claude plugin list` shows it) and which system: Mac, Windows or Linux.
- One problem per issue.

## Changes to the code

This repository holds the built plugin, not its source code, so a pull request can't change how protection works. Open an issue first and we will build it with you.

## Try your text changes

```bash
git clone https://github.com/wakeawakee/ShieldVault
claude --plugin-dir ./ShieldVault
```

By contributing, you agree that your contribution is under the [MIT license](LICENSE).
