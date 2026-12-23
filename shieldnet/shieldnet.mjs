// ShieldNet: a safety net for web apps, with a private traffic panel at /shieldnet.
// One file, no dependencies, nothing leaves your server. Part of ShieldVault (MIT).
//
//   Express / Connect:  app.use(shieldnet())            // before your routes
//   Plain Node:         const net = shieldnet()
//                       http.createServer((req, res) => net(req, res, () => app(req, res)))
//   Hono, Bun, Deno:    export default { fetch: shieldnetFetch(app.fetch) }
//
// The panel exists only when SHIELDNET_PASSWORD (12+ characters) is set on the server.
// By default ShieldNet only watches. { block: true } also refuses requests that look like attacks.
// It keeps no query values, bodies, cookies or full IP addresses in its log. Logs live in memory:
// they start empty after a restart, and each server instance has its own.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'

const RECENT = 300
const FLAGGED = 200
const MAX_KEYS = 500 // cap on the counters, so odd traffic cannot fill the memory
const MIN_LENGTH = 12

const RULES = [
  ['Path traversal', /(?:^|[\\/=])\.\.(?:[\\/]|$)|\/etc\/(?:passwd|shadow)\b/i],
  ['Secret file probe', /\/\.(?:env|git|aws|ssh|svn|npmrc|htpasswd|DS_Store)(?:[./?]|$)|\/(?:id_rsa|wp-config\.php|web\.config)\b/i],
  ['Scanner probe', /\/(?:wp-login\.php|wp-admin|xmlrpc\.php|phpmyadmin|cgi-bin|vendor\/phpunit|boaform|HNAP1|actuator\/(?:env|heapdump))\b/i],
  ['SQL injection', /\bunion\s+(?:all\s+)?select\b|['"]\s*(?:or|and)\s+['"]?\w+['"]?\s*=\s*['"]?\w|;\s*(?:drop|truncate|alter)\s+table\b|\b(?:pg_sleep|benchmark)\s*\(|\bwaitfor\s+delay\b/i],
  ['Script injection', /<\s*script\b|<[^>]+\son(?:error|load|click|mouseover)\s*=|javascript:\s*\S/i],
  ['Command injection', /\$\{jndi:|(?:;|\|\||&&|\||`|\$\()\s*(?:cat|wget|curl|bash|sh|nc|powershell)\s+\S/i],
]
const SCANNER_UA = /\b(?:sqlmap|nikto|nuclei|masscan|zgrab|dirbuster|gobuster|wpscan|acunetix|nessus)\b/i
const WANTED_HEADERS = ['strict-transport-security', 'content-security-policy', 'x-content-type-options', 'referrer-policy']

const digest = s => createHash('sha256').update(String(s)).digest()

function decode(s) {
  let out = s
  for (let i = 0; i < 2; i++) {
    try { const d = decodeURIComponent(out.replace(/\+/g, ' ')); if (d === out) break; out = d } catch { break }
  }
  return out
}

/** Path for the log: query values, emails and long random segments (reset links, ids) are left out. */
function safePath(url) {
  const [path, query] = url.split('?', 2)
  const p = path.split('/').map(s => (/@|%40/i.test(s) || /^(?=.*\d)[\w.~%-]{16,}$/.test(s) || s.length > 60 ? ':hidden' : s)).join('/').slice(0, 160)
  if (!query) return p
  const names = query.split('&').slice(0, 6).map(kv => kv.split('=')[0]).map(k => (/^[\w.[\]-]{1,30}$/.test(k) ? k : '?'))
  return `${p}?${names.join('&')}`
}

/** 203.0.113.77 -> 203.0.113.x */
function maskIp(ip) {
  const s = String(ip || '').replace(/^::ffff:/, '')
  if (/^\d+\.\d+\.\d+\.\d+$/.test(s)) return s.replace(/\d+$/, 'x')
  return s.includes(':') ? `${s.split(':').slice(0, 3).join(':')}:x` : 'unknown'
}

function bump(map, key) {
  if (map.has(key) || map.size < MAX_KEYS) map.set(key, (map.get(key) || 0) + 1)
}

function createCore(options = {}) {
  const base = '/' + String(options.path ?? '/shieldnet').replace(/^\/+|\/+$/g, '')
  const phrase = String(options.password ?? globalThis.process?.env?.SHIELDNET_PASSWORD ?? '')
  const panelOn = phrase.length >= MIN_LENGTH
  if (!panelOn) console.warn(`[shieldnet] watching, but the panel at ${base} is off: set SHIELDNET_PASSWORD to ${MIN_LENGTH} or more characters.`)
  const expected = digest(phrase)
  const started = Date.now()
  const totals = { requests: 0, flagged: 0, refused: 0, errors: 0 }
  const status = { '2xx': 0, '3xx': 0, '4xx': 0, '5xx': 0 }
  const recent = [], flagged = []
  const paths = new Map(), kinds = new Map(), minutes = new Map(), failures = new Map(), rate = new Map()
  let headersMissing = null

  const push = (list, item, max) => { list.push(item); if (list.length > max) list.shift() }

  function inspect(url, ua, ip) {
    const text = decode(url.slice(0, 4000))
    let kind = RULES.find(([, re]) => re.test(text))?.[0] ?? (SCANNER_UA.test(ua || '') ? 'Scanning tool' : '')
    let code = 403
    if (!kind && options.maxPerMinute) {
      const key = `${Math.floor(Date.now() / 60000)}|${ip}`
      if (rate.size >= 10000) rate.clear()
      const n = (rate.get(key) || 0) + 1
      rate.set(key, n)
      if (n > options.maxPerMinute) { kind = 'Too many requests'; code = 429 }
    }
    return { kind, refuse: !!kind && options.block === true, refuseCode: code }
  }

  function record({ method, url, ip, code, ms, kind, refused, headers }) {
    const now = Date.now()
    const item = { at: now, method: String(method).slice(0, 10), path: safePath(url), ip: maskIp(ip), code, ms: Math.round(ms), kind: kind || '', refused: !!refused }
    totals.requests++
    if (code >= 500) totals.errors++
    const cls = `${Math.floor(code / 100)}xx`
    if (cls in status) status[cls]++
    bump(paths, item.path.split('?')[0])
    const minute = Math.floor(now / 60000)
    const m = minutes.get(minute) || { n: 0, bad: 0 }
    m.n++
    if (kind) m.bad++
    minutes.set(minute, m)
    if (minutes.size > 60) for (const k of minutes.keys()) if (k <= minute - 60) minutes.delete(k)
    push(recent, item, RECENT)
    if (kind) { totals.flagged++; if (refused) totals.refused++; bump(kinds, kind); push(flagged, item, FLAGGED) }
    if (headers && code < 300) headersMissing = WANTED_HEADERS.filter(name => !headers.includes(name))
  }

  function data() {
    const minute = Math.floor(Date.now() / 60000)
    return {
      started, now: Date.now(), mode: options.block === true ? 'refusing attacks' : 'watching only', totals, status,
      minutes: Array.from({ length: 60 }, (_, i) => ({ at: (minute - 59 + i) * 60000, ...(minutes.get(minute - 59 + i) || { n: 0, bad: 0 }) })),
      paths: [...paths].sort((a, b) => b[1] - a[1]).slice(0, 10), kinds: [...kinds].sort((a, b) => b[1] - a[1]),
      headersMissing, recent: recent.slice().reverse(), flagged: flagged.slice().reverse(),
    }
  }

  /** Answer for the panel, or null when this request belongs to the app. */
  function panel({ method, url, ip, auth, secure }) {
    const path = url.split('?')[0].replace(/\/$/, '')
    if (!panelOn || (path !== base && path !== `${base}/data`)) return null
    const common = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex', 'x-frame-options': 'DENY' }
    const plain = (code, body, extra) => ({ code, body, headers: { ...common, 'content-type': 'text/plain; charset=utf-8', ...extra } })
    if (method !== 'GET') return plain(405, 'Method not allowed')
    if (!secure) return plain(403, 'Open this panel over HTTPS, so the password is not sent in the clear.')
    const f = failures.get(ip)
    if (f && f.until < Date.now()) failures.delete(ip)
    else if (f && f.n >= 10) return plain(429, 'Too many wrong passwords. Try again in 15 minutes.', { 'retry-after': '900' })
    const given = /^Basic (.+)$/i.exec(auth || '')?.[1]
    const typed = given ? Buffer.from(given, 'base64').toString('utf8').replace(/^[^:]*:/, '') : ''
    if (!given || !timingSafeEqual(digest(typed), expected)) {
      if (given) {
        if (failures.size >= 10000) failures.clear()
        failures.set(ip, { n: (failures.get(ip)?.n || 0) + 1, until: Date.now() + 15 * 60000 })
        record({ method, url: base, ip, code: 401, ms: 0, kind: 'Wrong panel password' })
      }
      return plain(401, 'Password needed.', { 'www-authenticate': 'Basic realm="ShieldNet", charset="UTF-8"' })
    }
    failures.delete(ip)
    if (path !== base) return { code: 200, body: JSON.stringify(data()), headers: { ...common, 'content-type': 'application/json; charset=utf-8' } }
    const nonce = randomBytes(16).toString('base64')
    return { code: 200, body: page(base, nonce), headers: { ...common, 'content-type': 'text/html; charset=utf-8', 'content-security-policy': `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; connect-src 'self'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` } }
  }

  return { inspect, record, panel }
}

const lastHop = v => String(v || '').split(',').pop().trim()
const isLoopback = ip => /^(?:::1$|(?:::ffff:)?127\.)/.test(ip || '')
const refusal = code => (code === 429 ? 'Too many requests' : 'Request refused')

/** Middleware for Express, Connect and plain Node servers. Options: see shieldnet.d.mts. */
export function shieldnet(options = {}) {
  const core = createCore(options)
  return function shieldnetMiddleware(req, res, next) {
    let done = false
    // A fault in ShieldNet must never take the app down: anything unexpected falls through to next().
    try {
      const start = performance.now()
      const url = req.originalUrl || req.url || '/'
      const h = req.headers
      const peer = req.socket?.remoteAddress || ''
      const ip = (options.trustProxy && lastHop(h['x-forwarded-for'])) || peer
      const secure = !!req.socket?.encrypted || /^https/.test(h['x-forwarded-proto'] || '') || (isLoopback(peer) && !h['x-forwarded-for'])
      const reply = (code, headers, body) => { done = true; res.writeHead(code, headers); res.end(body) }
      const own = core.panel({ method: req.method, url, ip, auth: h.authorization, secure })
      if (own) reply(own.code, own.headers, own.body)
      else {
        const verdict = core.inspect(url, h['user-agent'], ip)
        let logged = false
        const log = () => {
          if (logged) return
          logged = true
          try {
            const sent = String(res._header || '').toLowerCase()
            core.record({ method: req.method, url, ip, code: res.headersSent ? res.statusCode : 499, ms: performance.now() - start, kind: verdict.kind, refused: verdict.refuse, headers: sent.includes('text/html') ? sent : null })
          } catch { /* the log is best effort */ }
        }
        res.once('finish', log)
        res.once('close', log)
        if (verdict.refuse) reply(verdict.refuseCode, { 'content-type': 'text/plain; charset=utf-8' }, refusal(verdict.refuseCode))
      }
    } catch (err) { console.error('[shieldnet] skipped a request:', err?.message) }
    if (!done) next()
  }
}

/** The same for servers built on Request and Response (Hono, Bun, Deno). */
export function shieldnetFetch(handler, options = {}) {
  const core = createCore(options)
  return async function shieldnetHandler(request, ...rest) {
    const start = performance.now()
    let own = null, info = null
    try {
      const u = new URL(request.url)
      const h = request.headers
      const url = u.pathname + u.search
      const ip = (options.trustProxy && lastHop(h.get('x-forwarded-for'))) || 'unknown'
      const secure = u.protocol === 'https:' || /^https/.test(h.get('x-forwarded-proto') || '') || /^(?:localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname)
      own = core.panel({ method: request.method, url, ip, auth: h.get('authorization'), secure })
      if (!own) info = { method: request.method, url, ip, ...core.inspect(url, h.get('user-agent'), ip) }
    } catch (err) { console.error('[shieldnet] skipped a request:', err?.message) }
    if (own) return new Response(own.body, { status: own.code, headers: own.headers })
    const log = (code, headers) => {
      try { if (info) core.record({ ...info, code, ms: performance.now() - start, refused: info.refuse, headers }) } catch { /* best effort */ }
    }
    if (info?.refuse) { log(info.refuseCode, null); return new Response(refusal(info.refuseCode), { status: info.refuseCode }) }
    try {
      const response = await handler(request, ...rest)
      log(response?.status ?? 200, /text\/html/i.test(response?.headers?.get('content-type') || '') ? [...response.headers.keys()].join('\n') : null)
      return response
    } catch (err) { log(500, null); throw err }
  }
}

// ---- the panel -------------------------------------------------------------
// Everything from a request is drawn with textContent, never as HTML.
function page(base, nonce) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ShieldNet</title>
<style nonce="${nonce}">
:root{color-scheme:light dark;--bg:#faf9f5;--card:#fff;--ink:#191919;--dim:#666;--line:#e6e4dc;--ok:#257de0;--bad:#d13438;--brand:#b8532f}
@media(prefers-color-scheme:dark){:root{--bg:#1f1e1d;--card:#191919;--ink:#efefef;--dim:#a5a5a5;--line:#383633;--ok:#338ced;--bad:#eb6263;--brand:#ec9a78}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 ui-sans-serif,-apple-system,"Segoe UI",sans-serif}
main{max-width:1080px;margin:0 auto;padding:24px 16px 48px}header{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
h1{font-size:22px;margin:0}h2{font-size:15px;margin:0 0 10px}.dim{color:var(--dim)}#state{margin-left:auto}
section{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;margin-top:16px;min-width:0}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin-top:16px}.tiles section{margin:0}
.tiles b{display:block;font-size:28px;line-height:1.2;font-variant-numeric:tabular-nums}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}
svg.chart{display:block;width:100%;height:120px}.n{fill:var(--ok)}.bad{fill:var(--bad)}.hit{fill:transparent}.hit:hover{fill:var(--ink);fill-opacity:.07}
.key{display:inline-block;width:10px;height:10px;border-radius:2px;margin:0 6px 0 12px}.key.n{background:var(--ok);margin-left:0}.key.bad{background:var(--bad)}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:13px}th,td{text-align:left;padding:6px 10px 6px 0;border-bottom:1px solid var(--line);white-space:nowrap}
th{color:var(--dim);font-weight:500}td.path{max-width:380px;overflow:hidden;text-overflow:ellipsis;font-family:ui-monospace,Menlo,monospace}
.flag{color:var(--bad);font-weight:600}button{font:inherit;color:inherit;background:none;border:1px solid var(--line);border-radius:8px;padding:5px 12px;cursor:pointer}
button[aria-pressed=true]{border-color:var(--brand);color:var(--brand);font-weight:600}ul{margin:0;padding:0;list-style:none}li{display:flex;justify-content:space-between;gap:12px;padding:3px 0}li span:first-child{overflow:hidden;text-overflow:ellipsis}
</style></head><body><main>
<header><svg width="34" height="40" viewBox="10 6 36 46" aria-hidden="true"><path d="M28 8 L44 14.5 V29 C44 39.5 37 47 28 50.5 C19 47 12 39.5 12 29 V14.5 Z" fill="#c8623c"/><rect x="21.5" y="27" width="13" height="10" rx="2" fill="#fff"/><path d="M24 27v-3a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" stroke-width="2.6"/></svg>
<div><h1>ShieldNet</h1><div class="dim" id="sub">Loading…</div></div><div class="dim" id="state" role="status"></div></header>
<div class="tiles" id="tiles"></div>
<section><h2>Requests per minute, last hour</h2><svg class="chart" id="chart" preserveAspectRatio="none" viewBox="0 0 600 120" role="img" aria-label="Requests per minute"></svg>
<div class="dim"><span class="key n"></span>Normal<span class="key bad"></span>Suspicious <span id="peak"></span></div></section>
<div class="two"><section><h2>Suspicious activity by kind</h2><ul id="kinds"></ul></section><section><h2>Busiest pages</h2><ul id="paths"></ul></section></div>
<section><h2>Security headers</h2><div id="headers"></div></section>
<section><h2>Activity log</h2><p><button id="all" aria-pressed="true">All</button> <button id="bad" aria-pressed="false">Suspicious only</button> <button id="save">Download</button></p>
<div class="scroll"><table><thead><tr><th>Time</th><th>Request</th><th>Path</th><th>Answer</th><th>Took</th><th>Visitor</th><th>Note</th></tr></thead><tbody id="log"></tbody></table></div></section>
<p class="dim">This log is in memory on this server: a restart clears it. It holds no query values, form contents, cookies or full IP addresses. ShieldNet reads addresses of requests, not their contents, so it is a safety net and not a full firewall.</p>
</main><script nonce="${nonce}">
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';let last=null,onlyBad=false
const el=(t,text,cls)=>{const e=document.createElement(t);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
const time=t=>new Date(t).toLocaleTimeString()
function list(id,rows,empty){$(id).replaceChildren(...(rows.length?rows.map(([k,n])=>{const li=el('li');li.append(el('span',k),el('b',n.toLocaleString()));return li}):[el('li',empty,'dim')]))}
function rect(x,y,w,h,cls){const r=document.createElementNS(NS,'rect');r.setAttribute('x',x);r.setAttribute('y',y);r.setAttribute('width',w);r.setAttribute('height',h);r.setAttribute('class',cls);return r}
function draw(d){last=d
$('sub').textContent='Mode: '+d.mode+' · since '+new Date(d.started).toLocaleString()
$('tiles').replaceChildren(...[['Requests',d.totals.requests],['Suspicious',d.totals.flagged],['Refused',d.totals.refused],['Server errors',d.totals.errors]].map(([k,n])=>{const s=el('section');s.append(el('b',n.toLocaleString()),el('span',k,'dim'));return s}))
const max=Math.max(1,...d.minutes.map(m=>m.n)),g=[]
d.minutes.forEach((m,i)=>{const h=m.n/max*112,b=m.bad/max*112;if(h-b>0)g.push(rect(i*10+1,120-h,8,Math.max(1,h-b-(b?2:0)),'n'));if(b)g.push(rect(i*10+1,120-b,8,b,'bad'))
const hit=rect(i*10,0,10,120,'hit'),t=document.createElementNS(NS,'title');t.textContent=time(m.at)+': '+m.n+' requests, '+m.bad+' suspicious';hit.append(t);g.push(hit)})
$('chart').replaceChildren(...g);$('peak').textContent=' · busiest minute: '+(d.totals.requests?max:0)
list('kinds',d.kinds,'Nothing suspicious so far.');list('paths',d.paths,'No requests yet.')
$('headers').textContent=d.headersMissing===null?'Open a page of your app and this will show which protective headers it sends.':d.headersMissing.length?'Your last page did not send: '+d.headersMissing.join(', ')+'. Adding them makes attacks on your visitors harder.':'Your last page sent all four recommended headers.'
$('log').replaceChildren(...(onlyBad?d.flagged:d.recent).slice(0,100).map(r=>{const tr=el('tr');const p=el('td',r.path,'path');p.title=r.path
const note=r.kind?r.kind+(r.refused?' · refused':r.code<300?' · answered, check this page':''):''
tr.append(el('td',time(r.at)),el('td',r.method),p,el('td',r.code),el('td',r.ms+' ms'),el('td',r.ip),el('td',note,'flag'));return tr}))}
async function load(){try{const r=await fetch(location.origin+'${base}/data',{cache:'no-store'});if(!r.ok)throw 0;draw(await r.json());$('state').textContent='● Live, updated '+time(Date.now())}catch{$('state').textContent='Cannot reach the server. Retrying…'}}
const pick=v=>{onlyBad=v;$('all').setAttribute('aria-pressed',!v);$('bad').setAttribute('aria-pressed',v);if(last)draw(last)}
$('all').onclick=()=>pick(false);$('bad').onclick=()=>pick(true)
$('save').onclick=()=>{if(!last)return;const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(last,null,1)],{type:'application/json'}));a.download='shieldnet-log.json';a.click();URL.revokeObjectURL(a.href)}
load();setInterval(()=>{if(!document.hidden)load()},5000)
</script></body></html>`
}
