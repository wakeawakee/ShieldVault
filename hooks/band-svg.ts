// ShieldVault's SVG pieces for surfaces that draw SVG (Desktop, VS Code, mobile): the band's shield icon and the in-chat badges.
// CSS keyframes only: no script runs there. The source changes only when the numbers do,
// so the looping animations are not restarted every second.
import type { FxProps } from './shield-fx'

const FONT = `ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif`
const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const fit = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)
const SHIELD = 'M28 8 L44 14.5 V29 C44 39.5 37 47 28 50.5 C19 47 12 39.5 12 29 V14.5 Z'

/**
 * The band's animated shield, a fixed 56px square so the desktop never scales it (the text beside it is native).
 * Idle: a slow halo. Working: a scanning arc orbits. Shield: a ring bursts. Block: red flash and a shake. Restore: green sweep.
 */
export function shieldIconSvg(p: FxProps, fxLive: boolean, alt: string): string {
  const fx = fxLive ? p.fx : null
  const bad = p.failClosed > 0
  const tint = fx?.kind === 'block' ? '#c62828' : fx?.kind === 'restore' ? '#2e7d32' : '#d97757'
  const top = fx?.kind === 'block' || bad ? '#ef6a5a' : fx?.kind === 'restore' ? '#6abf69' : '#ec9a78'
  const bottom = fx?.kind === 'block' || bad ? '#b71c1c' : fx?.kind === 'restore' ? '#2e7d32' : '#b8532f'
  const style = `.halo{transform-origin:28px 29px;animation:halo 2.6s ease-out infinite}
.orbit{transform-origin:28px 29px;animation:spin 1.1s linear infinite}
.sh{transform-origin:28px 29px}.working .sh{animation:breathe 1.6s ease-in-out infinite}
.ring{transform-origin:28px 29px;animation:ring .9s ease-out 1 forwards;opacity:0}
.flash{animation:flash 1.1s ease-out 1 forwards;opacity:0}
.block .sh{animation:shake .5s ease-in-out .05s 2}
.pop .sh{animation:pop .5s cubic-bezier(.2,.9,.3,1.5) 1}
.glint{animation:glint 3.2s ease-in-out infinite}
@keyframes halo{0%{transform:scale(.75);opacity:.6}100%{transform:scale(1.6);opacity:0}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes breathe{50%{transform:scale(1.07)}}
@keyframes ring{0%{transform:scale(.6);opacity:.95}100%{transform:scale(1.9);opacity:0}}
@keyframes flash{0%{opacity:.5}100%{opacity:0}}
@keyframes shake{25%{transform:translateX(-3px)}50%{transform:translateX(3px)}75%{transform:translateX(-2px)}}
@keyframes pop{40%{transform:scale(1.15)}}
@keyframes glint{0%,70%{transform:translateX(-40px)}100%{transform:translateX(40px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.ring,.flash{display:none}}`
  const cls = [p.working ? 'working' : '', fx?.kind === 'block' ? 'block' : fx ? 'pop' : ''].filter(Boolean).join(' ')
  let b = `<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
<clipPath id="sc"><path d="${SHIELD}"/></clipPath></defs>`
  if (fx?.kind === 'block') b += `<circle class="flash" cx="28" cy="29" r="27" fill="#c62828"/>`
  b += `<circle class="halo" cx="28" cy="29" r="20" fill="none" stroke="${bad ? '#c62828' : tint}" stroke-width="2"/>`
  if (p.working) b += `<g class="orbit"><path d="M28 3 A26 26 0 0 1 54 29" fill="none" stroke="${tint}" stroke-width="2.5" stroke-linecap="round"/></g>`
  if (fx) b += `<circle class="ring" cx="28" cy="29" r="18" fill="none" stroke="${tint}" stroke-width="3"/>`
  const mark = fx?.kind === 'block' || bad
    ? '<path d="M22 23 l12 12 M34 23 l-12 12" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>'
    : fx?.kind === 'restore'
      ? '<path d="M35 25.5a8 8 0 1 0 1.2 7M35.5 21v5h-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<rect x="21.5" y="27" width="13" height="10" rx="2" fill="#fff"/><path d="M24 27v-3a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" stroke-width="2.6"/>'
  b += `<g class="sh"><path d="${SHIELD}" fill="url(#sg)"/><g clip-path="url(#sc)"><rect class="glint" x="8" y="6" width="14" height="48" fill="#fff" fill-opacity=".22" transform="skewX(-18)"/></g>${mark}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56" width="56" height="56" role="img" aria-label="${esc(alt)}"><style>${style}</style><g class="${cls}">${b}</g></svg>`
}

export type Col = { key: string; label: string; value: string; sub: string; tone?: 'success' | 'warning' | 'error' }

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
