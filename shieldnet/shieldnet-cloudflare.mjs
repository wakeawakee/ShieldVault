// ShieldNet for Cloudflare Workers. Workers keep nothing between visits, so ShieldNet lives in one Durable Object:
// a program with its own storage, which wakes with a request and sleeps again when nobody visits. Works on the
// free plan. Your app runs where it always did: ShieldNet looks at the address and headers of each request first, and hears afterwards how it went.
//
//   import { shieldnetCloudflare } from './shieldnet-cloudflare.mjs'
//   const net = shieldnetCloudflare(app.fetch, { guard: true, name: 'My shop' })
//   export const ShieldNet = net.ShieldNet
//   export default { fetch: net.fetch }
//
// wrangler.jsonc: "compatibility_flags": ["nodejs_compat"],
//   "durable_objects": { "bindings": [{ "name": "SHIELDNET", "class_name": "ShieldNet" }] },
//   "migrations": [{ "tag": "shieldnet", "new_sqlite_classes": ["ShieldNet"] }]
//
// The options are those of shieldnet.mjs, or a function that makes them from `env`.
import fs from 'node:fs'
import { shieldnetFetch } from './shieldnet.mjs'

const BEAT = 10000 // how soon a request is stored. Then no timer is left, and Cloudflare puts it to sleep: awake all day would use most of the free plan
const LOST = 300000 // no word about a request for this long: the visitor left, or the Worker was stopped
const DONE = 'https://shieldnet.internal/' // only the Worker itself can call this address
const GO = 'x-shieldnet-go', SITE = 'x-shieldnet-site', IP = 'x-shieldnet-ip'

/** `app` gets (request, env, ctx), as in `export default { fetch: app }`. `site` names the log a request belongs to: each has a panel of its own. */
export function shieldnetCloudflare(app, options = {}, site = () => 'website') {
  class ShieldNet {
    constructor(state, env) {
      const more = typeof options === 'function' ? options(env) : options
      this.state = state
      this.file = more.file ?? `/tmp/shieldnet-${crypto.randomUUID()}.json` // the logs of two sites may run side by side, and may never mix
      this.open = new Map() // requests the app is working on
      state.blockConcurrencyWhile(async () => {
        // Files here last only as long as this object runs, so the log is kept in its storage as well.
        const log = await state.storage.get('log')
        if (log) fs.writeFileSync(this.file, log)
        const working = (_, id, go) => new Promise(done => { this.open.set(id, { done, at: Date.now() }); go() })
        this.options = { password: env.SHIELDNET_PASSWORD, email: env.SHIELDNET_EMAIL, mailKey: env.SHIELDNET_MAIL_KEY, mailFrom: env.SHIELDNET_MAIL_FROM, alert: env.SHIELDNET_ALERT_URL, ip: r => r.headers.get(IP), ...more, file: this.file, sleeps: true }
        this.net = shieldnetFetch(working, this.options)
        if (!more.file) fs.rmSync(this.file, { force: true }) // it is read by now
      })
    }

    plan() { this.timer ??= setTimeout(() => this.beat().catch(err => console.error('[shieldnet] could not store the log:', err?.message)), BEAT) }

    async fetch(request) {
      this.plan()
      this.options.name ??= request.headers.get(SITE)
      if (request.url === DONE + 'report') { this.report(await request.json()); return new Response(null) }
      if (request.url.startsWith(DONE)) {
        const [, id, status] = new URL(request.url).pathname.split('/')
        this.finish(id, Number(status), request.headers)
        return new Response(null)
      }
      const id = crypto.randomUUID()
      // Either ShieldNet answers itself (a refusal, the panel), or the app may go on.
      return new Promise((answer, fail) => { this.net(request, id, () => answer(new Response(null, { headers: { [GO]: id } }))).then(answer, fail) })
    }

    /** What another host saw (shieldnet-edge.mjs), or a page itself (`open`: anybody can send that, so it is judged here). */
    report({ open, fault, ...seen }) {
      if (open) {
        const { kind, refuse, refuseCode } = this.net.inspect(seen.url, seen.ua, seen.ip, false)
        if (refuse && refuseCode === 429) return
        if (fault) return this.net.note(`Error in a visitor's browser: ${fault}`, { alert: false, once: true })
        seen.kind = kind
      }
      this.net.record({ ...seen, who: seen.ip })
    }

    finish(id, status, headers) {
      this.open.get(id)?.done(new Response(null, { status: status >= 200 && status < 600 ? status : 200, headers }))
      this.open.delete(id)
    }

    async beat() {
      this.timer = null
      for (const [id, { at }] of this.open) if (at < Date.now() - LOST) this.finish(id, 499)
      const { log, again } = this.net.tick()
      if (again || this.open.size) this.plan()
      // shortcut: one stored value holds 2 MB, enough for about 100,000 visitors a day; split it for a busier site
      if (log) await this.state.storage.put('log', log)
    }
  }

  /** Asks the object of one site. Its two headers are always set here, so a visitor cannot make them up. */
  function ask(env, name, ip, url, init) {
    const headers = new Headers(init.headers)
    headers.set(SITE, encodeURIComponent(name).replace(/%2F/g, '/')); headers.set(IP, ip ?? '')
    return env.SHIELDNET.get(env.SHIELDNET.idFromName(name)).fetch(new Request(url, { ...init, headers, redirect: 'manual' }))
  }

  // shortcut: one object takes about 1,000 requests a second; the app answers the rest without ShieldNet, use several objects then
  async function fetch(request, env, ctx) {
    let id = null
    const name = site(request, env), ip = request.headers.get('cf-connecting-ip')
    try {
      // Only the sign-in form of the panel is read here; every other body goes to the app alone.
      const base = String((typeof options === 'function' ? options(env) : options).path ?? '/shieldnet').replace(/^\/+|\/+$/g, '')
      const isForm = request.method === 'POST' && new URL(request.url).pathname.replace(/\/$/, '') === `/${base}/enter` && Number(request.headers.get('content-length') ?? 1e9) <= 4000
      const answer = await ask(env, name, ip, request.url, { method: request.method, headers: request.headers, ...(isForm && { body: await request.clone().text() }) })
      id = answer.headers.get(GO)
      if (!id) return answer
    } catch (err) { console.error('[shieldnet] answering without it:', err?.message) } // it may never take the app down
    const tell = (status, headers) => { if (id) ctx.waitUntil(ask(env, name, ip, `${DONE}${id}/${status}`, { headers }).catch(() => {})) }
    try {
      const response = await app(request, env, ctx)
      tell(response.status, response.headers)
      return response
    } catch (err) { tell(500); throw err }
  }
  return { ShieldNet, fetch, ask, report: (env, name, seen) => ask(env, name, '', DONE + 'report', { method: 'POST', body: JSON.stringify(seen) }) }
}
