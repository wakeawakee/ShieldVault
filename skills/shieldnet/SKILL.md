---
name: shieldnet
description: "Add ShieldNet to a web app: a safety net that counts visitors, logs traffic, flags and refuses attacks, and gives the owner a password-protected panel at /shieldnet. Use when the user asks to add ShieldNet, a traffic or activity panel, visitor counts, or attack monitoring to their app, or runs /shieldvault:shieldnet."
---
# Add ShieldNet to this app

Add it only when the user has asked for it or agreed to it. The app must behave exactly as before.

1. **Find how the app is served, and pick one way.** Files are in `${CLAUDE_PLUGIN_ROOT}/shieldnet/`. Copy them unchanged with one plain `cp`, without reading them first. They are outside the project, so Claude Code may ask the user to allow the copy: say why before you run it. Every way needs `shieldnet.mjs` (in TypeScript, `shieldnet.d.mts` too).

   | App | Way |
   |---|---|
   | Express, Connect, NestJS on Express | `import { shieldnet } from './shieldnet.mjs'`, then `app.use(shieldnet(options))` before every route and body parser |
   | Plain Node | `const net = shieldnet(options)`, then `http.createServer((req, res) => net(req, res, () => app(req, res)))` |
   | Next.js, Fastify, Koa, Nuxt, SvelteKit or Astro on their own Node server | also copy `shieldnet-auto.mjs`, and start with `node --import ./shieldnet-auto.mjs <server file>`. For Next.js: `node --import ./shieldnet-auto.mjs node_modules/next/dist/bin/next start` |
   | Hono, Bun, Deno | `import { shieldnetFetch } from './shieldnet.mjs'`, then wrap the handler: `shieldnetFetch(app.fetch, options)`. Give `ip` so visitors can be counted, e.g. on Bun `ip: (req, server) => server.requestIP(req)?.address` |
   | Python, PHP, Ruby, Go or any other server | also copy `shieldnet-proxy.mjs`. It stands in front: `PORT=<public port> node shieldnet-proxy.mjs <app port>`. Bind the app to 127.0.0.1 so nobody can walk around it. Needs Node.js on that server |

   A CommonJS app loads the file with `await import('./shieldnet.mjs')` before it starts listening. Needs Node.js 20.16 or newer to save history.

   **Where it can't work:** a static site with no server of its own (GitHub Pages), and serverless hosting (Vercel, Netlify and Cloudflare functions), where there is no lasting process to count in. Say so and stop. Do not improvise a port.
2. **Options.** In code, or as environment variables for the auto and proxy ways:
   - `guard: true` / `SHIELDNET_GUARD=1`: use this. It refuses only what no real visitor sends (probes for secret files, attack tools, floods) and flags the rest.
   - `file` / `SHIELDNET_FILE`: use this so a restart does not clear the history. Choose a path outside every public folder and outside folders a dev server watches, and add it to `.gitignore`. One server process per file. On hosts that wipe the disk on each deploy, it needs a lasting volume.
   - `trustProxy: true` / `SHIELDNET_TRUST_PROXY=1`: only when exactly one proxy or load balancer is in front of the app; ask if the code does not show it. Without it, visitors behind a proxy cannot be counted.
   - Leave `block` off.
3. **Check it.** Run the app's own tests, start it, confirm that a normal page answers as before, `/.env` answers 403, and `/shieldnet` answers 401 (once the password is set).
4. **Tell the user:**
   - **You:** set `SHIELDNET_PASSWORD` (12 or more characters) in the server's environment. Never ask for it in chat, choose it, or write it into code. Until it is set, the panel does not exist.
   - Then open `/shieldnet` on the site, type any user name and that password. Away from localhost it needs HTTPS.
   - It watches as long as the app is running. It does not send alerts, and it cannot see anything while the app is down.
   - It checks request addresses, not form or JSON contents. It is a safety net. Never call the app unhackable or fully secure.
