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
const DONE = 'https://shieldnet.internal/' // only this file can call this address
const GO = 'x-shieldnet-go'

/** `app` gets (request, env, ctx), as in `export default { fetch: app }`. */
export function shieldnetCloudflare(app, options = {}) {
  class ShieldNet {
    constructor(state, env) {
      const more = typeof options === 'function' ? options(env) : options
      this.state = state
      this.file = more.file ?? '/tmp/shieldnet.json'
      this.open = new Map() // requests the app is working on
      state.blockConcurrencyWhile(async () => {
        // Files here last only as long as this object runs, so the log is kept in its storage as well.
        const log = await state.storage.get('log')
        if (log) fs.writeFileSync(this.file, log)
        const working = (_, id, go) => new Promise(done => { this.open.set(id, { done, at: Date.now() }); go() })
        this.net = shieldnetFetch(working, { password: env.SHIELDNET_PASSWORD, alert: env.SHIELDNET_ALERT_URL, ip: r => r.headers.get('cf-connecting-ip'), ...more, file: this.file, sleeps: true })
      })
    }

    plan() { this.timer ??= setTimeout(() => this.beat().catch(err => console.error('[shieldnet] could not store the log:', err?.message)), BEAT) }

    async fetch(request) {
      this.plan()
      if (request.url.startsWith(DONE)) {
        const [, id, status] = new URL(request.url).pathname.split('/')
        this.finish(id, Number(status), request.headers)
        return new Response(null)
      }
      const id = crypto.randomUUID()
      // Either ShieldNet answers itself (a refusal, the panel), or the app may go on.
      return new Promise((answer, fail) => { this.net(request, id, () => answer(new Response(null, { headers: { [GO]: id } }))).then(answer, fail) })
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

  // shortcut: one object takes about 1,000 requests a second; the app answers the rest without ShieldNet, use several objects then
  async function fetch(request, env, ctx) {
    let id = null, net = null
    try {
      net = env.SHIELDNET.get(env.SHIELDNET.idFromName('website'))
      const answer = await net.fetch(new Request(request.url, { method: request.method, headers: request.headers }))
      id = answer.headers.get(GO)
      if (!id) return answer
    } catch (err) { console.error('[shieldnet] answering without it:', err?.message) } // it may never take the app down
    const tell = (status, headers) => { if (id) ctx.waitUntil(net.fetch(new Request(`${DONE}${id}/${status}`, { headers })).catch(() => {})) }
    try {
      const response = await app(request, env, ctx)
      tell(response.status, response.headers)
      return response
    } catch (err) { tell(500); throw err }
  }
  return { ShieldNet, fetch }
}
