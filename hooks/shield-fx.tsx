// ShieldVault's animated band for the terminal: a Client module, so it animates on the
// surface's own frame clock without re-running the hooks module. Never sees a real value:
// only counts, type names and the destination of a denied call.
import type { ClientModule } from 'claude-code'

export type Fx = { seq: number; kind: 'shield' | 'block' | 'restore'; delta: number; from: number; label: string }
export type FxProps = {
  total: number
  restored: number
  blocked: number
  failClosed: number
  types: [string, number][]
  lastBlock: string
  /** The project scan: what the agent could read here. */
  risk?: { text: string; level: 'high' | 'medium' | 'low' } | null
  working: boolean
  fx: Fx | null
}
export type Seg = { text: string; color?: string; bold?: boolean; dim?: boolean; bg?: string }

const TICK = 60 // ms per frame
export const FX_FRAMES = { shield: 70, block: 100, restore: 50 } as const // ~4s, 6s, 3s
const NOISE = '▓▒░█#%&$@<>/\\=+*'
const TRACK = 10

/** Deterministic noise so a frame always draws the same (tests, and no flicker on redraw). */
const noise = (i: number, t: number) => NOISE[(i * 7 + t * 13 + ((i * t) % 5)) % NOISE.length]!
const ease = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3

/** The scanning comet shown while a turn runs: tool output is being checked. */
export function scanner(t: number): Seg[] {
  const span = (TRACK - 1) * 2
  const p = t % span
  const head = p < TRACK ? p : span - p
  const dir = p < TRACK ? 1 : -1
  const cells: Seg[] = []
  for (let i = 0; i < TRACK; i++) {
    const back = (head - i) * dir // 0 = head, 1.. = trail behind it
    const ch = back === 0 ? '█' : back === 1 ? '▓' : back === 2 ? '▒' : back === 3 ? '░' : '·'
    cells.push({ text: ch, color: back >= 0 && back <= 3 ? 'claude' : 'inactive', dim: back > 3 || back < 0 })
  }
  return cells
}

/** Text that resolves left to right out of noise: the "encrypting" reveal. */
export function scramble(text: string, frame: number, speed = 1.6): string {
  const shown = Math.floor(frame * speed)
  return [...text].map((c, i) => (i < shown || c === ' ' ? c : noise(i, frame))).join('')
}

/** Every segment of one frame. `f` is frames since the effect began; reduced draws the final, still frame. */
export function frame(p: FxProps, t: number, f: number, reduced: boolean): Seg[] {
  const segs: Seg[] = []
  const fx = p.fx && f < FX_FRAMES[p.fx.kind] ? p.fx : null
  const bad = p.failClosed > 0

  segs.push({ text: bad ? '⚠ 🛡 ' : '🛡 ', color: bad ? 'error' : undefined })
  // While a turn runs the name shimmers: one bright letter walks across it.
  const name = 'ShieldVault'
  if (p.working && !reduced) {
    const at = t % (name.length + 6)
    ;[...name].forEach((c, i) => segs.push({ text: c, bold: true, color: i === at ? 'claude' : i === at - 1 || i === at + 1 ? 'suggestion' : undefined }))
  } else segs.push({ text: name, bold: true })
  segs.push({ text: ' ON', bold: true, color: bad ? 'error' : 'success' })
  if (p.working) {
    segs.push({ text: ' ' })
    segs.push(...(reduced ? [{ text: 'scanning', dim: true }] : scanner(t)))
  }

  // The shielded count runs up to its new value instead of jumping.
  let total = p.total
  if (fx?.kind === 'shield' && !reduced) total = Math.round(fx.from + (p.total - fx.from) * ease(f / 14))
  const counting = fx?.kind === 'shield' && f < 18 && !reduced
  segs.push({ text: '  │ ', dim: true })
  segs.push({ text: '🔒 ' }, { text: `${total}`, bold: true, color: counting ? 'claude' : undefined }, { text: ' shielded' })
  segs.push({ text: ' · ', dim: true }, { text: `↩ ${p.restored} restored`, color: fx?.kind === 'restore' ? 'success' : undefined })
  segs.push({ text: ' · ', dim: true }, { text: `⛔ ${p.blocked} blocked`, color: p.blocked ? 'error' : undefined, bold: fx?.kind === 'block' })
  if (bad) segs.push({ text: ' · ', dim: true }, { text: `${p.failClosed} fail-closed`, color: 'error', bold: true })

  if (p.risk) segs.push({ text: ' · ', dim: true }, { text: `${p.risk.level === 'high' ? '⚠ ' : '🔎 '}${p.risk.text}`, color: p.risk.level === 'high' ? 'warning' : undefined, dim: p.risk.level === 'low', bold: p.risk.level === 'high' })

  segs.push({ text: '  │ ', dim: true })
  if (!fx) {
    if (p.lastBlock) segs.push({ text: `last: ${p.lastBlock}`, color: 'error' }, { text: '  ' })
    const types = p.types.slice(0, 4).map(([k, v]) => `${k} ${v}`).join(' · ')
    segs.push({ text: types || 'watching tool output', dim: true })
    return segs
  }

  const fading = f > FX_FRAMES[fx.kind] - 15
  if (fx.kind === 'shield') {
    const text = `+${fx.delta} encrypted → ${fx.label}`
    segs.push({ text: reduced ? text : scramble(text, f), color: 'claude', bold: !fading, dim: fading })
  } else if (fx.kind === 'block') {
    // Shake for the first frames, flash the background three times, then hold in red.
    const shake = !reduced && f < 10 ? (f % 2 ? '  ' : '') : ''
    const flash = !reduced && f < 18 && Math.floor(f / 3) % 2 === 0
    segs.push({ text: `${shake}⛔ BLOCKED ${fx.label} `, bold: true, color: flash ? 'inverseText' : 'error', bg: flash ? 'error' : undefined, dim: fading })
  } else {
    // A bright band sweeps across the restore notice.
    const text = `↩ ${fx.delta} restored into ${fx.label}`
    if (reduced) segs.push({ text, color: 'success' })
    else {
      const at = f * 2
      ;[...text].forEach((c, i) => segs.push({ text: c, color: 'success', bold: Math.abs(i - at) < 3, dim: fading }))
    }
  }
  return segs
}

type Ref = { t: number; seq: number; t0: number; props: FxProps }

const ShieldFx: ClientModule<FxProps, { ref: Ref; n: number }> = (props, surface) => {
  const { Box, Text } = surface.elements
  let st = surface.state
  if (!st) {
    const ref: Ref = { t: 0, seq: -1, t0: -1000, props } // the hook passes only a live effect, so a new mount plays it
    st = { ref, n: 0 }
    surface.setState(st)
    surface.every(TICK, () => {
      ref.t++
      const p = ref.props
      if (p.fx && p.fx.seq !== ref.seq) { ref.seq = p.fx.seq; ref.t0 = ref.t }
      const live = p.fx ? ref.t - ref.t0 <= FX_FRAMES[p.fx.kind] : false
      // Redraw only while something moves, and not for a window nobody is looking at.
      if ((p.working || live) && !surface.isMotionReduced && surface.isWindowFocused) surface.setState({ ref, n: ref.t })
      else if (live && ref.t - ref.t0 === FX_FRAMES[p.fx!.kind]) surface.setState({ ref, n: ref.t }) // the last frame clears the chip
    })
  }
  const ref = st.ref
  ref.props = props
  // A new effect starts at once, before the next tick.
  if (props.fx && props.fx.seq !== ref.seq) { ref.seq = props.fx.seq; ref.t0 = ref.t }
  const segs = frame(props, ref.t, ref.t - ref.t0, surface.isMotionReduced)
  return (
    <Box width={surface.columns || undefined}>
      <Text wrap="truncate-end">
        {segs.map((s, i) => (
          <Text key={`s${i}`} color={s.color} bold={s.bold} dimColor={s.dim} backgroundColor={s.bg}>{s.text}</Text>
        ))}
      </Text>
    </Box>
  )
}

export default ShieldFx
