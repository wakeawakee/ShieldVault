---
name: ai-safety
description: "Review an app's AI features for prompt injection, data exposure and unsafe actions. Use when the user has added a chatbot, an assistant or an agent to their app and asks whether it can be tricked, can leak data or is safe to release."
---

# AI feature safety

This is a review only. Read the code and report; the user makes every change.

1. Find where the app sends text to an AI model and what goes in: instructions, user messages, documents, web pages, search results and customer records.
2. Mark which of those an outsider can write. Treat all of it as untrusted.
3. Look for these risks:
   - untrusted text can reach a model that also holds private data and can send something out;
   - the model can act, such as sending a message, paying or deleting, without the server checking that this user may do it;
   - an action that cannot be undone has no confirmation from a person;
   - one customer's data can appear in another customer's answer;
   - secrets are placed in the instructions given to the model;
   - the model's answer is shown as page code, run as a program or used in a database query without being made safe;
   - there is no limit on use, so a stranger can run up the bill.
4. For each finding, give the file, the line and a short story of how it could be abused.
5. Recommend fixes in order of risk. Prefer limits the server enforces over better instructions, because instructions alone can be talked around.

## Rules for every step

- Never print, quote or summarise a secret value: no keys, passwords, tokens, connection strings, card or ID numbers, not even partly. Report only the key name, the file and line, the kind of secret and its length.
- Search in ways that return file names, key names or counts, never the matching text. Do not open a file that holds secrets.
- If a value does reach the conversation by accident, say so plainly and recommend rotating it (the rotate skill).
- Only look and advise. Do not change files, configuration or git history; the user makes every change.
