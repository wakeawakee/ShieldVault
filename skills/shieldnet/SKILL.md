---
name: shieldnet
description: "Add ShieldNet to a web app: production monitoring, observability and a safety net, with a password-protected panel at /shieldnet on the site. Shows visitors, traffic, errors, answer times, processor, memory and disk, records crashes, sends alerts, and refuses attacks. Use when the user says 'use ShieldNet', asks to build a website or app with ShieldNet, or asks for monitoring, observability, uptime checks, alerts, traffic, visitor counts or attack monitoring for their web app, or runs /shieldvault:shieldnet."
---
# Add ShieldNet to this app

Add it only when the user has asked for it or agreed to it. "Use ShieldNet" or "build it with ShieldNet" is a yes: set it up fully, without asking again. If they asked for monitoring or observability without naming a tool, and the project already has one (Sentry, Datadog, OpenTelemetry...), ask which they want. The app must behave exactly as before.

**A new site:** choose a stack with its own lasting server from the start (Express, Next.js with `next start`, Hono on Node, or FastAPI and the like behind the proxy), so ShieldNet can run in it. For a free host, Cloudflare Workers works as well. A site of plain files works too: serve its folder with a small Express server (`express.static`) and add ShieldNet to that. Tell the user it then needs a host that runs a server or a container, such as a VPS, Render, Railway or Fly.io.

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

   **Where it can't work:** serverless hosting (Vercel, Netlify, and Cloudflare Pages without a Worker) and static hosting (GitHub Pages), where there is no lasting process to count in. If the project already lives there, say so and offer the choice: move to a host that runs a server or to Cloudflare Workers, or go without. Do not move it unasked, and do not improvise a port.
2. **Options.** In code, or as environment variables for the auto and proxy ways:
   - `guard: true` / `SHIELDNET_GUARD=1`: use this. It refuses only what no real visitor sends (probes for secret files, attack tools, floods) and flags the rest.
   - `file` / `SHIELDNET_FILE`: use this so a restart does not clear the history, and so a crash, or a kill for full memory, is still in the log and alerted after the restart. Choose a path outside every public folder and outside folders a dev server watches, and add it to `.gitignore`. The Cloudflare way keeps its history by itself, without this. It sleeps while nobody visits. On Cloudflare's free plan, one app with visitors day and night uses most of the account's daily share; when the share is used up, the app goes on without ShieldNet until midnight UTC, so tell a user with several busy apps about it. On hosts that wipe the disk on each deploy, it needs a lasting volume. Under PM2 or Node's cluster each process keeps its own file (`<file>.<number>`, so ignore `<file>*` in git) and its own panel numbers.
   - `trustProxy: true` / `SHIELDNET_TRUST_PROXY=1`: only when exactly one proxy or load balancer is in front of the app; ask if the code does not show it. Render, Railway, Fly.io and Heroku put one there. Without it, visitors behind a proxy cannot be counted.
   - `SHIELDNET_NAME`: the app's name in alerts.
   - Leave `block` off.
3. **Production.** If the project has a Dockerfile, compose file or host config with a health check, point it at `/shieldnet/health` (no password, answers `ok`, exists once the panel password is set). Make sure something restarts the app after a crash (`restart: unless-stopped`, systemd `Restart=always`, PM2, or the host's own setting); if nothing does, say so.
4. **Check it.** Run the app's own tests, start it, confirm that a normal page answers as before, `/.env` answers 403, and, once the password is set, `/shieldnet` answers 401 and `/shieldnet/health` answers 200. To try the password part yourself, start the app once on localhost with a made-up test password.
5. **Tell the user:**
   - **You:** set `SHIELDNET_PASSWORD` (12 or more characters) in the server's environment, on Cloudflare with `npx wrangler secret put SHIELDNET_PASSWORD`. Never ask for it in chat, choose it, or write it into code. Until it is set, the panel does not exist.
   - Then open `/shieldnet` on the site, type any user name and that password. Away from localhost it needs HTTPS.
   - **You, for alerts:** create an incoming webhook in Slack or Discord and set it as `SHIELDNET_ALERT_URL` in the same place. It is a secret too. Alerts cover server errors, slow answers, crashes, restarts, attacks, a full processor, memory or disk, and an app killed for its memory (needs `file`). Any other sudden stop is only listed in the panel, because a normal deploy looks the same. They hold no visitor data.
   - **You, for downtime:** nothing inside a server can report that the whole server is off. Add `https://<site>/shieldnet/health` to a free uptime checker.
   - With several servers, each has its own panel. To see them together, let Prometheus, Grafana or Datadog read `/shieldnet/metrics` on each one, with the panel password.
   - It checks request addresses, not form or JSON contents. It is a safety net. Never call the app unhackable or fully secure.
