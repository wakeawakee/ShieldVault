---
name: shieldnet
description: "Add ShieldNet to a web app: a safety net that logs traffic, flags attacks and gives the owner a password-protected panel at /shieldnet. Use when the user asks to add ShieldNet, a traffic or activity panel, or attack monitoring to their app, or runs /shieldvault:shieldnet."
---
# Add ShieldNet to this app

Add it only when the user has asked for it or agreed to it. The app must behave exactly as before.

1. **Check the server.** Supported: Express, Connect, plain Node `http`, and servers built on Request/Response (Hono, Bun, Deno). For Next.js, Fastify, Python or a static site, say it is not supported yet and stop. Do not improvise a port.
2. **Copy the file** `${CLAUDE_PLUGIN_ROOT}/shieldnet/shieldnet.mjs` next to the server entry file, unchanged. In a TypeScript project copy `shieldnet.d.mts` too.
3. **Add it before every route and body parser:**
   - Express/Connect: `import { shieldnet } from './shieldnet.mjs'`, then `app.use(shieldnet())`
   - Plain Node: `const net = shieldnet()`, then `http.createServer((req, res) => net(req, res, () => app(req, res)))`
   - Request/Response: `import { shieldnetFetch } from './shieldnet.mjs'`, then wrap the fetch handler: `shieldnetFetch(app.fetch)`
   - A CommonJS app loads it with `await import('./shieldnet.mjs')` before it starts listening.
4. **Options.** Leave `block` off. Use `{ trustProxy: true }` only when exactly one proxy or load balancer is in front of the app; ask if the code does not show it.
5. **Check it.** Run the app's own tests, start it, and confirm that a normal page answers as before.
6. **Tell the user:**
   - **You:** set `SHIELDNET_PASSWORD` (12 or more characters) in the server's environment. Never ask for it in chat, choose it, or write it into code. Until it is set, the panel does not exist.
   - Then open `/shieldnet` on the site. Away from localhost it needs HTTPS.
   - It only watches. After a few days without false flags they can turn on `{ block: true }`.
   - It checks request addresses, not form or JSON contents; the log is in memory and clears on restart. It is a safety net. Never call the app unhackable or fully secure.
