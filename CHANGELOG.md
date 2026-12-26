# Changelog

What changed for you in each version. To update, see [the README](README.md#update-from-the-chat).

## 1.12.8

- **Keep updated:** one press in the bar turns on Claude's own auto-update for ShieldVault, and new versions arrive by themselves. The button is there only while you have not decided, and nothing changes without your press.
- **Install steps:** how to add ShieldVault from Claude's Plugins page for all your devices, and what to do when the bar looks old.

## 1.12.7

- **The bar shows on older Claude versions again.** Since the last redesign, an older Claude refused the bar's small buttons, and the whole bar disappeared without a word. ShieldVault now draws simpler buttons there, and a plain line if even those are refused.
- **README:** what to do when you do not see the bar.
- ShieldNet: a new option, `openSetupUntil`, lets the owner choose the first sign-in without the server password for a short time. It is off unless you set it.

## 1.12.6

- **ShieldNet has its own sign-in page**, instead of the browser's password box. The first visit asks once for the server password, to show that the site is yours, and then you choose your own user name and password. There is a **Sign out** button too.
- **Forgot your password?** ShieldNet can mail an 8-digit code to the owner's address. It works once, for 10 minutes. This needs `SHIELDNET_EMAIL` and a free Resend key in `SHIELDNET_MAIL_KEY`; without them, the server password sets a new sign-in.
- The new page appears where ShieldNet keeps a history: with the `file` option, on Cloudflare, and through the hub. Elsewhere, and for `/shieldnet/metrics`, the server password works as before.
- **To get it in an app you already have**, update the plugin, then ask Claude: "Update ShieldNet in this app".

## 1.12.5

- **Asks only when it matters.** A test, a page or a lock file that merely looks as if it held a secret no longer stops your work, and neither does a service's own key going to that service's own address. ShieldVault settles these itself, tells you in a short message, and lists them in the report.
- **New: asks before a command that would wreck your computer**, such as deleting your whole home folder, erasing a disk or changing the access rights of system folders. Cleaning a project, installing and building go through as before.
- **Details shows every number in its own column**: what was hidden, put back, asked, handled and stopped, then tokens written, tokens read, from cache, API price and work time. The bar keeps its size.
- **Fixed:** a color code in a command could make a check fail and ask you for nothing.

## 1.12.4

- **Tokens, cost and working time are on the bar**, for example "142k tokens · ≈ $4.12 · 18 min". Details explains them. They are counted on your computer, from Claude Code's own record of the chat, and use no tokens themselves.
- **The thin frame is back**, and the bar is still one line. It turns yellow when something needs a look.

## 1.12.3

- **The bar above the chat is one slim line.** It is less than half as high as before and has no frame. Small flat buttons, one sentence, and the numbers in a single row under Details.
- **How it works** is back on the bar and opens the website.
- **Check this chat always answers.** If something goes wrong, it now says what, instead of staying silent.

## 1.12.2

- **Uses about a third fewer tokens.** The introduction, the skill list and the tool texts take roughly 1,400 tokens per chat instead of 2,100. Ordinary messages and steps add none.

## 1.12.1

- **The bar above the chat is small again.** Details now takes about half the height it did, a warning stays on the first line, and Paused and Off are one line.
- Clearer buttons, in one row. All-time stats, Rules, Scan again and the link to the docs moved into **Report**.
- ShieldNet on Cloudflare no longer loses a few visits, or repeats an alert, when it goes to sleep right after an alert.

## 1.12.0

- **ShieldNet works wherever your site is hosted.** Vercel, Netlify, Cloudflare Pages, GitHub Pages, or any host with your own domain. The panel opens at `/shieldnet` on your site.
- These hosts remember nothing between visits, so a small **hub** in your own free Cloudflare account does. One hub serves all your sites. If it is ever unreachable, your sites carry on.
- What each host can and cannot show is listed [in the docs](https://shieldvault-dev.pages.dev/docs/shieldnet).

## 1.11.4

- **A clearer banner.** One tidy card in your app's own colors, light or dark, with bigger text. The buttons sit in two named groups, answer the moment you press them, and move below the text in a narrow window.
- **Check this chat** is now one press away: it tells you whether Claude received any of your real values.
- **Paused or off is hard to miss:** a red card with one button that helps.
- **ShieldNet on Cloudflare sleeps while nobody visits** and wakes with the next request, so several small apps fit in the free plan. It keeps the last hour and open problems while it sleeps.
- **Types for TypeScript** apps on Cloudflare Workers.

## 1.11.3

- **Just say ShieldNet.** "Build a shop with ShieldNet", "add shield net to my site", even a misspelled one: Claude now always sets it up in your app.
- **ShieldNet works on Cloudflare Workers**, with a log that survives restarts. Your app keeps answering if ShieldNet fails.
- **Fixed:** on hosts that do not tell how much memory is in use, ShieldNet's checks and alerts did not run.
- **The website** has a one-minute film, before and after ShieldVault, and is watched by ShieldNet itself.

## 1.11.2

- **Pip thinks before it answers.** The guide on the website now understands your question, remembers what you said before, and answers in its own words from the docs.
- **Talking with Pip works in every modern browser.** Press the microphone and speak. Pip answers aloud and listens again. Press it again to interrupt.
- The [privacy page](https://shieldvault-dev.pages.dev/docs/privacy) says where your question goes. The plugin itself did not change.

## 1.11.1

- **Pip goes along with your mouse** on the website and explains the thing you point at. The × sends it back to its corner.
- **Talk with Pip:** ask by voice, hear the answer, and keep talking. On a phone, tap something to read about it.
- **Docs** are now in the top bar on phones too.
- **ShieldVault Security Skills 1.3.3:** the launch check also looks at what breaks first with many users.

## 1.11.0

- **Claude works as usual:** builds, combined commands and copies to your own server or home network run without questions.
- **Asks instead of refusing:** when a key or personal data is about to go to an outside address, you get one question that says what and where. Turning ShieldVault off and opening its vault stay closed to Claude.
- **Commits:** a secret file that Git ignores is now also noticed when it is added by force.
- **You see what was captured:** a short note appears under the step, such as "Captured 1 API key, 2 emails".
- **A calmer bar:** one plain sentence, three buttons, no overlapping words.
- **[Docs](https://shieldvault-dev.pages.dev/docs/)** on the website, and Pip, a small guide bot that answers questions by text or voice.
- **ShieldNet for busy apps:** visitor counts keep going past 100,000 a day, and a crowd can no longer hide a flood.
- **`/security launch-check`** also looks at what breaks first when many people arrive.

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
