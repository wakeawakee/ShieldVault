// ShieldVault interface mod. Enforcement lives in the settings hooks (hooks/bin/*.js);
// this module only reads their state file and draws it. If it fails, protection still works.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Exposure, Fx, ShieldEvent, Snapshot } from '../types'
import { chipSvg, shieldIconSvg, type Chip, type Col } from './band-svg'
import { FX_FRAMES, type FxProps } from './shield-fx'

const snap = atom({ plugin: 'shieldvault', key: 'snap' } as const, null, { shape: 'snap-1' })
// The latest event the band animates (a shield, block or restore), with when it happened.
const fx = atom({ plugin: 'shieldvault', key: 'fx' } as const, null as Fx | null)
const exposure = atom({ plugin: 'shieldvault', key: 'exposure' } as const, null as Exposure | null)
const details = atom({ plugin: 'shieldvault', key: 'details' } as const, false)
// The ten security skills, as `/security <name>` and the Details row offer them.
const SKILLS: [string, string][] = [
  ['audit', 'full audit: what the agent can read and do'], ['exposure', 'what reached the agent this session'],
  ['env-check', '.env keys, gitignore and commit status'], ['git-leaks', 'secrets ever committed, all branches'],
  ['permissions', 'what Claude may do without asking, MCP servers'], ['guardrails', 'set up or review protection rules'],
  ['precommit', 'block commits that add secrets'], ['rotate', 'playbook for a leaked key'],
  ['redact', 'safe copy of a file for sharing'], ['add-secret', 'give Claude a key without it entering the chat'],
  ['launch-check', 'review a web app before it goes live'], ['shieldnet', 'add a traffic panel and safety net to your app'],
]
const FX_MS = { shield: FX_FRAMES.shield * 60, block: FX_FRAMES.block * 60, restore: FX_FRAMES.restore * 60 }
const PANE = 'shieldvault-report'
// A page we control. If a custom domain is added to the site, this address forwards to it.
const SITE = 'https://wakeawakee.github.io/ShieldVault/'
// Origins that are the person themself. Anything else (another agent, a channel, a
// scheduled prompt, a plugin) may not pause protection or trust a policy.
const PERSON = new Set(['composer', 'bridge', 'sdk'])

type Pointer = { session_id: string; state_path: string; paused_path: string; data_dir: string; cwd: string }

let startedAt = 0
let seenBlocks = -1
let pointer: Pointer | null = null
let last: Snapshot | null = null
let lastJson = ''
let fxSeq = 0

async function findPointer($: EngineInterface): Promise<Pointer | null> {
  const sid = await $.session.id()
  const base = (await $.env.get('SHIELDVAULT_HOME')) || `${await $.env.get('HOME')}/.shieldvault`
  try { return JSON.parse(await $.fs.read(`${base}/sessions/${sid}.json`)) as Pointer } catch { return null }
}

async function shieldError($: EngineInterface, tool: string, text: string): Promise<{ deny: string } | null> {
  const p = (await findPointer($)) ?? pointer
  if (!p) return null // hooks are not running: the band already shows protection is off
  const base = (await $.env.get('SHIELDVAULT_HOME')) || `${await $.env.get('HOME')}/.shieldvault`
  const r = await $.process.run(['node', 'hooks/bin/sanitize.js'], {
    cwd: $.plugin.root,
    stdin: JSON.stringify({ session_id: p.session_id, cwd: p.cwd, tool_name: tool, text }),
    env: { SHIELDVAULT_DATA: p.data_dir, SHIELDVAULT_HOME: base },
    timeoutMs: 10_000,
  })
  const j = JSON.parse(r.stdout) as { text: string; changed: boolean }
  return j.changed ? { deny: `(protected values tokenized by ShieldVault)\n${j.text}` } : null
}

async function refresh($: EngineInterface) {
  pointer = (await findPointer($)) ?? pointer
  if (!pointer) {
    await update($, snap, () => null)
    return
  }
  let s: any
  try { s = JSON.parse(await $.fs.read(pointer.state_path)) } catch { return }
  let paused = false
  try { paused = (await $.fs.read(pointer.paused_path)).startsWith('paused') } catch { /* no pause file */ }
  const blocked: ShieldEvent[] = s.blocked ?? []
  const shielded: Record<string, number> = s.shielded ?? {}
  const next: Snapshot = {
    found: true,
    paused,
    shielded,
    shieldedTotal: Object.values(shielded).reduce((a, b) => a + b, 0),
    restored: s.restored ?? 0,
    brokered: s.brokered ?? 0,
    blockedCount: blocked.length,
    failClosed: s.failClosed ?? 0,
    failReasons: s.failReasons ?? [],
    lastEvent: s.lastEvent ?? '',
    lastBlock: blocked.length ? describeBlock(blocked[blocked.length - 1]!) : '',
    events: (s.events ?? []).slice(-60),
    policyPath: s.policyPath || 'built-in defaults',
    policyUntrusted: !!s.policyUntrusted,
    statePath: pointer.state_path,
  }
  if (seenBlocks >= 0 && blocked.length > seenBlocks) {
    for (const b of blocked.slice(seenBlocks)) $.ui.toast(`ShieldVault blocked ${b.tool}${b.dest ? ` → ${b.dest}` : ''}: ${b.count ?? 1} protected value${(b.count ?? 1) === 1 ? '' : 's'}`)
  }
  seenBlocks = blocked.length
  const now = await $.clock.now()
  const ev = last ? detectFx(last, next, s.restoredFiles ?? []) : null
  if (ev) await update($, fx, () => ({ ...ev, seq: ++fxSeq, at: now }))
  else {
    const cur = await read($, fx)
    if (cur && now - cur.at > FX_MS[cur.kind]) await update($, fx, () => null)
  }
  last = next
  // Redraw only on a change: an unchanged band keeps its running animations.
  const json = JSON.stringify(next)
  if (json === lastJson) return
  lastJson = json
  await update($, snap, () => next)
}

/** What changed since the last refresh, as one effect; a block outranks a shield, a shield a restore. */
function detectFx(a: Snapshot, b: Snapshot, files: string[]): Omit<Fx, 'seq' | 'at'> | null {
  if (b.blockedCount > a.blockedCount) return { kind: 'block', delta: b.blockedCount - a.blockedCount, from: a.blockedCount, label: b.lastBlock.replace(/ denied$/, '') }
  if (b.shieldedTotal > a.shieldedTotal) {
    const grew = Object.entries(b.shielded).filter(([k, v]) => v > (a.shielded[k] ?? 0)).map(([k]) => k)
    return { kind: 'shield', delta: b.shieldedTotal - a.shieldedTotal, from: a.shieldedTotal, label: grew.slice(0, 3).join(' · ') }
  }
  if (b.restored > a.restored) {
    const f = String(files[files.length - 1] ?? '')
    return { kind: 'restore', delta: b.restored - a.restored, from: a.restored, label: f ? f.split('/').pop()! : 'project files' }
  }
  return null
}

/** Scans the project once (and on Rescan): what the agent could read here, counts only. */
async function scanProject($: EngineInterface) {
  const cwd = pointer?.cwd ?? (await $.session.cwd())
  const r = await $.process.run(['node', 'hooks/bin/scan.js', 'summary'], { cwd: $.plugin.root, env: { SHIELDVAULT_PROJECT: cwd }, timeoutMs: 20_000 })
  const j = JSON.parse(r.stdout) as Exposure
  await update($, exposure, () => ({ files: j.files, secrets: j.secrets, pii: j.pii, credentialFiles: j.credentialFiles, committed: j.committed, notIgnored: j.notIgnored }))
}

function riskOf(x: Exposure | null): FxProps['risk'] {
  if (!x) return null
  if (x.committed) return { text: `${x.committed} secret${x.committed === 1 ? '' : 's'} committed to git`, level: 'high' }
  if (x.notIgnored) return { text: `${x.notIgnored} credential file${x.notIgnored === 1 ? '' : 's'} not gitignored`, level: 'high' }
  if (x.secrets) return { text: `${x.secrets} secret${x.secrets === 1 ? '' : 's'} in project`, level: 'medium' }
  return { text: 'project clean', level: 'low' }
}

function columns(s: Snapshot, x: Exposure | null): Col[] {
  const top = Object.entries(s.shielded).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ${v}`).join(' · ')
  const cols: Col[] = [
    { key: 'shielded', label: 'kept from Claude', value: `${s.shieldedTotal}`, sub: top || 'nothing sensitive yet' },
    { key: 'restored', label: 'restored', value: `${s.restored}`, sub: s.brokered ? `+ ${s.brokered} key${s.brokered === 1 ? '' : 's'} brokered to their API` : 'into project files' },
    { key: 'blocked', label: 'blocked', value: `${s.blockedCount}`, sub: s.lastBlock || 'no exfiltration tried', tone: s.blockedCount ? 'error' : undefined },
  ]
  if (x) {
    const risk = riskOf(x)!
    cols.push({ key: 'project', label: 'project can expose', value: `${x.secrets} secrets`, sub: `${x.pii} personal · ${x.credentialFiles} cred files${x.committed ? ` · ${x.committed} committed` : ''}`, tone: risk.level === 'high' ? 'warning' : undefined })
  }
  cols.push({ key: 'policy', label: 'policy', value: s.policyUntrusted ? 'untrusted' : s.policyPath === 'built-in defaults' ? 'defaults' : 'custom', sub: s.failClosed ? `${s.failClosed} fail-closed` : 'fails closed', tone: s.failClosed || s.policyUntrusted ? 'warning' : 'success' })
  return cols
}

const TOKEN_RE = /\[([A-Z][A-Z0-9_]*)_[0-9a-z]{4}\]/g
const WRITES = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit'])

/** What ShieldVault did to one tool call, read from the row itself: tokens in its output, tokens it wrote, or its own denial. */
export function chipOf(tool: string, input: unknown, output: unknown, isErrored: boolean): Chip | null {
  const out = typeof output === 'string' ? output : JSON.stringify(output ?? '')
  if (isErrored) {
    const m = /ShieldVault blocked [^:\n]{1,80}/.exec(out)
    return m ? { kind: 'block', text: `⛔ ${m[0]} · your protected value stayed on this machine` } : null
  }
  const tokens = (text: string) => {
    const seen = new Map<string, string>()
    for (const m of text.matchAll(TOKEN_RE)) seen.set(m[0], m[1]!)
    return seen
  }
  if (WRITES.has(tool)) {
    const t = tokens(JSON.stringify(input ?? ''))
    if (!t.size) return null
    const file = String((input as any)?.file_path ?? (input as any)?.notebook_path ?? '').split('/').pop() || 'the file'
    return { kind: 'restore', text: `↩ ${t.size} real value${t.size === 1 ? '' : 's'} restored into ${file} · Claude saw only tokens` }
  }
  // A command that carried tokens and still ran: ShieldVault handed the real key to its own provider.
  if (tool === 'Bash') {
    const sent = tokens(String((input as any)?.command ?? ''))
    const host = /https:\/\/([^\/\s'"?#:]+)/.exec(String((input as any)?.command ?? ''))?.[1]
    if (sent.size && host) return { kind: 'restore', text: `🔑 ${sent.size} key${sent.size === 1 ? '' : 's'} used at ${host} · ShieldVault inserted the real value, Claude never saw it` }
  }
  const t = tokens(out)
  if (!t.size) return null
  const types = [...new Set(t.values())]
  return { kind: 'shield', text: `🛡 ${t.size} sensitive value${t.size === 1 ? '' : 's'} tokenized · ${types.slice(0, 3).join(' · ')}${types.length > 3 ? ` +${types.length - 3}` : ''}` }
}

function describeBlock(b: ShieldEvent): string {
  return `${b.tool}${b.dest ? ` → ${b.dest}` : ''} denied`
}

function statusText(s: Snapshot | null): string {
  if (!s) return 'ShieldVault: no state for this session yet. The SessionStart hook has not run, so protection may be OFF. Check that Node 20+ is installed, then start a new session.'
  const types = Object.entries(s.shielded).map(([k, v]) => `${k} ${v}`).join(', ') || 'none yet'
  return [
    `ShieldVault ${s.paused ? 'PAUSED (your data is not protected)' : 'ON'}`,
    `Shielded: ${s.shieldedTotal} (${types})`,
    `Restored into project files: ${s.restored}`,
    `Keys brokered to their own provider: ${s.brokered}`,
    `Blocked: ${s.blockedCount}${s.lastBlock ? ` (last: ${s.lastBlock})` : ''}`,
    `Fail-closed events: ${s.failClosed}${s.failReasons.length ? ` (last: ${s.failReasons[s.failReasons.length - 1]})` : ''}`,
    `Policy: ${s.policyPath}${s.policyUntrusted ? ' (not trusted: only its tightening rules apply; run /shieldvault policy trust)' : ''}`,
  ].join('\n')
}

async function sha256(text: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('')
}

const HELP = 'Usage: /shieldvault [status | stats | report | pause | resume | policy | policy trust | allow <word> | paste <file>]'

/** Lifetime totals from the values-free audit log the hooks append to. */
async function statsText($: EngineInterface): Promise<string> {
  if (!pointer) return 'ShieldVault has no data folder for this session yet.'
  const file = `${pointer.data_dir}/audit.jsonl`
  let text = ''
  try {
    const { size } = await $.fs.stat(file)
    const offset = Math.max(0, size - 4 * 1024 * 1024)
    text = await $.fs.read(file, { offset, length: size - offset }) as string
  } catch { return 'No ShieldVault activity recorded yet.' }
  const byType: Record<string, number> = {}
  const sessions = new Set<string>()
  let shielded = 0, restored = 0, blocked = 0, first = ''
  for (const line of text.split('\n')) {
    let ev: any
    try { ev = JSON.parse(line) } catch { continue } // the first line of a range read may be cut
    first ||= ev.ts
    sessions.add(ev.session)
    if (ev.action === 'shielded') { shielded += ev.count ?? 0; for (const t of ev.types ?? []) byType[t] = (byType[t] ?? 0) + 1 }
    if (ev.action === 'restored') restored += ev.count ?? 0
    if (ev.action === 'blocked') blocked++
  }
  const top = Object.entries(byType).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k]) => k).join(', ')
  const since = first ? first.slice(0, 10) : 'the start'
  return [
    `ShieldVault since ${since}, across ${sessions.size} session${sessions.size === 1 ? '' : 's'}:`,
    `  ${shielded.toLocaleString()} sensitive values kept out of Claude's context${top ? ` (mostly ${top})` : ''}`,
    `  ${restored.toLocaleString()} values restored into your project files`,
    `  ${blocked.toLocaleString()} call${blocked === 1 ? '' : 's'} blocked (exfiltration attempts, typed secrets, risky commits)`,
    '',
    `Share it: "ShieldVault kept ${shielded.toLocaleString()} secrets and personal values out of my AI agent's context and blocked ${blocked} leaks. github.com/wakeawakee/ShieldVault"`,
    `Audit log (no values, JSONL): ${file}`,
  ].join('\n')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    startedAt = await $.clock.now()
    seenBlocks = -1
    pointer = null
    last = null
    lastJson = ''
    // A refused command must never stop the band: it is how the person sees protection is off.
    await $.command.register({ name: 'shieldvault', description: 'ShieldVault status, report, pause/resume, policy and paste', argumentHint: 'status|stats|report|pause|resume|policy [trust]|paste <file>' })
      .catch(() => $.ui.toast('ShieldVault: /shieldvault could not be registered; the band still works'))
    await $.command.register({ name: 'security', description: 'ShieldVault security skills: audit, exposure, env-check, git-leaks, permissions, guardrails, precommit, rotate, redact, add-secret', argumentHint: 'audit|exposure|env-check|git-leaks|permissions|guardrails|precommit|rotate|redact|add-secret' })
      .catch(() => {}) // another plugin owns /security: /shieldvault:<skill> still works
    const wantDetails = await $.store.get('details').catch(() => undefined)
    await update($, details, () => wantDetails === true)
    $.clock.every(1000, () => { void refresh($).catch(() => {}) })
    void refresh($)
    void scanProject($).catch(() => {})
    return next(e)
  })

  // Secrets typed in chat: swapped for tokens before the prompt enters the session, so the
  // model never sees them. On any failure the prompt goes on unchanged to the settings
  // UserPromptSubmit hook, which blocks a prompt that still holds a secret.
  on('prompt.submit', async ($, e, next) => {
    if (e.command || e.isMeta || !e.text) return next(e) // the engine applies no rewrite to these
    const p = (await findPointer($)) ?? pointer
    if (!p) return next(e)
    const base = (await $.env.get('SHIELDVAULT_HOME')) || `${await $.env.get('HOME')}/.shieldvault`
    const r = await $.process.run(['node', 'hooks/bin/prompt-shield.js'], {
      cwd: $.plugin.root,
      stdin: JSON.stringify({ session_id: p.session_id, cwd: p.cwd, text: e.text }),
      env: { SHIELDVAULT_DATA: p.data_dir, SHIELDVAULT_HOME: base },
      timeoutMs: 10_000,
    })
    const j = JSON.parse(r.stdout) as { text: string; changed: boolean; types: string[]; count: number }
    if (!j.changed) return next(e)
    $.ui.toast(`🛡 ShieldVault swapped ${j.count} secret${j.count === 1 ? '' : 's'} (${j.types.join(', ')}) in your message for tokens. Claude never sees the real value${j.count === 1 ? '' : 's'}.`)
    void refresh($).catch(() => {})
    const note = `ShieldVault replaced ${j.count} sensitive value(s) the user typed (${j.types.join(', ')}) with tokens such as [API_KEY_7f3a]. Each token stands for the real value, which stays encrypted on the user's machine. Use the tokens exactly as written wherever the value is needed. To store one, write the token into .env (or another approved non-code file) with Write or Edit: ShieldVault puts the real value there. Code should read secrets from the environment. Never ask the user to type the value again, and do not mention that you cannot see it unless asked.`
    return next({ ...e, text: j.text, context: [...(e.context ?? []), note] })
  }).catch(($, e, next) => next(e))

  on('tool.call', async ($, e, next) => {
    const result = await next(e)
    // A failed call's output (a Bash command that exits non-zero, an MCP error) skips
    // PostToolUse, so the settings hooks cannot tokenize it. Do it here, fail closed.
    const out = result.isError && result.text
      ? await shieldError($, e.tool, result.text).catch(() => ({ deny: '[ShieldVault withheld this error output: it could not be checked]' }))
      : null
    await refresh($).catch(() => {}) // drawing only: never let it touch the call's result
    return out ?? result
  })

  on('command.run', { command: 'security' }, async ($, e) => {
    const [name = '', ...rest] = e.args.trim().split(/\s+/).filter(Boolean)
    if (!SKILLS.some(([k]) => k === name)) {
      const w = Math.max(...SKILLS.map(([k]) => k.length))
      return { text: `ShieldVault security skills:\n${SKILLS.map(([k, d]) => `  /security ${k.padEnd(w)}  ${d}`).join('\n')}\n\nAlso available as /shieldvault:<name>.`, isTextDisplayOnly: true as const }
    }
    // Queued: a command run starts once the session is idle, so it cannot be awaited from this hook.
    void $.command.run({ command: `shieldvault:${name}`, args: rest.join(' ') }).catch(() => $.ui.toast(`ShieldVault: could not start /shieldvault:${name}`))
    return { text: `Running /shieldvault:${name}${rest.length ? ` ${rest.join(' ')}` : ''}…`, isTextDisplayOnly: true as const }
  })

  on('command.run', { command: 'shieldvault' }, async ($, e) => {
    const [sub = 'status', ...rest] = e.args.trim().split(/\s+/).filter(Boolean)
    const origin = e.origin?.kind ?? 'unknown'
    const isPerson = PERSON.has(origin)
    await refresh($)
    const s = await read($, snap)
    const say = (text: string) => ({ text, isTextDisplayOnly: true as const })

    if (sub === 'status') return say(statusText(s))
    if (sub === 'stats') return say(await statsText($))
    if (sub === 'report') {
      await $.ui.open({ id: PANE, title: 'ShieldVault report', focus: true, closeOnEscape: true })
      return say('ShieldVault report opened.')
    }
    if (sub === 'pause' || sub === 'resume') {
      if (!isPerson) return say(`Only you can ${sub} ShieldVault (this request came from ${origin}).`)
      if (!pointer) return say(statusText(null))
      await $.fs.write(pointer.paused_path, `${sub === 'pause' ? 'paused' : 'resumed'} ${await $.clock.now()}`)
      await refresh($)
      return say(sub === 'pause'
        ? 'ShieldVault PAUSED for this session. Tool output now reaches Claude unprotected and egress is not checked. /shieldvault resume turns it back on; a new session starts protected.'
        : 'ShieldVault resumed.')
    }
    if (sub === 'policy') {
      const cwd = pointer?.cwd ?? (await $.session.cwd())
      const projPolicy = `${cwd}/.shieldvault/policy.yaml`
      if (rest[0] !== 'trust') {
        return say(`Policy in effect: ${s?.policyPath ?? 'built-in defaults'}\nProject policy: ${projPolicy}${(await $.fs.exists(projPolicy)) ? (s?.policyUntrusted ? ' (present, NOT trusted)' : ' (present, trusted)') : ' (none)'}\nUser policy: ${pointer?.data_dir ?? '<plugin data>'}/policy.yaml\nA project policy can always tighten protection; it can loosen it only after /shieldvault policy trust.`)
      }
      if (!isPerson) return say(`Only you can trust a policy (this request came from ${origin}).`)
      if (!pointer) return say(statusText(null))
      let text: string
      try { text = await $.fs.read(projPolicy) } catch { return say(`No project policy at ${projPolicy}.`) }
      const file = `${pointer.data_dir}/trusted-policies.json`
      let list: string[] = []
      try { list = JSON.parse(await $.fs.read(file)) } catch { /* first trust */ }
      const digest = await sha256(text)
      if (!list.includes(digest)) list.push(digest)
      await $.fs.write(file, JSON.stringify(list, null, 1))
      return say(`Trusted ${projPolicy} as it is now (sha256 ${digest.slice(0, 12)}…). Any edit to it makes it untrusted again. Takes effect on the next tool call.`)
    }
    if (sub === 'allow') {
      const value = rest.join(' ')
      if (!isPerson) return say(`Only you can mark a value as not secret (this request came from ${origin}).`)
      if (!pointer) return say(statusText(null))
      if (value.length < 4 || /^\[[A-Z_]+_[0-9a-z]{4}\]$/.test(value)) return say('Usage: /shieldvault allow <word>. Type the word itself, as it stands in your file, not its token. Never use this for a real secret.')
      const file = `${pointer.data_dir}/allowed-values.json`
      let list: string[] = []
      try { list = JSON.parse(await $.fs.read(file)) } catch { /* first one */ }
      if (!list.includes(value)) list.push(value)
      await $.fs.write(file, JSON.stringify(list, null, 1))
      return say(`"${value}" is no longer hidden from Claude, in every project. To undo, remove it from ${file}.`)
    }
    if (sub === 'paste') {
      const file = rest.join(' ')
      if (!file) return say('Usage: /shieldvault paste <file inside the project>. Save the secret to that file first.')
      return {
        text: `Handing ${file} to ShieldVault…`,
        context: [`The user asked to hand in a sensitive value. Call the shield_paste tool (ShieldVault MCP server) with path "${file}" and use the token it returns. Do not read the file with any other tool.`],
      }
    }
    return say(HELP)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    // Other mods share this slot (ponytail's band, for one): draw theirs under ours, never replace it.
    // next(e) rejects only when nothing answers beneath (the test harness).
    const below = await next(e).catch(() => undefined)
    const s = await read($, snap)
    const { Box, Text, Button, Link } = $.ui.resolve(e)
    const stack = (mine: any) => (below ? <Box flexDirection="column">{mine}{below}</Box> : mine)
    const waiting = !s && (await $.clock.now()) - startedAt < 8000
    if (waiting) return stack(<Box><Text dimColor>🛡 ShieldVault starting…</Text></Box>)
    if (!s) return stack(<Box><Text color="error" bold>⚠ 🛡 ShieldVault hooks are not running: your data is NOT protected. Run /shieldvault status</Text></Box>)
    if (s.paused) return stack(
      <Box>
        <Text color="error" bold>⚠ 🛡 ShieldVault PAUSED: your data is not protected </Text>
        <Button key="resume" label="Resume" onPress={async () => { if (pointer) { await $.fs.write(pointer.paused_path, `resumed ${await $.clock.now()}`); await refresh($) } }} />
      </Box>
    )
    const report = () => { void $.ui.open({ id: PANE, title: 'ShieldVault report', focus: true, closeOnEscape: true }) }
    const stats = () => { void $.command.run({ command: 'shieldvault', args: 'stats' }) }
    const skill = (name: string) => () => { void $.command.run({ command: `shieldvault:${name}`, args: '' }) }
    const isDetails = await read($, details)
    const toggle = async () => { await update($, details, d => !d); await $.store.set('details', !isDetails) }
    const ev = await read($, fx)
    const live = !!ev && (await $.clock.now()) - ev.at <= FX_MS[ev.kind]
    const x = await read($, exposure)
    const props: FxProps = {
      total: s.shieldedTotal,
      restored: s.restored,
      blocked: s.blockedCount,
      failClosed: s.failClosed,
      types: Object.entries(s.shielded).sort((a, b) => b[1] - a[1]),
      lastBlock: s.lastBlock,
      risk: riskOf(x),
      working: e.props.isWorking,
      fx: live ? { seq: ev.seq, kind: ev.kind, delta: ev.delta, from: ev.from, label: ev.label } : null,
    }
    const summary = `ShieldVault ON · ${s.shieldedTotal} shielded · ${s.restored} restored · ${s.blockedCount} blocked${s.failClosed ? ` · ${s.failClosed} fail-closed` : ''}${s.lastBlock ? ` · last: ${s.lastBlock}` : ''}${props.risk ? ` · ${props.risk.text}` : ''}`
    const terminal = e.surface === 'terminal'
    const width = terminal ? e.props.bodyColumns : undefined

    let status: any
    if (terminal) {
      const { Client } = $.ui.resolve(e)
      status = <Client key="shield-fx" module="./shield-fx.tsx" props={props} flexGrow={1} />
    } else {
      // Native text, drawn crisp at the app's own sizes; only the 56px shield is a picture, so nothing is scaled down.
      const { Svg } = $.ui.resolve(e)
      const f = props.fx
      const event = f
        ? f.kind === 'block' ? { text: `⛔ BLOCKED ${f.label}`, tone: 'error' as const }
          : f.kind === 'restore' ? { text: `↩ ${f.delta} restored → ${f.label}`, tone: 'success' as const }
            : { text: `🔒 +${f.delta} encrypted → ${f.label}`, tone: 'suggestion' as const }
        : null
      const risk = props.risk
      const line = event ?? (e.props.isWorking ? { text: 'scanning tool output…', tone: undefined }
        : risk && risk.level !== 'low' ? { text: `⚠ ${risk.text}`, tone: risk.level === 'high' ? 'warning' as const : undefined }
          : { text: risk ? `secrets stay on this machine · ${risk.text}` : 'secrets stay on this machine', tone: undefined })
      const stat = (key: string, value: number, label: string, tone?: string) => (
        <Box key={key} flexDirection="column" alignItems="center">
          <Text size="heading" weight="bold" tabular color={tone}>{value.toLocaleString()}</Text>
          <Text size="caption" dimColor>{label}</Text>
        </Box>
      )
      status = (
        <Box flexDirection="row" alignItems="center" gap={2} flexGrow={1}>
          <Svg source={shieldIconSvg(props, live, summary)} alt={summary} width={56} height={56} isInteractive />
          <Box flexDirection="column" flexGrow={1} flexShrink={1}>
            <Box flexDirection="row" alignItems="center" gap={1}>
              <Text size="heading" weight="bold">ShieldVault</Text>
              <Text size="caption" weight="bold" color={s.failClosed ? 'error' : 'success'}>{s.failClosed ? `● ${s.failClosed} FAIL-CLOSED` : '● ON'}</Text>
            </Box>
            <Text size="footnote" weight={event ? 'semibold' : 'regular'} color={line.tone} dimColor={!line.tone} wrap="truncate-end">{line.text}</Text>
          </Box>
          {stat('shielded', s.shieldedTotal, 'kept from Claude', 'suggestion')}
          {stat('restored', s.restored, 'restored', s.restored ? 'success' : undefined)}
          {s.brokered > 0 && stat('brokered', s.brokered, 'keys brokered', 'success')}
          {stat('blocked', s.blockedCount, 'blocked', s.blockedCount ? 'error' : undefined)}
        </Box>
      )
    }
    // A coral-outlined card off the terminal: its own look, not another plugin's plain row.
    const card = (inner: any) => (terminal ? inner : <Box borderStyle="round" borderColor="#d97757" paddingX={1}>{inner}</Box>)

    if (!isDetails) {
      return stack(card(
        <Box flexDirection="row" alignItems="center" gap={1} width={width} flexGrow={1}>
          {status}
          <Button key="audit" plain label="Audit" onPress={skill('audit')} />
          <Button key="stats" plain label="Stats" onPress={stats} />
          <Button key="report" plain label="Report" onPress={report} />
          <Button key="details" plain label="Details" onPress={toggle} />
          {!terminal && <Link href={SITE} label="How it works ↗" />}
        </Box>
      ))
    }

    // Details: the security skills one click away, then the numbers in columns.
    const cols = columns(s, x)
    const metrics = (
      <Box flexDirection="row" gap={2}>
        {cols.map(c => (
          <Box key={c.key} flexDirection="column" {...(width === undefined ? { flexGrow: 1 } : { width: Math.max(12, Math.floor(width / cols.length) - 2) })}>
            <Text size="caption" dimColor>{c.label}</Text>
            <Text size="heading" weight="bold" tabular color={c.tone}>{c.value}</Text>
            <Text size="footnote" dimColor wrap="truncate-end">{c.sub}</Text>
          </Box>
        ))}
      </Box>
    )
    return stack(card(
      <Box flexDirection="column" width={width} gap={terminal ? 0 : 1} flexGrow={1}>
        <Box flexDirection="row" alignItems="center" gap={1}>
          {status}
          <Button key="compact" plain label="Compact" onPress={toggle} />
        </Box>
        <Box flexDirection="row" alignItems="center" gap={1} flexWrap="wrap">
          <Button key="audit" variant="primary" label="Audit" onPress={skill('audit')} />
          <Button key="exposure" plain label="Exposure" onPress={skill('exposure')} />
          <Button key="env" plain label="Env" onPress={skill('env-check')} />
          <Button key="git" plain label="Git leaks" onPress={skill('git-leaks')} />
          <Button key="perms" plain label="Permissions" onPress={skill('permissions')} />
          <Button key="guard" plain label="Guardrails" onPress={skill('guardrails')} />
          <Button key="launch" plain label="Launch check" onPress={skill('launch-check')} />
          <Box flexGrow={1} />
          <Link href={SITE} label="How it works ↗" />
          <Button key="rescan" plain label="Rescan" onPress={() => { void scanProject($) }} />
          <Button key="stats" plain label="Stats" onPress={stats} />
          <Button key="report" plain label="Report" onPress={report} />
        </Box>
        {terminal && <Text dimColor wrap="truncate-end">{'─'.repeat(e.props.bodyColumns)}</Text>}
        {metrics}
      </Box>
    ))
  }).catch(($, e, next) => next(e))

  // In the chat itself: a badge under each tool call ShieldVault acted on.
  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    const row = await next(e)
    if (e.props.isRunning || e.props.isInterrupted) return row
    const chip = chipOf(e.props.tool, e.props.input, e.props.output, e.props.isErrored)
    if (!chip) return row
    const { Box, Text } = $.ui.resolve(e)
    const tone = chip.kind === 'block' ? 'error' : chip.kind === 'restore' ? 'success' : 'suggestion'
    if (e.surface === 'desktop' || e.surface === 'vscode') {
      const { Svg } = $.ui.resolve(e)
      return <Box flexDirection="column">{row}<Svg source={chipSvg(chip)} alt={chip.text} /></Box>
    }
    // Mobile draws a card under the row when the Box holding both has a border.
    return (
      <Box flexDirection="column" {...(e.surface === 'mobile' ? { borderStyle: 'round' as const } : {})}>
        {row}
        <Text color={tone} dimColor={chip.kind === 'shield'}>  ⎿ {chip.text}</Text>
      </Box>
    )
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const s = await read($, snap)
    if (!s || s.paused || !s.shieldedTotal) return next(e)
    return next({ ...e, props: { ...e.props, suffix: `${e.props.suffix} · 🛡 ${s.shieldedTotal} shielded` } })
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const s = await read($, snap)
    if (!s) return <Box><Text>{statusText(null)}</Text></Box>
    const room = Math.max(3, (e.viewport?.rows ?? 30) - 12)
    const rows = s.events.slice(-room)
    return (
      <Box flexDirection="column">
        <Text bold>{s.paused ? '⚠ ShieldVault PAUSED' : '🛡 ShieldVault ON'} · {s.shieldedTotal} shielded · {s.restored} restored · {s.blockedCount} blocked · {s.failClosed} fail-closed</Text>
        <Text dimColor>By type: {Object.entries(s.shielded).map(([k, v]) => `${k} ${v}`).join(' · ') || 'none yet'}</Text>
        <Text dimColor>Policy: {s.policyPath}{s.policyUntrusted ? ' (not trusted)' : ''}</Text>
        <Text dimColor>No real values are stored in this report.</Text>
        <Text> </Text>
        <Box overflowX="scroll" flexDirection="column">
          <Text bold>{pad('time', 9)}{pad('tool', 22)}{pad('action', 12)}{pad('types', 22)}reason / destination</Text>
          {rows.length === 0 && <Text dimColor>No events yet.</Text>}
          {rows.map((ev, i) => (
            <Text key={`r${i}`} color={ev.action === 'blocked' || ev.action === 'fail-closed' ? 'error' : ev.action === 'restored' || ev.action === 'brokered' || ev.action === 'captured' ? 'success' : undefined}>
              {pad(ev.ts.slice(11, 19), 9)}{pad(ev.tool, 22)}{pad(ev.action, 12)}{pad((ev.types ?? []).join(',') + (ev.count ? ` ×${ev.count}` : ''), 22)}{ev.reason ?? ev.dest ?? ''}
            </Text>
          ))}
        </Box>
      </Box>
    )
  })
}

function pad(s: string, n: number): string {
  return s.length >= n ? s.slice(0, n - 1) + ' ' : s + ' '.repeat(n - s.length)
}
