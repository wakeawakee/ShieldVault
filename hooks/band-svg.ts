// ShieldVault's animated band for surfaces that draw SVG (Desktop, VS Code, mobile).
// CSS keyframes only: no script runs there. The source changes only when the numbers do,
// so the looping animations are not restarted every second.
import type { FxProps } from './shield-fx'

const FONT = `ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif`
const PALETTE = ['#d97757', '#6a9bcc', '#788c5d', '#c4a35a', '#b07fb5']
const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const fit = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

const STYLE = `
.t{font:600 14px ${FONT};fill:#1f1e1d}.l{font:11px ${FONT};fill:#87867f}.n{font:600 17px ${FONT};fill:#1f1e1d}
.pill{fill:#2e7d32}.pill.bad{fill:#c62828}.pt{font:700 10px ${FONT};fill:#fff;letter-spacing:.06em}
.blk{fill:#c62828}.ok{fill:#2e7d32}.d{stroke:#1f1e1d;stroke-opacity:.12}.chip{font:600 12px ${FONT}}
.halo{transform-origin:22px 28px;animation:halo 2.8s ease-out infinite}
.beam{animation:beam 1.8s cubic-bezier(.45,0,.55,1) infinite}
.sh{transform-origin:22px 28px}.working .sh{animation:breathe 1.8s ease-in-out infinite}
.fx{animation:fxin .45s cubic-bezier(.2,.9,.3,1.3) both,fxout .6s ease-in 3.4s forwards}
.fx.block{animation:fxin .3s ease-out both,shake .5s ease-in-out .05s 1,fxout .8s ease-in 5.2s forwards}
.flash{animation:flash 1.2s ease-out 1 forwards;opacity:0}
.ring{transform-origin:22px 28px;animation:ring 1s ease-out 1 forwards;opacity:0}
.sweep{animation:sweep 1.4s ease-in-out 1 forwards}
.bump{transform-box:fill-box;transform-origin:center;animation:bump .6s cubic-bezier(.2,.9,.3,1.4) 1}
@keyframes halo{0%{transform:scale(.7);opacity:.55}100%{transform:scale(1.7);opacity:0}}
@keyframes beam{0%{transform:translateX(-160px)}100%{transform:translateX(var(--w))}}
@keyframes breathe{50%{transform:scale(1.08)}}
@keyframes fxin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes fxout{to{opacity:0}}
@keyframes shake{20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}
@keyframes flash{0%{opacity:.28}100%{opacity:0}}
@keyframes ring{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2.6);opacity:0}}
@keyframes sweep{0%{transform:translateX(-200px)}100%{transform:translateX(var(--w))}}
@keyframes bump{40%{transform:scale(1.25)}}
@media (prefers-color-scheme:dark){.t,.n{fill:#ecebe6}.d{stroke:#fff;stroke-opacity:.14}.blk{fill:#ef6a5a}.ok{fill:#6abf69}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.flash,.ring{display:none}}`

const SHIELD = 'M22 10 L34 15 V26 C34 34 28.5 39.5 22 42 C15.5 39.5 10 34 10 26 V15 Z'

/** One band row as SVG. `fxLive` is whether the effect is still within its window. */
export function bandSvg(p: FxProps, fxLive: boolean, width = 760): string {
  const H = 56
  const bad = p.failClosed > 0
  const fx = fxLive ? p.fx : null
  const tint = fx?.kind === 'block' ? '#c62828' : fx?.kind === 'restore' ? '#2e7d32' : '#d97757'
  let b = `<defs>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bad ? '#ef6a5a' : '#e8916f'}"/><stop offset="1" stop-color="${bad ? '#b71c1c' : '#c15f3c'}"/></linearGradient>
<linearGradient id="bm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tint}" stop-opacity="0"/><stop offset=".5" stop-color="${tint}" stop-opacity=".22"/><stop offset="1" stop-color="${tint}" stop-opacity="0"/></linearGradient>
</defs>`
  b += `<line class="d" x1="0" y1="0.5" x2="${width}" y2="0.5"/>`
  if (p.working) b += `<rect class="beam" x="0" y="1" width="160" height="${H - 1}" fill="url(#bm)"/>`
  if (fx?.kind === 'block') b += `<rect class="flash" x="0" y="0" width="${width}" height="${H}" fill="#c62828"/>`
  if (fx?.kind === 'restore') b += `<rect class="sweep" x="0" y="1" width="200" height="${H - 1}" fill="url(#bm)"/>`

  // The shield: a soft halo pulses while protection is on; a ring bursts on each event.
  b += `<circle class="halo" cx="22" cy="28" r="16" fill="none" stroke="${bad ? '#c62828' : '#d97757'}" stroke-width="2"/>`
  if (fx) b += `<circle class="ring" cx="22" cy="28" r="14" fill="none" stroke="${tint}" stroke-width="2.5"/>`
  b += `<g class="sh"><path d="${SHIELD}" fill="url(#g)"/><path d="M17 26.5 l3.6 3.6 L27.5 23" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`
  b += `<text class="t" x="46" y="25">ShieldVault</text>`
  b += `<rect class="pill${bad ? ' bad' : ''}" x="46" y="32" width="${bad ? 98 : 28}" height="15" rx="7.5"/><text class="pt" x="${46 + (bad ? 49 : 14)}" y="43" text-anchor="middle">${bad ? `${p.failClosed} FAIL-CLOSED` : 'ON'}</text>`
  if (p.working) b += `<text class="l" x="${bad ? 152 : 82}" y="43">scanning…</text>`

  // Three numbers; the one an event changed bounces.
  const stats: [string, number, string, boolean][] = [
    ['shielded', p.total, '', fx?.kind === 'shield'],
    ['restored', p.restored, fx?.kind === 'restore' ? 'ok' : '', fx?.kind === 'restore'],
    ['blocked', p.blocked, p.blocked ? 'blk' : '', fx?.kind === 'block'],
  ]
  let x = 190
  for (const [label, n, cls, hit] of stats) {
    b += `<line class="d" x1="${x - 14}" y1="12" x2="${x - 14}" y2="${H - 10}"/>`
    b += `<text class="n ${cls}${hit ? ' bump' : ''}" x="${x}" y="28">${n.toLocaleString('en-US')}</text>`
    b += `<text class="l" x="${x}" y="44">${label}</text>`
    x += 84
  }

  // Right side: the effect chip while one runs, else what was shielded, as a stacked bar.
  const rx = x
  const room = width - rx - 8
  b += `<line class="d" x1="${rx - 14}" y1="12" x2="${rx - 14}" y2="${H - 10}"/>`
  if (fx) {
    const text = fx.kind === 'shield' ? `🔒  +${fx.delta} encrypted · ${fx.label}` : fx.kind === 'block' ? `⛔  BLOCKED ${fx.label}` : `↩  ${fx.delta} restored into ${fx.label}`
    b += `<g class="fx ${fx.kind}"><rect x="${rx}" y="15" width="${room}" height="26" rx="13" fill="${tint}" fill-opacity=".14" stroke="${tint}" stroke-opacity=".5"/>`
    b += `<text class="chip" x="${rx + 12}" y="32" fill="${tint}">${esc(fit(text, Math.floor((room - 24) / 6.8)))}</text></g>`
  } else if (p.lastBlock) {
    b += `<text class="chip blk" x="${rx}" y="33">${esc(fit(`⛔  last: ${p.lastBlock}`, Math.floor(room / 6.8)))}</text>`
  } else if (p.types.length) {
    const top = p.types.slice(0, 5)
    const sum = top.reduce((a, [, v]) => a + v, 0) || 1
    let bx = rx
    top.forEach(([, v], i) => {
      const w = Math.max(3, (v / sum) * room)
      b += `<rect x="${bx}" y="16" width="${Math.max(1, w - 2)}" height="8" rx="4" fill="${PALETTE[i % PALETTE.length]}"/>`
      bx += w
    })
    let lx = rx
    for (const [i, [k, v]] of top.entries()) {
      const label = `${k} ${v}`
      if (lx + label.length * 6.4 + 14 > width) break
      b += `<circle cx="${lx + 4}" cy="39" r="3.5" fill="${PALETTE[i % PALETTE.length]}"/><text class="l" x="${lx + 11}" y="43">${esc(label)}</text>`
      lx += label.length * 6.4 + 24
    }
  } else b += `<text class="l" x="${rx}" y="33">Watching tool output. Nothing sensitive seen yet.</text>`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${H}" viewBox="0 0 ${width} ${H}" style="--w:${width}px"><style>${STYLE}</style><g${p.working ? ' class="working"' : ''}>${b}</g></svg>`
}

export type Col = { key: string; label: string; value: string; sub: string; tone?: 'success' | 'warning' | 'error' }

const TONE: Record<string, string> = { success: 'ok', warning: 'warn', error: 'blk' }

/** The Details row as one SVG: columns with real dividers, each fading up in turn. */
export function detailsSvg(cols: Col[], width = 760): string {
  const H = 66
  const w = width / Math.max(1, cols.length)
  let b = `<line class="d" x1="0" y1="0.5" x2="${width}" y2="0.5"/>`
  cols.forEach((c, i) => {
    const x = i * w + (i === 0 ? 0 : 14)
    if (i > 0) b += `<line class="d" x1="${i * w}" y1="14" x2="${i * w}" y2="${H - 4}"/>`
    const tone = c.tone ? ` ${TONE[c.tone]}` : ''
    b += `<g class="col" style="animation-delay:${i * 70}ms">`
    b += `<text class="l" x="${x}" y="22">${esc(c.label)}</text>`
    b += `<text class="n${tone}" x="${x}" y="43">${esc(fit(c.value, Math.floor((w - 18) / 9.5)))}</text>`
    b += `<text class="l${c.tone === 'warning' || c.tone === 'error' ? tone : ''}" x="${x}" y="60">${esc(fit(c.sub, Math.floor((w - 18) / 6.2)))}</text></g>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${H}" viewBox="0 0 ${width} ${H}"><style>${STYLE}.warn{fill:#a86400}.col{animation:fxin .5s cubic-bezier(.2,.9,.3,1.2) both}@media (prefers-color-scheme:dark){.warn{fill:#e3a03d}}</style>${b}</svg>`
}

export type Chip = { kind: 'shield' | 'restore' | 'block'; text: string }

/** The badge under a tool call's row: the shield pops in, a light sweep crosses once, then it rests. */
export function chipSvg(c: Chip, width = 520): string {
  const H = 26
  const color = c.kind === 'block' ? '#c62828' : c.kind === 'restore' ? '#2e7d32' : '#d97757'
  const icon = c.kind === 'block'
    ? '<path d="M8.5 9.5l5 5M13.5 9.5l-5 5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'
    : c.kind === 'restore'
      ? '<path d="M13.6 10.2a3.6 3.6 0 1 0 .6 3.4M13.8 8.4v2.2h-2.2" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<path d="M8 12.4l2.2 2.2 4-4.4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
  const style = `.c{font:600 12px ${FONT};fill:${color}}.bg{fill:${color};fill-opacity:.09}
.pop{transform-origin:11px 13px;animation:pop .5s cubic-bezier(.2,.9,.3,1.5) both}
.in{animation:fxin .4s ease-out .15s both}.sw{animation:sweep 1.2s ease-in-out .2s 1 both}
${c.kind === 'block' ? '.pop{animation:pop .4s ease-out both,shake .45s ease-in-out .4s 1}' : ''}
@keyframes pop{0%{transform:scale(.2);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes fxin{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}
@keyframes sweep{0%{transform:translateX(-120px)}100%{transform:translateX(${width}px)}}
@keyframes shake{25%{transform:translateX(-3px)}50%{transform:translateX(3px)}75%{transform:translateX(-2px)}}
@media (prefers-color-scheme:dark){.bg{fill-opacity:.16}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.sw{display:none}}`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${H}" width="${width}" height="${H}" role="img"><style>${style}</style>
<defs><linearGradient id="cs" x1="0" x2="1"><stop offset="0" stop-color="${color}" stop-opacity="0"/><stop offset=".5" stop-color="${color}" stop-opacity=".25"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient><clipPath id="cc"><rect width="${width}" height="${H}" rx="6"/></clipPath></defs>
<rect class="bg" width="${width}" height="${H}" rx="6"/><g clip-path="url(#cc)"><rect class="sw" y="0" width="120" height="${H}" fill="url(#cs)"/></g>
<g class="pop"><path d="M11 3.5l7 2.9v5.3c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6.4z" fill="${color}"/>${icon}</g>
<text class="c in" x="26" y="17.5">${esc(fit(c.text.replace(/^[^A-Za-z0-9]+/, ""), Math.floor((width - 34) / 6.6)))}</text></svg>`
}
