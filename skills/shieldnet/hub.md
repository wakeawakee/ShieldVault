# ShieldNet on Vercel, Netlify, Cloudflare Pages, GitHub Pages and own domains

The files are in the plugin's `shieldnet/` folder, the same one that SKILL.md names. Continue with step 3 there afterwards.

Ask whether they already have one from an earlier site; then reuse it.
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
