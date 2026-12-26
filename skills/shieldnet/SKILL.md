---
name: shieldnet
description: "Add ShieldNet to a web app: production monitoring, observability and a safety net, with a password-protected panel at /shieldnet on the site. Shows visitors, traffic, errors, answer times, processor, memory and disk, records crashes, sends alerts, and refuses attacks. Use when the user says 'use ShieldNet', asks to build a website or app with ShieldNet, or asks for monitoring, observability, uptime checks, alerts, traffic, visitor counts or attack monitoring for their web app, or runs /shieldvault:shieldnet."
---
# Add ShieldNet to this app

Add it only when the user has asked for it or agreed to it. "Use ShieldNet" or "build it with ShieldNet" is a yes: set it up fully, without asking again. If they asked for monitoring or observability without naming a tool, and the project already has one (Sentry, Datadog, OpenTelemetry...), ask which they want. The app must behave exactly as before.

**A new site:** build it with what fits the job, on the host the user wants. ShieldNet runs on all of them. If the user has no wish, choose a stack with its own lasting server (Express, Next.js with `next start`, Hono on Node) or a free Cloudflare Worker: these need no hub.

1. **Find how the app is served, and pick one way.** Files are in `${CLAUDE_PLUGIN_ROOT}/shieldnet/`. Copy them unchanged with one plain `cp`, without reading them first. They are outside the project, so Claude Code may ask the user to allow the copy: say why before you run it. Every way needs `shieldnet.mjs` (in TypeScript, `shieldnet.d.mts` too).

   | App | Way |
   |---|---|
   | Express, Connect, NestJS on Express | `import { shieldnet } from './shieldnet.mjs'`, then `app.use(shieldnet(options))` before every route and body parser |
   | Plain Node | `const net = shieldnet(options)`, then `http.createServer((req, res) => net(req, res, () => app(req, res)))` |
   | Next.js, Fastify, Koa, Nuxt, SvelteKit or Astro on their own Node server | also copy `shieldnet-auto.mjs`, and start with `node --import ./shieldnet-auto.mjs <server file>`. For Next.js: `node --import ./shieldnet-auto.mjs node_modules/next/dist/bin/next start` |
   | Hono, Bun, Deno | `import { shieldnetFetch } from './shieldnet.mjs'`, then wrap the handler: `shieldnetFetch(app.fetch, options)`. Give `ip` so visitors can be counted, e.g. on Bun `ip: (req, server) => server.requestIP(req)?.address` |
   | Python, PHP, Ruby, Go or any other server | also copy `shieldnet-proxy.mjs`. It stands in front: `PORT=<public port> node shieldnet-proxy.mjs <app port>`. Bind the app to 127.0.0.1 so nobody can walk around it. Needs Node.js on that server |
   | Cloudflare Workers, also a Worker that serves static files | also copy `shieldnet-cloudflare.mjs` (in TypeScript, `shieldnet-cloudflare.d.mts` too) and follow the comment at its top: wrap the handler, export the `ShieldNet` class, add the binding and the migration. With static files, set `assets.run_worker_first` to `["/*", "!/*.js", "!/*.css", "!/*.png", ...]`, so pages and probes pass ShieldNet and pictures stay fast, and let the handler end in `env.ASSETS.fetch(request)`. An app that already has migrations gets one more, with a new tag |

   A CommonJS app loads the file with `await import('./shieldnet.mjs')` before it starts listening. Needs Node.js 20.16 or newer to save history and to see the server's health.

   Put the way into what production really runs: the `start` script, Dockerfile, Procfile or service file, not only the dev command. Copy the ShieldNet files into the image too.

   **Hosts that keep nothing running** (Vercel, Netlify, Cloudflare Pages, GitHub Pages) need the **hub**: one small Worker in the user's own free Cloudflare account, for all their sites. Follow step 2. Never move a project to another host unasked.
2. **The hub, only for those hosts.** Ask whether they already have one from an earlier site; then reuse it.
   - Make a folder `shieldnet-hub/` with `shieldnet-hub.mjs`, `shieldnet-edge.mjs`, `shieldnet-cloudflare.mjs`, `shieldnet.mjs`, and `shieldnet-hub.jsonc` saved as `wrangler.jsonc`. Keep it out of what the site publishes (`.vercelignore`, or outside the published folder). In it: `npx wrangler login`, `npx wrangler deploy`, `npx wrangler secret put SHIELDNET_PASSWORD`. The login and the password are the user's part; deploy only with their yes. The deploy prints the hub's address.
   - Then connect the site. The exact lines are in the comment at the top of `shieldnet-edge.mjs` and `shieldnet-hub.mjs`: read those two comments.

   | Host | Way | What it sees |
   |---|---|---|
   | Vercel | `shieldnet/` with `shieldnet-edge.mjs` and `shieldnet.mjs`; `proxy.js` (Next.js 16), or `middleware.js` for anything else, plain files too (never `.mjs`: Vercel skips it silently); for Next.js also `instrumentation.js`. If the project has such a file, keep its function: give it as the second argument | visitors, pages, attacks, server errors of Next.js. Vercel does not tell the answer time or result |
   | Netlify | the same folder and `netlify/edge-functions/shieldnet-guard.mjs` | everything except processor, memory and disk |
   | Cloudflare Pages | the same folder and `functions/_middleware.js`, flag `nodejs_compat`. A framework that builds its own `_worker.js` ignores `functions/`: deploy it as a Worker instead | the same as Netlify |
   | A domain of the user's own, on a host with no row above, or GitHub Pages | needs its DNS at Cloudflare, proxied (orange cloud): add the route to the hub's `wrangler.jsonc`. Nothing changes in the site. Set the route to fail open, and SSL to Full | the same as Netlify. Every file counts as a request |
   | GitHub Pages without a domain | set `ORIGIN` in the hub: its address then shows the site, protected; that is the address to share | the same, for visitors who use that address |
   | GitHub Pages, when the `github.io` address must stay | `shieldnet-page.js` on each page, the site in `SITES`, and a page `shieldnet/index.html` that forwards to `<hub>/<site>/shieldnet` | visitors, pages, speed, browser errors. It cannot refuse anybody: say so |

   - **A bought domain** (`.com`, `.ai`, any ending, any seller) needs nothing extra on Vercel, Netlify or Cloudflare Pages: use that host's row, and the panel is at `https://<domain>/shieldnet`. If you only know the domain, look up who serves it (`curl -sI https://<domain>`, `dig NS <domain>`) and find the project folder. Do not change the user's DNS yourself.
   - After the deploy, check the real address: a page 200, `/.env` 403, `/shieldnet` 401. A 404 there means the host never ran the file.
   - Give each site its own `site` name. On the host the user sets `SHIELDNET_HUB` (the hub's address) and `SHIELDNET_PASSWORD` (the same as in the hub) for production, then deploys again.
   - Cloudflare's free plan gives an account 100,000 requests a day and enough time for about one site that is busy day and night, or many quiet ones. Beyond it the sites go on without the panel until midnight UTC; only a domain with a route also needs "fail open" for that.
3. **Options.** In code, or as environment variables for the auto and proxy ways:
   - `guard: true` / `SHIELDNET_GUARD=1`: use this. It refuses only what no real visitor sends (probes for secret files, attack tools, floods) and flags the rest.
   - `file` / `SHIELDNET_FILE`: use this so a restart does not clear the history, and so a crash, or a kill for full memory, is still in the log and alerted after the restart. Choose a path outside every public folder and outside folders a dev server watches, and add it to `.gitignore`. The Cloudflare way keeps its history by itself, without this. It sleeps while nobody visits. On Cloudflare's free plan, one app with visitors day and night uses most of the account's daily share; when the share is used up, the app goes on without ShieldNet until midnight UTC, so tell a user with several busy apps about it. On hosts that wipe the disk on each deploy, it needs a lasting volume. Under PM2 or Node's cluster each process keeps its own file (`<file>.<number>`, so ignore `<file>*` in git) and its own panel numbers.
   - `trustProxy: true` / `SHIELDNET_TRUST_PROXY=1`: only when exactly one proxy or load balancer is in front of the app; ask if the code does not show it. Render, Railway, Fly.io and Heroku put one there. Without it, visitors behind a proxy cannot be counted.
   - `SHIELDNET_NAME`: the app's name in alerts.
   - Leave `block` off.
4. **Production.** If the project has a Dockerfile, compose file or host config with a health check, point it at `/shieldnet/health` (no password, answers `ok`, exists once the panel password is set). Make sure something restarts the app after a crash (`restart: unless-stopped`, systemd `Restart=always`, PM2, or the host's own setting); if nothing does, say so.
5. **Check it.** Run the app's own tests, start it, confirm that a normal page answers as before, `/.env` answers 403, and, once the password is set, `/shieldnet` answers 401 and `/shieldnet/health` answers 200. To try the password part yourself, start the app once on localhost with a made-up test password.
6. **Tell the user:**
   - **You:** set `SHIELDNET_PASSWORD` (12 or more characters) in the server's environment, on Cloudflare with `npx wrangler secret put SHIELDNET_PASSWORD`. Never ask for it in chat, choose it, or write it into code. Until it is set, the panel does not exist.
   - Then open `/shieldnet` on the site, type any user name and that password. Away from localhost it needs HTTPS.
   - **You, for alerts:** create an incoming webhook in Slack or Discord and set it as `SHIELDNET_ALERT_URL` in the same place. It is a secret too. Alerts cover server errors, slow answers, crashes, restarts, attacks, a full processor, memory or disk, and an app killed for its memory (needs `file`). Any other sudden stop is only listed in the panel, because a normal deploy looks the same. They hold no visitor data.
   - **You, for downtime:** nothing inside a server can report that the whole server is off. Add `https://<site>/shieldnet/health` to a free uptime checker.
   - With several servers, each has its own panel. To see them together, let Prometheus, Grafana or Datadog read `/shieldnet/metrics` on each one, with the panel password.
   - It checks request addresses, not form or JSON contents. It is a safety net. Never call the app unhackable or fully secure.
