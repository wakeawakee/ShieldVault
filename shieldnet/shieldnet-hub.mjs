// The ShieldNet hub: one small Cloudflare Worker, on the free plan, for all your sites on hosts that keep nothing
// between visits. It keeps the history, sends the alerts and serves the panel. Three ways, also together:
//
// 1. Vercel, Netlify, Cloudflare Pages: shieldnet-edge.mjs on the site reports here. Panel: /shieldnet on the site.
// 2. A domain of your own whose DNS is at Cloudflare, with the site on ANY host, GitHub Pages too: add a route for it in
//    wrangler.jsonc. Every request then passes the hub first. Panel: /shieldnet on the domain.
// 3. GitHub Pages without a domain. Nothing can run there before a page, so either
//    - ORIGIN, the site's address: the hub's own address then shows the site, protected. Share that address; or
//    - SITES, a list of addresses without https://: pages with shieldnet-page.js report their visits. That counts
//      visitors, but cannot refuse anybody. Panel: <hub>/<site>/shieldnet
//
// Set up: shieldnet-hub.jsonc as wrangler.jsonc next to this file, shieldnet-edge.mjs, shieldnet-cloudflare.mjs and
// shieldnet.mjs, then `npx wrangler secret put SHIELDNET_PASSWORD` (12 or more characters) and `npx wrangler deploy`.
import { timingSafeEqual } from 'node:crypto'
import { shieldnetCloudflare } from './shieldnet-cloudflare.mjs'
import { signature } from './shieldnet-edge.mjs'

const PANEL = /^\/shieldnet(?:\/(?:data|metrics|health|enter))?\/?$/
const text = (status, body) => new Response(body, { status, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } })
const isOwn = host => /(?:\.workers\.dev|^localhost|^127\.0\.0\.1)$/.test(host) // else it is a domain with a route to here
const nameOf = address => { const u = new URL(address); return (u.host + u.pathname).replace(/\/+$/, '') }
const matches = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))

const net = shieldnetCloudflare(site, { guard: true }, (request, env) => {
  const { hostname } = new URL(request.url)
  return isOwn(hostname) ? nameOf(env.ORIGIN) : hostname
})
export const ShieldNet = net.ShieldNet

/** The site itself, wherever it is hosted. */
async function site(request, env) {
  const url = new URL(request.url)
  if (!isOwn(url.hostname)) return fetch(request) // Cloudflare sends this to the host named in the domain's DNS
  const to = new URL(env.ORIGIN), home = to.pathname.replace(/\/*$/, '/')
  if (url.pathname === '/' && home !== '/') return Response.redirect(url.origin + home, 302)
  const answer = await fetch(new Request(to.origin + url.pathname + url.search, request), { redirect: 'manual' })
  const at = answer.headers.get('location')
  if (!at?.startsWith(to.origin)) return answer
  const moved = new Response(answer.body, answer)
  moved.headers.set('location', url.origin + at.slice(to.origin.length))
  return moved
}

/** A page of a site in SITES tells that it was opened. Anybody can send this, so nothing in it is believed further than needed. */
async function seen(request, env) {
  const from = request.headers.get('origin'), body = (await request.text()).slice(0, 2000)
  let s
  try { s = JSON.parse(body) } catch { return text(400, 'Not accepted') }
  if (!env.SITES?.includes(s.site) || from !== new URL(`https://${s.site}`).origin) return text(403, 'Not accepted')
  await net.report(env, s.site, {
    open: true, method: 'GET', url: String(s.path).slice(0, 500), page: true,
    ip: request.headers.get('cf-connecting-ip') ?? '', ua: request.headers.get('user-agent'),
    code: s.code >= 200 && s.code < 500 ? Math.floor(s.code) : 200, // a stranger may not raise an alarm about server errors
    ms: s.ms >= 0 && s.ms < 600000 ? Math.round(s.ms) : null,
    fault: /^[\w.:@ -]{1,80}$/.test(s.fault) ? s.fault : '',
  })
  return text(202, 'ok')
}

/** The sign-in form of a panel, passed on; it is never longer than this. */
const passed = async request => ({ method: request.method, headers: request.headers, ...(request.method === 'POST' && { body: (await request.text()).slice(0, 4001) }) })

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), h = request.headers
    if (!isOwn(url.hostname)) return net.fetch(request, env, ctx)
    if (h.has('x-shieldnet-key')) {
      if (!(env.SHIELDNET_PASSWORD?.length >= 12)) return text(503, 'Set SHIELDNET_PASSWORD in the hub, 12 or more characters.')
      if (!matches(h.get('x-shieldnet-key'), signature(env.SHIELDNET_PASSWORD))) return text(403, 'SHIELDNET_PASSWORD is not the same here as in the hub.')
      const name = decodeURIComponent(h.get('x-shieldnet-site') ?? '').slice(0, 100)
      if (url.pathname === '/report' && request.method === 'POST') { await net.report(env, name, await request.json()); return text(202, 'ok') }
      return PANEL.test(url.pathname) ? net.ask(env, name, h.get('x-shieldnet-ip'), request.url, await passed(request)) : text(404, 'Not found')
    }
    if (url.pathname === '/seen' && request.method === 'POST') return seen(request, env)
    const named = env.SITES?.find(s => url.pathname.startsWith(`/${s}/`) && PANEL.test(url.pathname.slice(s.length + 1)))
    if (named) return net.ask(env, named, h.get('cf-connecting-ip'), url.origin + url.pathname.slice(named.length + 1) + url.search, await passed(request))
    return env.ORIGIN ? net.fetch(request, env, ctx) : text(200, 'The ShieldNet hub is running. Open /shieldnet on your site.')
  },
}
