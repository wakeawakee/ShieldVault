---
name: launch-check
description: "Review a web app's code for common security mistakes before it goes live: access rules, sign-in, input handling, uploads, payments and secrets in browser code. Also looks at what breaks first with many users. Use when the user asks whether an app is safe to launch, is ready for many users, or wants a check before going public."
---

# Launch check

This is a review only. Read the code and report; the user makes every change.

1. List what people on the internet can reach: pages, forms, incoming notifications from other services and admin areas.
2. For each one, look for these mistakes:
   - the server does not check who is asking, or does not check that the record belongs to that person;
   - user text goes into a database query or a page without being made safe first;
   - uploads have no limit on type or size;
   - a secret sits in code that is sent to the browser;
   - sign-in has no limit on attempts, or passwords are stored without strong hashing;
   - a price or an account role is accepted from the browser instead of decided on the server;
   - a payment notification is trusted without checking its signature;
   - error pages show internal details.
3. If the user expects many people, also look for what usually breaks first, and report it apart from the security findings:
   - lists without a page size, searched fields without an index, or a database question asked once per row;
   - sign-ins, uploads or counters kept inside one server, so a second server cannot be added;
   - slow work done while a visitor waits, or calls to other services without a time limit;
   - payments, orders or notifications that do harm when they arrive twice;
   - backups that were never tried out, and no way to undo a release.
   Do not promise a number of users the app can carry. Only a load test can show that.
4. Mark each finding as confirmed, with the file, the line and how it could be abused, or as something to verify. Leave out guesses.
5. Give the result first, then a short table ordered by risk, then a numbered list of recommended fixes.
6. Say what was not checked. This is a code review, not a penetration test, so never describe an app as fully secure.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Only look and advise. Do not change files, configuration or git history; the user makes every change.
