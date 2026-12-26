// ShieldNet for hosts without a lasting server: Vercel, Netlify and Cloudflare Pages. This file runs before each page.
// It refuses attacks on the spot, tells your ShieldNet hub (shieldnet-hub.mjs) how each request went, and opens the
// hub's panel at /shieldnet on your own site. Without the hub it still refuses attacks.
//
// Next.js 16 on Vercel, proxy.js (middleware.js before Next.js 16):
//   import { shieldnetVercel } from './shieldnet/shieldnet-edge.mjs'
//   export default shieldnetVercel({ site: 'my-shop' })            // a second argument runs your own proxy function after it
//   export const config = { matcher: ['/((?!_next/|.*\\.(?:js|css|png|jpg|jpeg|webp|avif|gif|svg|ico|woff2?)$).*)'] }
// and instrumentation.js, for errors of the server:
//   import { shieldnetErrors } from './shieldnet/shieldnet-edge.mjs'
//   export const onRequestError = shieldnetErrors({ site: 'my-shop' })
//
// Anything else on Vercel, plain files too: middleware.js at the top of the project. Exactly that name: Vercel skips .mjs without a
// word. Loaded this way it works with and without "type": "module" in package.json:
//   let shieldnet
//   export default async (request, context) => {
//     shieldnet ??= (await import('./shieldnet/shieldnet-edge.mjs')).shieldnetVercel({ site: 'my-shop' })
//     return shieldnet(request, context)
//   }
//   export const config = { ... }                                   // the same as in proxy.js
//
// Netlify, netlify/edge-functions/shieldnet-guard.mjs (keep the ShieldNet files outside that folder):
//   import { shieldnetNetlify } from '../../shieldnet/shieldnet-edge.mjs'
//   export default shieldnetNetlify({ site: 'my-shop' })
//   export const config = { path: '/*', excludedPath: ['/*.js', '/*.css', '/*.png', '/*.jpg', '/*.webp', '/*.svg', '/*.ico', '/*.woff2'], onError: 'bypass' }
//
// Cloudflare Pages, functions/_middleware.js, with the compatibility flag nodejs_compat:
//   import { shieldnetPages } from '../shieldnet/shieldnet-edge.mjs'
//   export const onRequest = shieldnetPages({ site: 'my-shop' })
//
// Settings of the project, on every host: SHIELDNET_HUB, the hub's address, and SHIELDNET_PASSWORD, the same as in the
// hub. On Cloudflare Pages SHIELDNET_HUB may be a service binding to the hub as well.
import { createHmac } from 'node:crypto'
import { inspector } from './shieldnet.mjs'

const PANEL = /^\/shieldnet(?:\/(?:data|metrics|health|enter))?\/?$/
const GONE = ['content-encoding', 'content-length', 'transfer-encoding', 'connection'] // no longer true once the answer was unpacked here

/** Proves to the hub that a report comes from somebody who knows the password, without sending it. */
export const signature = password => createHmac('sha256', String(password)).update('shieldnet hub').digest('base64url')

function hubOf(site, env) {
  const hub = env('SHIELDNET_HUB'), password = env('SHIELDNET_PASSWORD')
  if (!hub || !password) return null
  const isBinding = typeof hub.fetch === 'function', base = isBinding ? 'https://hub.workers.dev' : String(hub).replace(/\/+$/, '')
  return (path, { headers, ...init }, ms) => {
    const h = new Headers(headers)
    h.set('x-shieldnet-key', signature(password)); h.set('x-shieldnet-site', encodeURIComponent(site))
    return (isBinding ? hub.fetch.bind(hub) : fetch)(base + path, { ...init, headers: h, redirect: 'manual', signal: AbortSignal.timeout(ms) })
  }
}
const report = (hub, seen) => hub('/report', { method: 'POST', body: JSON.stringify(seen) }, 5000)
  .then(r => { if (!r.ok) throw new Error(`the hub answered ${r.status}`) })
  .catch(err => console.warn('[shieldnet] could not report a request:', err.message))

/** `next` gives the site's answer, or nothing where the host does not show it. */
function guard({ site, ...options }) {
  const inspect = inspector({ guard: true, ...options })
  return async (request, { ip, env, later, next }) => {
    let hub = null, seen = null
    try {
      const { pathname, search, hostname } = new URL(request.url), h = request.headers
      hub = hubOf(site ?? hostname, env)
      if (hub && PANEL.test(pathname)) return await panel(hub, request, pathname + search, ip)
      const ua = h.get('user-agent'), { kind, refuse, refuseCode } = inspect(pathname + search, ua, ip, false)
      seen = { method: request.method, url: pathname + search, ip, ua, kind, refused: refuse, code: refuseCode, ms: 0 }
      if (refuse) {
        if (hub) later(report(hub, seen))
        return new Response(refuseCode === 429 ? 'Too many requests' : 'Request refused', { status: refuseCode })
      }
    } catch (err) { console.error('[shieldnet] skipped a request:', err?.message) } // it may never take the site down
    const start = Date.now()
    const tell = more => { if (hub && seen) later(report(hub, { ...seen, ms: Date.now() - start, ...more })) }
    try {
      const answer = await next()
      const isBlind = !answer || answer.headers.has('x-middleware-next') || answer.headers.has('x-middleware-rewrite')
      const isPage = /text\/html/i.test((isBlind ? request.headers.get('accept') : answer.headers.get('content-type')) || '')
      tell(isBlind ? { code: 0, ms: null, page: isPage } : { code: answer.status, headers: isPage ? [...answer.headers.keys()].join('\n') : null })
      return answer
    } catch (err) { tell({ code: 500 }); throw err }
  }
}

async function panel(hub, request, path, ip) {
  const headers = { 'x-shieldnet-ip': ip }
  for (const k of ['authorization', 'cookie']) if (request.headers.has(k)) headers[k] = request.headers.get(k)
  try {
    const r = await hub(path, { method: request.method === 'HEAD' ? 'GET' : request.method, headers, ...(request.method === 'POST' && { body: (await request.text()).slice(0, 4001) }) }, 10000)
    const kept = new Headers(r.headers)
    for (const k of GONE) kept.delete(k)
    return new Response(request.method === 'HEAD' ? null : r.body, { status: r.status, headers: kept })
  } catch { return new Response('The ShieldNet hub cannot be reached. Check SHIELDNET_HUB, and that the hub is running. Your site is not affected.', { status: 502 }) }
}

const nodeEnv = name => globalThis.process?.env?.[name]

/** For proxy.js or middleware.js on Vercel. `then` is your own function, if you have one. */
export function shieldnetVercel(options = {}, then) {
  const run = guard(options)
  return (request, context) => run(request, {
    ip: request.headers.get('x-real-ip') || '', // written by Vercel, never by the visitor
    env: nodeEnv,
    later: work => context?.waitUntil?.(work),
    next: async () => (await then?.(request, context)) ?? new Response(null, { headers: { 'x-middleware-next': '1' } }), // what next() of @vercel/functions returns
  })
}

/** For instrumentation.js of Next.js: the errors that Vercel does not show to the function above. */
export function shieldnetErrors({ site }) {
  return async (err, request) => {
    const hub = hubOf(site, nodeEnv)
    if (hub) await report(hub, { late: true, method: request.method, url: request.path, ip: '', code: 500 })
  }
}

export function shieldnetNetlify(options = {}) {
  const run = guard(options)
  return (request, context) => run(request, {
    ip: context.ip || '', env: name => globalThis.Netlify?.env.get(name), later: work => context.waitUntil(work), next: () => context.next(),
  })
}

export function shieldnetPages(options = {}) {
  const run = guard(options)
  return context => run(context.request, {
    ip: context.request.headers.get('cf-connecting-ip') || '', env: name => context.env[name], later: work => context.waitUntil(work), next: () => context.next(),
  })
}
