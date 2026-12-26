export type ShieldEvent = {
  ts: string
  tool: string
  action: string
  types?: string[]
  count?: number
  dest?: string
  reason?: string
}

/** What the band and report draw. Read from the hooks' state file; never holds a real value. */
export type Snapshot = {
  found: boolean
  paused: boolean
  /** minutes since the pause, in steps of 5; null when on or unknown */
  pausedFor: number | null
  shielded: Record<string, number>
  shieldedTotal: number
  restored: number
  brokered: number
  blockedCount: number
  /** times the person was asked before something left */
  asked: number
  /** ordinary steps settled without a question */
  handled?: number
  failClosed: number
  failReasons: string[]
  lastEvent: string
  lastBlock: string
  events: ShieldEvent[]
  policyPath: string
  policyUntrusted: boolean
  statePath: string
}

/** The band's latest animated event: counts, type names and a destination only. */
export type Fx = { seq: number; kind: 'shield' | 'block' | 'restore'; delta: number; from: number; label: string; at: number }

/** The project scan the band shows: counts only, from `scan.js summary`. */
export type Exposure = { files: number; secrets: number; pii: number; credentialFiles: number; committed: number; notIgnored: number }

/** What this chat used. `usd` is the app's own estimate; the rest is counted from its record of the chat. */
export type Use = { usd: number | null; written: number; read: number; reread: number; ms: number }

declare module 'claude-code' {
  interface PluginState {
    shieldvault: { snap: Shaped<Snapshot | null>; fx: Fx | null; exposure: Exposure | null; use: Use | null; details: boolean; busy: string; stale: boolean }
  }
}
