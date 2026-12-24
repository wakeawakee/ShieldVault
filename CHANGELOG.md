# Changelog

What changed for you in each version. To update, see [the README](README.md#update-from-the-chat).

## 1.10.0

- **See the proof:** `/shieldvault proof` shows how often Claude received a stand-in and how often a real value.
- **Security notes while Claude writes:** common mistakes such as open database rules or a key in browser code are pointed out right away. Nothing is blocked.
- **Two new checks:** one for common security mistakes in your app, one for installed packages that behave like key stealers.
- **Windows and Linux:** PowerShell commands, Windows paths and text files saved by Windows tools are checked like their Mac forms.
- **Asks before a key goes somewhere new:** you decide once when code would send a key to a company it does not belong to.
- **Safer releases:** a deploy, package or image that would carry a private key is stopped before it leaves.
- **ShieldNet:** a stronger guard, better alerts and a front door that is harder to get around.

## 1.9.0

- **ShieldNet watches production:** processor, memory, disk, answer times, errors, crashes and restarts, in a new panel for phone and desktop.
- **Alerts** to Slack or Discord, a health page for uptime checkers, and metrics for Prometheus, Grafana and Datadog.
- **Just say "use ShieldNet"** when you ask Claude to build a site.

## 1.8

- **ShieldNet works with far more apps:** Next.js, Fastify, Koa and other Node servers, and Python, PHP, Ruby or Go apps through a small front door.
- **Visitor counts, a guard against attacks, and a log that survives a restart.**
- **Faster, with fewer false alarms.** Claude also sees when protection is paused.

## 1.7

- **ShieldNet:** optional monitoring for your web app, with a private panel.
- **`/security launch-check`:** a security review before your app goes live.
- **`/shieldvault allow <word>`:** stops hiding a word that is not a secret.
- **Files attached with `@`** are protected too, and disguised keys are caught.

## 1.6 and earlier

- The shield bar above the chat, 12 security commands, and the first public versions.
