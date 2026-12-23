# ShieldNet

A safety net for web apps you build with Claude Code, with a private panel at `/shieldnet` on your own site. One file, no dependencies, and nothing is sent anywhere.

## Add it

Ask Claude: **"Add ShieldNet to this app"**, or run `/security shieldnet`. Claude copies one file into your project and adds two lines.

By hand, copy `shieldnet/shieldnet.mjs` from this repository, then:

```js
// Express or Connect: put it before your routes
import { shieldnet } from './shieldnet.mjs'
app.use(shieldnet())
```

```js
// Plain Node
const net = shieldnet()
http.createServer((req, res) => net(req, res, () => app(req, res)))
```

```js
// Hono, Bun, Deno and other Request/Response servers
import { shieldnetFetch } from './shieldnet.mjs'
export default { fetch: shieldnetFetch(app.fetch) }
```

## Open the panel

1. Set `SHIELDNET_PASSWORD` on your server to a password of 12 or more characters. Without it the panel does not exist.
2. Restart the app and open `https://your-site/shieldnet`.
3. Type anything as the user name, and your password.

Away from your own computer the panel opens only over HTTPS. Ten wrong passwords lock that visitor out for 15 minutes.

## What it shows

Requests per minute, answers and errors, busiest pages, suspicious requests by kind, missing security headers, and a log you can filter and download.

## Options

| Option | Default | What it does |
|---|---|---|
| `block` | `false` | `true` refuses requests that look like attacks. Watch for a few days first, to be sure your real visitors are never flagged. |
| `trustProxy` | `false` | Set to `true` when exactly one proxy or load balancer is in front of your app. Otherwise every visitor looks the same. |
| `maxPerMinute` | off | Flags a visitor above this number of requests a minute. With `block`, refuses them. Needs a correct `trustProxy`. |
| `path` | `/shieldnet` | Where the panel lives. |

## Privacy

The log leaves out query values, form contents, cookies and headers. Email addresses and long codes in page addresses are hidden, and the last part of each visitor's IP address is removed. The log stays in your server's memory. Your own privacy notice should still mention that you keep a security log.

## Limits

- It checks the address of each request, not form or JSON contents. It is a safety net, not a full firewall, and it cannot make an app unhackable.
- A restart clears the log, and each server instance keeps its own. Serverless hosts, where instances come and go, will show only part of the traffic.
- Next.js, Fastify and Python apps are not supported yet.
- If ShieldNet itself hits an error, it steps aside and your app keeps working.
