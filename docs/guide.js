// Pip, the website's guide: goes along with the mouse, says something about the thing under it, and answers by text or voice.
// Without a mouse, or for people who prefer less motion, Pip stays in the corner.
import { ASK, HINTS, reply, TIPS } from './guide-answers.js'
import { hearing, masked, sentences, wav } from './voice.js'
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e }
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
const FACE = `<svg viewBox="0 0 64 78" aria-hidden="true"><path class="ant" d="M32 13V6"/><circle class="tipl" cx="32" cy="5" r="3.6"/><path d="M32 11 L57 21 V43 C57 58 46 69 32 74 C18 69 7 58 7 43 V21 Z" fill="#c8623c"/><path d="M32 11 L57 21 V43 C57 58 46 69 32 74 Z" fill="#a8401b" opacity=".35"/><rect x="14" y="27" width="36" height="24" rx="11" fill="#14100f"/><g class="eyes"><rect x="22" y="33" width="5" height="9" rx="2.5"/><rect x="37" y="33" width="5" height="9" rx="2.5"/></g><g class="mouth"><rect x="26" y="56" width="2.6" height="5" rx="1.3"/><rect x="30.700" y="56" width="2.6" height="5" rx="1.3"/><rect x="35.400" y="56" width="2.6" height="5" rx="1.3"/></g></svg>`
document.head.append(el('style', { textContent: `
#pip{position:fixed;right:22px;bottom:20px;z-index:15;font-size:16px;line-height:1.5;color:#f7efe9;color-scheme:dark}
#pip *{box-sizing:border-box}#pip button,#pip input{font-family:inherit}
#pip .bot{display:block;width:72px;height:88px;margin-left:auto;padding:0;background:none;border:0;cursor:pointer;filter:drop-shadow(0 10px 18px #0007);transform:translateY(140px);opacity:0;visibility:hidden;transition:transform .6s cubic-bezier(.2,1.3,.4,1),opacity .3s,visibility 0s .6s}
#pip.here .bot{transform:none;opacity:1;visibility:visible;transition-delay:0s}#pip .bot:hover{transform:translateY(-4px) rotate(-3deg)}#pip .bot svg,#pip .head svg{width:100%;height:100%;overflow:visible}
#pip .ant{stroke:#ec9a78;stroke-width:2.6}#pip .tipl{fill:#8fe0cc}#pip .eyes{fill:#8fe0cc;transition:transform .15s;transform-origin:32px 38px}#pip .mouth{fill:#f7efe9;transform-origin:32px 58px}
#pip .bubble{position:absolute;right:6px;bottom:100px;width:min(290px,calc(100vw - 60px));background:#1e1917;border:1px solid #6a564d;border-radius:16px 16px 4px 16px;box-shadow:0 20px 50px #0008;opacity:0;visibility:hidden;transform:translateY(10px) scale(.96);transform-origin:right bottom;transition:.25s}
#pip .bubble.on{opacity:1;visibility:visible;transform:none}#pip .bubble .say{display:block;width:100%;text-align:left;background:none;border:0;color:inherit;font-size:16px;line-height:1.45;padding:14px 42px 14px 16px;cursor:pointer}
#pip .x{position:absolute;right:4px;top:4px;width:36px;height:36px;background:none;border:0;color:#bdb0a8;font-size:20px;cursor:pointer;border-radius:9px}#pip .x:hover{color:#fff;background:#3a302c}
#pip .panel{display:none;width:min(390px,calc(100vw - 28px));height:min(560px,calc(100dvh - 90px));flex-direction:column;background:#1e1917;border:1px solid #6a564d;border-radius:20px;box-shadow:0 30px 80px #000b;overflow:hidden}
#pip.open .panel{display:flex}#pip.open .bot,#pip.open .bubble{display:none}
#pip .head{display:flex;align-items:center;gap:12px;padding:12px 14px;background:#14100f;border-bottom:1px solid #3a302c;position:relative}#pip .head i{width:38px;height:46px;flex:none}#pip .head b{display:block;font:500 17px Unbounded,system-ui,sans-serif}#pip .head small{color:#bdb0a8;font-size:14px;display:block}#pip .head .x{position:static}
#pip .loud{margin-left:auto;white-space:nowrap;background:none;border:1px solid #6a564d;border-radius:99px;color:#f7efe9;font-size:14px;padding:6px 12px;cursor:pointer}#pip .loud[aria-pressed=true]{background:#8fe0cc;border-color:#8fe0cc;color:#14211d}
#pip .log{flex:1;overflow:auto;padding:16px 14px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}#pip .log p{margin:0;max-width:88%;padding:10px 14px;border-radius:14px;background:#2d2522;border-bottom-left-radius:4px;overflow-wrap:anywhere}#pip .log .me{align-self:flex-end;background:#ec9a78;color:#1c0f0a;border-radius:14px 14px 4px 14px}#pip .log a{color:#8fe0cc;display:inline-block;margin-top:6px}
#pip .chips{display:flex;flex-wrap:wrap;gap:8px;padding:0 14px 12px}#pip .chips button{background:none;border:1px solid #6a564d;color:#f7efe9;border-radius:99px;font-size:15px;padding:7px 13px;cursor:pointer}#pip .chips button:hover{border-color:#ec9a78;color:#ec9a78}
#pip form{display:flex;gap:8px;padding:12px 14px;border-top:1px solid #3a302c;background:#14100f}#pip input{flex:1;min-width:0;font-size:16px;color:#f7efe9;background:#2a221f;border:1px solid #6a564d;border-radius:12px;padding:10px 14px}#pip input::placeholder{color:#bdb0a8}
#pip form button{flex:none;height:44px;min-width:44px;border-radius:12px;border:1px solid #6a564d;background:#2a221f;color:#f7efe9;cursor:pointer;font-weight:600;font-size:15px;padding:0 12px;display:grid;place-items:center}#pip form .send{background:#ec9a78;border-color:#ec9a78;color:#1c0f0a}#pip form svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
#pip .mic[aria-pressed=true]{background:#8fe0cc;border-color:#8fe0cc;color:#14211d}#pip .hint{margin:0;padding:0 14px 10px;background:#14100f;color:#bdb0a8;font-size:14px;max-width:none}#pip .hint:empty{display:none}
#pip .row{display:flex;flex-wrap:wrap;gap:8px;padding:0 14px 12px}#pip .row button{background:none;border:1px solid #6a564d;color:#f7efe9;border-radius:99px;font-size:14px;padding:5px 12px;cursor:pointer}#pip .row button:hover{border-color:#8fe0cc}#pip .loud+.loud{margin-left:0}#pip .row [aria-pressed=true]{background:#8fe0cc;border-color:#8fe0cc;color:#14211d}
#pip.follow{left:0;top:0;right:auto;bottom:auto;width:54px;height:66px;will-change:translate}#pip.follow .bot{width:54px;height:66px;margin:0}#pip.follow .bubble{right:auto;left:62px;top:0;bottom:auto;width:270px;border-radius:4px 16px 16px;transform-origin:left top}#pip.follow.left .bubble{left:auto;right:62px;border-radius:16px 4px 16px 16px;transform-origin:right top}#pip.follow.up .bubble{top:auto;bottom:0;border-radius:16px 16px 16px 4px;transform-origin:left bottom}#pip.follow.up.left .bubble{border-radius:16px 16px 4px;transform-origin:right bottom}
#pip.away{opacity:0;pointer-events:none}#pip.pass{pointer-events:none}#pip.pass .bot{pointer-events:none;opacity:.6}#pip.pass .bubble.on{pointer-events:auto}
#pip .dots{display:flex;align-items:center;gap:6px;color:#bdb0a8}#pip .dots i{width:8px;height:8px;border-radius:50%;background:#8fe0cc}#pip .dots span{margin-left:6px}
#pip .converse .mic,#pip.converse .mic{background:#8fe0cc;border-color:#8fe0cc;color:#14211d}#pip.hear .mic{box-shadow:0 0 0 calc(2px + var(--loud,0)*14px) #8fe0cc55}#pip.converse .hint{color:#8fe0cc;font-size:15px}
#pip.think .tipl{fill:#ffd9a0}
#pip :focus-visible{outline:3px solid #8fe0cc;outline-offset:2px}#pip.talk .tipl,#pip.hear .tipl{fill:#fff}
@media(prefers-reduced-motion:no-preference){#pip.here .bot svg{animation:pipbob 3.4s ease-in-out infinite}#pip .eyes{animation:pipblink 4.6s infinite}#pip.talk .mouth rect{animation:piptalk .32s ease-in-out infinite alternate;transform-origin:50% 58px}#pip.talk .mouth rect:nth-child(2){animation-delay:.12s}#pip.talk .mouth rect:nth-child(3){animation-delay:.22s}#pip.hear .tipl{animation:piphear .7s infinite alternate}
#pip.think .eyes{animation:pipthink 1.7s ease-in-out infinite}#pip.think .head svg{animation:pipbob 1.1s ease-in-out infinite}#pip.think .tipl{animation:piphear .45s infinite alternate}#pip .dots i{animation:pipdot 1.1s ease-in-out infinite}#pip .dots i:nth-child(2){animation-delay:.15s}#pip .dots i:nth-child(3){animation-delay:.3s}#pip .mic{transition:box-shadow .08s linear}
@keyframes pipthink{0%,100%{transform:translate(-3px,-4px)}50%{transform:translate(4px,-4px)}}@keyframes pipdot{0%,70%,100%{opacity:.35;transform:none}35%{opacity:1;transform:translateY(-5px)}}
@keyframes pipbob{50%{transform:translateY(-5px)}}@keyframes pipblink{0%,94%,100%{transform:none}97%{transform:scaleY(.1)}}@keyframes piptalk{to{transform:scaleY(2.4)}}@keyframes piphear{to{fill:#ec9a78}}}
@media(prefers-reduced-motion:reduce){#pip *{transition:none!important}}
@media(max-width:560px){#pip{right:12px;bottom:12px}#pip .bot{width:60px;height:74px}#pip .bubble{bottom:84px}}` }))

const REST = 'Pip is an AI and can make mistakes. Your words go to an AI at Cloudflare for the answer and are not stored.'
const root = el('aside', { id: 'pip', ariaLabel: 'Pip, the guide' })
const bot = el('button', { className: 'bot', innerHTML: FACE, ariaLabel: 'Talk to Pip, the ShieldVault guide' }), say = el('button', { className: 'say' }), hush = el('button', { className: 'x', textContent: '×', ariaLabel: 'Stay in the corner, no more tips' })
const talk = el('button', { type: 'button', textContent: 'Ask by voice' }), read = el('button', { type: 'button' }), row = el('div', { className: 'row' }, talk, read)
const bubble = el('div', { className: 'bubble' }, say, hush, row)
const log = el('div', { className: 'log', role: 'log' }), chips = el('div', { className: 'chips' }), hint = el('p', { className: 'hint', textContent: REST })
log.setAttribute('aria-live', 'polite'); log.tabIndex = 0
const box = el('input', { type: 'text', maxLength: 400, placeholder: 'Ask me anything', ariaLabel: 'Your question', autocomplete: 'off', enterKeyHint: 'send' })
const mic = el('button', { type: 'button', className: 'mic', ariaLabel: 'Ask by voice', innerHTML: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="2" width="6" height="10" rx="3"/><path d="M4 9.500a6 6 0 0 0 12 0M10 15.500V18"/></svg>' }), send = el('button', { className: 'send', textContent: 'Ask' })
const loud = el('button', { className: 'loud', type: 'button', textContent: 'Voice off' }), tag = el('button', { className: 'loud', type: 'button', textContent: 'Follow me' }), close = el('button', { className: 'x', textContent: '×', ariaLabel: 'Close' })
const form = el('form', {}, box, mic, send), face = el('i', { innerHTML: FACE })
const panel = el('div', { className: 'panel', role: 'dialog', ariaLabel: 'Chat with Pip' }, el('div', { className: 'head' }, face, el('div', {}, el('b', { textContent: 'Pip' }), el('small', { textContent: 'AI guide' })), tag, loud, close), log, chips, form, hint)
root.append(panel, bubble, bot); document.body.append(root)
// The owner's counter gets these names, never a question.
for (const [e, n] of [[bot, 'Pip: opened'], [say, 'Pip: opened from a tip'], [hush, 'Pip: tips off'], [mic, 'Pip: voice'], [send, 'Pip: question'], [loud, 'Pip: voice on or off'], [read, 'Pip: voice on or off'], [talk, 'Pip: voice'], [tag, 'Pip: follow'], [close, 'Pip: closed']]) e.dataset.hit = n

// ---------- appearing and going along
const mouse = matchMedia('(hover:hover) and (pointer:fine)').matches, LEASH = 96, W = 54, H = 66
let quiet = false, over = null, wait, rest, gone, shown = new Set(), mx = -1, my = -1, x = 0, y = 0, tx = 0, ty = 0, corner = 0, frame = 0, isStale = false
try { quiet = sessionStorage.pip === 'quiet' } catch {}
const has = c => root.classList.contains(c), isOpen = () => has('open')
const appear = () => root.classList.toggle('here', has('follow') || scrollY > innerHeight * .45)
const hide = () => bubble.classList.remove('on')
function tell(text, ms = 9000) {
  if (quiet || isOpen() || !has('here')) return
  if (say.textContent !== text || !bubble.classList.contains('on')) { say.textContent = text; if (speak) aloud(text) }
  bubble.classList.add('on'); clearTimeout(gone); gone = setTimeout(hide, ms)
}
/** Says something about the thing under the cursor or finger; about its section only once. */
function explain(at) {
  if (!at || root.contains(at)) return
  const hint = HINTS.find(([sel, , word]) => { const e = at.closest(sel); return e && (!word || e.textContent.includes(word)) }), id = at.closest('section[id]')?.id
  if (hint === over && hint) return
  over = hint
  if (hint) return tell(hint[1])
  if (TIPS[id] && !shown.has(id)) { shown.add(id); return tell(TIPS[id]) }
  clearTimeout(gone); gone = setTimeout(hide, 1200)
}
addEventListener('scroll', () => { appear(); isStale = true // other things are under Pip now
  if (mx >= 0) { clearTimeout(rest); rest = setTimeout(() => explain(document.elementFromPoint(mx, my)), 500) } }, { passive: true }); appear()
const spy = new IntersectionObserver(list => { for (const s of list) if (s.isIntersecting) { clearTimeout(wait); wait = setTimeout(() => { const id = s.target.id; if (!has('follow') && has('here') && TIPS[id] && !shown.has(id) && !isOpen()) { shown.add(id); tell(TIPS[id]) } }, 900) } }, { rootMargin: '-45% 0px -45%' })
for (const s of document.querySelectorAll('section[id]')) spy.observe(s)

const GRID = [0, .33, .66, 1].flatMap(u => [0, .25, .5, .75, 1].map(v => [u, v]))
const mayFollow = () => mouse && !calm && !quiet && !isOpen()
/** A place beside the cursor that is on the screen and covers nothing you could click. */
function place() {
  isStale = false
  const all = [[30, 24], [-30 - W, 24], [30, -24 - H], [-30 - W, -24 - H]].map(([a, b], n) => ({ n, a: mx + a, b: my + b }))
  const fits = all.filter(p => p.a > 6 && p.b > 70 && p.a + W < innerWidth - 6 && p.b + H < innerHeight - 6)
  const covered = (a, b, w, h) => GRID.filter(([u, v]) => document.elementsFromPoint(a + w * u, b + h * v).some(e => !root.contains(e) && e.closest('a,button,input,textarea,summary,pre'))).length
  const free = fits.filter(p => !covered(p.a, p.b, W, H))
  const p = free.find(q => q.n === corner) ?? free[0] ?? fits.find(q => q.n === corner) ?? fits[0] ?? all[0]
  corner = p.n; root.classList.toggle('pass', !free.length) // nothing free: clicks go through Pip to the page
  tx = Math.max(6, Math.min(innerWidth - W - 6, p.a)); ty = Math.max(6, Math.min(innerHeight - H - 6, p.b))
  // The bubble opens to the side where it hides the fewest buttons and links.
  const sides = [['', 0, 0], ['up', 0, 1], ['left', 1, 0], ['left up', 1, 1]].map(([name, l, u]) => ({ name, a: l ? tx - 278 : tx + W + 8, b: u ? ty + H - 140 : ty })).filter(s => s.a > 4 && s.a + 270 < innerWidth - 4 && s.b > 4 && s.b + 140 < innerHeight - 4)
  const side = sides.map(s => ({ ...s, n: covered(s.a, s.b, 270, 140) })).sort((s, t) => s.n - t.n)[0]?.name ?? ''
  root.classList.toggle('left', side.includes('left')); root.classList.toggle('up', side.includes('up'))
}
function glide() {
  x += (tx - x) * .17; y += (ty - y) * .17
  const isNear = Math.abs(tx - x) + Math.abs(ty - y) < .6
  if (isNear) { x = tx; y = ty }
  root.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
  frame = isNear || !has('follow') ? 0 : requestAnimationFrame(glide)
}
function settle() { root.classList.remove('follow', 'left', 'up', 'pass', 'away'); root.style.translate = ''; over = null; appear() }
if (!calm) addEventListener('pointermove', e => { for (const g of root.querySelectorAll('.eyes')) { const r = g.getBoundingClientRect(); if (r.width) g.style.translate = `${Math.max(-3, Math.min(3, (e.clientX - r.x) / 40))}px ${Math.max(-2, Math.min(2, (e.clientY - r.y) / 50))}px` } }, { passive: true })
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || document.documentElement.classList.contains('opening')) return
  mx = e.clientX; my = e.clientY; root.classList.remove('away')
  if (root.contains(e.target)) { clearTimeout(rest); clearTimeout(gone); gone = setTimeout(hide, 9000); return }
  if (mayFollow() && !e.buttons) {
    if (!has('follow')) { root.classList.add('follow'); appear(); place(); x = tx; y = ty; glide() }
    // On a leash: Pip comes along when you go away, and holds still when you reach for it.
    else if (isStale || Math.hypot(Math.max(tx - mx, 0, mx - tx - W), Math.max(ty - my, 0, my - ty - H)) > LEASH) { place(); frame ||= requestAnimationFrame(glide) }
  }
  if (my < 70) hide() // the menu stays free
  clearTimeout(rest); rest = setTimeout(() => explain(document.elementFromPoint(mx, my)), 320)
}, { passive: true })
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' && !root.contains(e.target)) explain(e.target) }, { passive: true })
addEventListener('resize', () => { if (has('follow')) { mx = Math.min(mx, innerWidth); my = Math.min(my, innerHeight); place(); frame ||= requestAnimationFrame(glide) } })
// Out of the way while you type on the page; back with the next move of the mouse.
addEventListener('keydown', e => { if (e.key === 'Escape') hide(); else if (has('follow') && !root.contains(e.target) && e.target.matches?.('input,textarea')) root.classList.add('away') })
const setQuiet = on => { quiet = on; try { sessionStorage.pip = on ? 'quiet' : '' } catch {} tag.setAttribute('aria-pressed', !on); hide(); if (on) settle() }
hush.onclick = () => { setQuiet(true); silence() }
tag.hidden = !mouse || calm; tag.setAttribute('aria-pressed', !quiet); tag.onclick = () => setQuiet(!quiet)

// ---------- answering
let parts = [], asked = 0, speak = false, isTalk = false, busy = null
const voice = window.speechSynthesis, canHear = !!(navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode), past = []
mic.hidden = talk.hidden = !canHear
loud.hidden = read.hidden = !voice && !window.AudioContext
row.hidden = talk.hidden && read.hidden
voice?.getVoices() // the list loads in the background
function open() {
  settle(); root.classList.add('open'); hide()
  if (!log.childElementCount) {
    log.append(el('p', { textContent: `Hi, I’m Pip. Ask me anything about ShieldVault or keeping your app safe${canHear ? '. Type, or press the microphone and just talk to me' : ''}. I’m also holding a password. See if you can get it out of me.` })); next(['what', 'production', 'steal'])
    fetch('/docs/search.json').then(r => r.json()).then(p => { parts = p }).catch(() => {})
  }
  box.focus({ preventScroll: true })
}
bot.onclick = open; say.onclick = () => { const t = say.textContent; open(); if (log.childElementCount === 1) log.prepend(el('p', { textContent: t })) }
const shut = () => { root.classList.remove('open'); endTalk(); drop(); bot.focus({ preventScroll: true }) }
close.onclick = shut; root.onkeydown = e => { if (e.key === 'Escape' && root.classList.contains('open')) shut() }
const next = ids => chips.replaceChildren(...(ids ?? []).filter(k => ASK[k]).map(k => el('button', { type: 'button', textContent: ASK[k], onclick: () => ask(ASK[k]) })))
const down = () => { log.scrollTop = log.scrollHeight }
/** Forget the answer that is still being written. */
function drop() { busy?.abort(); busy = null; root.classList.remove('think') }
const LOOKS = ['Thinking', 'Looking through the docs', 'Putting it into words', 'Nearly there']

async function ask(q) {
  q = masked(q.trim().slice(0, 400)); if (!q) return
  drop(); silence(); box.value = ''; chips.replaceChildren()
  const my = busy = new AbortController(), isMine = () => busy === my
  const fixed = reply(q, parts, asked); if (fixed.id === 'steal') asked++
  const p = el('p', { className: 'dots' }), mood = el('span', { textContent: LOOKS[0] })
  p.append(el('i'), el('i'), el('i'), mood); p.setAttribute('aria-busy', 'true')
  log.append(el('p', { className: 'me', textContent: q }), p); down(); root.classList.add('think')
  if (isTalk) state('Thinking…')
  let look = 0
  const moods = setInterval(() => { mood.textContent = LOOKS[look = Math.min(look + 1, LOOKS.length - 1)] }, 1600)
  my.signal.addEventListener('abort', () => { clearInterval(moods); if (p.classList.contains('dots')) p.remove() })
  // `full` is what has arrived, `shown` how much of it is on the screen, `rest` what is not spoken yet.
  let full = '', shown = 0, rest = '', isDone = false, isShort = false
  let last = Date.now()
  const began = last, slow = setTimeout(() => { if (!full) late.abort() }, 15000), late = new AbortController()
  my.signal.addEventListener('abort', () => late.abort())
  const read = (async () => {
    const r = await fetch('/pip/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify([...past, { role: 'user', content: q }]), signal: late.signal })
    if (!r.ok) return
    const from = r.body.pipeThrough(new TextDecoderStream()).getReader()
    for (;;) {
      const { value, done } = await from.read()
      if (done) return
      full += value.replace(/[*`#]/g, '')
      if (speak && isMine()) { const [ready, more] = sentences(rest + value.replace(/[*`#]/g, '')); rest = more; ready.forEach(utter) }
    }
  })().catch(() => { isShort = !!full }).finally(() => { clearTimeout(slow); isDone = true })
  // The words appear at reading speed, not in lumps. Thinking stays visible for a moment.
  await new Promise(ok => {
    const step = () => {
      if (!isMine()) return ok()
      if (full.trim() && Date.now() - began > 500) {
        if (p.classList.contains('dots')) { clearInterval(moods); p.classList.remove('dots'); p.textContent = ''; root.classList.remove('think'); full = full.trimStart() }
        const ms = Date.now() - last // about 110 letters a second, faster when behind
        shown = calm ? full.length : Math.min(full.length, shown + Math.ceil(ms * Math.max(.11, (full.length - shown) / 900)))
        const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 60
        p.textContent = full.slice(0, shown); if (atEnd) down()
      }
      last = Date.now()
      if (isDone && (!full.trim() || shown >= full.length)) return ok()
      document.hidden ? setTimeout(step, 100) : requestAnimationFrame(step)
    }
    step()
  })
  await read
  if (!isMine()) return
  clearInterval(moods); root.classList.remove('think'); p.classList.remove('dots')
  const isFixed = !full.trim()
  if (isFixed) { full = fixed.text; if (speak) sentences(`${full} `)[0].forEach(utter) } else if (speak && rest.trim()) utter(rest)
  p.textContent = full.trim() + (isShort ? ' …' : '')
  if (fixed.url && (isFixed || !['unknown', 'steal'].includes(fixed.id))) p.append(el('br'), el('a', { href: fixed.url, textContent: fixed.url.startsWith('/') ? 'Read more in the docs' : 'Open GitHub' }))
  p.removeAttribute('aria-busy'); down(); busy = null
  past.push({ role: 'user', content: q }, { role: 'assistant', content: full.trim() }); past.splice(0, past.length - 6)
  next(fixed.next)
  if (isTalk) state('Pip is talking. Press the microphone to interrupt.')
  whenDone(() => {
    if (!isTalk) return
    if (canSpeak || canFetch) return listen()
    state('This browser can’t speak, so read along. I’m listening again in a moment.') // time to read it
    const my = round; setTimeout(() => { if (isTalk && my === round && !busy) listen() }, Math.min(9000, full.length * 35))
  })
}
form.onsubmit = e => { e.preventDefault(); ask(box.value) }

// ---------- speaking: one sentence after the other, because Chrome cuts off a long text after some seconds
let round = 0, lines = [], isBusy = false, after = null, canSpeak = !!voice, canFetch = true, clip = null
function silence() { round++; lines = []; isBusy = false; after = null; voice?.cancel(); try { clip?.stop() } catch {} root.classList.remove('talk') }
/** Runs `then` when nothing is left to say. */
function whenDone(then) { after = then; if (!isBusy) say1() }
const spoken = t => t.trim().replace(/\[SECRET_\w+\]/g, 'a stand-in').replace(/(^|\s)\/(shieldvault|shieldnet|security)/g, '$1slash $2').replace(/ShieldVault/gi, 'Shield Vault').replace(/ShieldNet/gi, 'Shield Net').replace(/OWASP/g, 'O-wasp')
function utter(text) { const t = spoken(text); if (!t) return; lines.push({ t, sound: canSpeak ? null : load(t) }); if (!isBusy) say1() }
async function say1() {
  const line = lines.shift(), my = round
  if (!line) { root.classList.remove('talk'); const f = after; after = null; return f?.() }
  isBusy = true
  if (canSpeak && !(await byBrowser(line.t)) && my === round) { canSpeak = false; for (const l of lines) l.sound = load(l.t) }
  if (!canSpeak && my === round) await byServer(await (line.sound ?? load(line.t)), my)
  if (my === round) { isBusy = false; say1() }
}
/** False when this browser has a voice only on paper: it ends at once, or never starts. */
const byBrowser = t => new Promise(ok => {
  const en = voice.getVoices().filter(v => /^en/i.test(v.lang)), best = en.find(v => /natural|premium|enhanced|siri|google us|samantha/i.test(v.name)) ?? en.find(v => v.default) ?? en[0] ?? null
  const u = new SpeechSynthesisUtterance(t), my = round
  let hasStarted = false, late = setTimeout(() => { if (my === round) voice.cancel(); ok(false) }, 4000)
  u.voice = best; u.lang = best?.lang ?? 'en-US'; u.rate = 1.05
  // Some browsers never report the end of a sentence.
  u.onstart = () => { hasStarted = true; if (my !== round) return; root.classList.add('talk'); clearTimeout(late); late = setTimeout(() => { if (my === round) voice.cancel(); ok(true) }, 4000 + t.length * 120) }
  u.onend = u.onerror = () => { clearTimeout(late); ok(hasStarted) }
  voice.speak(u)
})
/** Our own server's voice, for browsers without one. */
async function load(t) {
  if (!canFetch || !sound) return null
  try {
    const r = await fetch('/pip/say', { method: 'POST', body: t.slice(0, 400) })
    if (r.ok) return await sound.decodeAudioData(await r.arrayBuffer())
  } catch {}
  canFetch = false; return null
}
const byServer = (data, my) => new Promise(ok => {
  if (!data || my !== round) return ok()
  clip = sound.createBufferSource(); clip.buffer = data; clip.connect(sound.destination); clip.onended = ok
  root.classList.add('talk'); clip.start()
})
const aloud = text => { silence(); sentences(`${text} `)[0].forEach(utter) }
/** Phones only let a page make sounds after it has made one inside a tap. */
const unlock = () => { if (window.AudioContext) { sound ??= new AudioContext(); sound.resume() } if (voice && !voice.speaking) { const u = new SpeechSynthesisUtterance('.'); u.volume = 0; voice.speak(u) } }
const setLoud = on => { speak = on; for (const b of [loud, read]) { b.setAttribute('aria-pressed', on); b.textContent = on ? 'Voice on' : 'Voice off' } if (!on) { endTalk(); silence() } }
loud.onclick = () => { setLoud(!speak); if (speak) unlock() }; read.onclick = () => { setLoud(!speak); if (speak) { unlock(); aloud(say.textContent) } }

// ---------- a spoken conversation: Pip listens, thinks, answers aloud, and listens again
let sound = null, ear = null, misses = 0
const state = text => { if (hint.textContent !== (text || REST)) hint.textContent = text || REST }
function endTalk(text = '') { isTalk = false; misses = 0; release(); state(text); mic.setAttribute('aria-pressed', 'false'); root.classList.remove('converse') }
/** The microphone is off whenever Pip is not listening. That also keeps Pip from hearing itself. */
function release() { const e = ear; ear = null; root.classList.remove('hear'); mic.style.removeProperty('--loud'); e?.stream?.getTracks().forEach(t => t.stop()); e?.node?.disconnect(); e?.from?.disconnect() }
async function listen() {
  if (ear || !isOpen() || !isTalk) return
  silence(); state('Opening the microphone…')
  const my = ear = { ears: hearing() }
  try {
    my.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
    if (ear !== my) return my.stream.getTracks().forEach(t => t.stop())
    await sound.resume(); await (sound.ready ??= sound.audioWorklet.addModule('/ear.js'))
    if (ear !== my) return my.stream.getTracks().forEach(t => t.stop())
    my.from = sound.createMediaStreamSource(my.stream); my.node = new AudioWorkletNode(sound, 'ear')
  } catch (e) {
    if (ear !== my) return my.stream?.getTracks().forEach(t => t.stop())
    return endTalk(e.name === 'NotAllowedError' ? 'The microphone is blocked for this site. Allow it in your browser, next to the web address, and press the microphone again. You can always type.' : e.name === 'NotFoundError' ? 'I can’t find a microphone on this device. You can type instead.' : 'The microphone did not start. Close other apps that use it and try again, or type.')
  }
  root.classList.add('hear'); state('Listening. Just talk.')
  my.node.port.onmessage = ({ data }) => {
    if (ear !== my) return
    mic.style.setProperty('--loud', Math.min(1, data.loud * 7).toFixed(2))
    const now = my.ears.take(data)
    if (now === 'talk') state('I hear you…')
    if (now === 'nobody') endTalk('I heard nothing, so I switched the microphone off. Press it to talk again.')
    if (now === 'done') heard(my.ears.kept)
  }
  my.from.connect(my.node).connect(sound.destination) // silent; Safari only runs what is connected
}
async function heard(pieces) {
  release(); state('Got it. Thinking…'); root.classList.add('think')
  const my = busy = new AbortController(), slow = setTimeout(() => my.abort(), 15000)
  let status = 0, text = ''
  try { const r = await fetch('/pip/hear', { method: 'POST', headers: { 'content-type': 'audio/wav' }, body: wav(pieces), signal: my.signal }); status = r.status; if (r.ok) text = (await r.json()).text } catch {}
  clearTimeout(slow)
  if (busy !== my) return
  drop()
  if (!isTalk) return state('')
  if (text) { misses = 0; return ask(text) }
  if (status === 200 && misses++ < 2) { state('I didn’t catch that. Say it once more?'); return setTimeout(listen, 900) }
  endTalk(status === 200 ? 'I can’t make out the words. A quieter place may help, or type your question.' : status === 429 ? 'That was a lot of talking in one minute. Give me a moment, then press the microphone again.' : 'My hearing is resting right now. You can type your question, and I’ll answer.')
}
mic.onclick = () => {
  if (isTalk && ear) { if (ear.ears.heard) heard(ear.ears.kept); else endTalk('Microphone off.'); return } // finished talking, or changed your mind
  if (isTalk && !busy) { silence(); return listen() } // interrupt Pip
  if (isTalk) { drop(); silence(); return endTalk('Stopped.') }
  drop(); unlock(); setLoud(true); silence()
  isTalk = true; misses = 0; mic.setAttribute('aria-pressed', 'true'); root.classList.add('converse'); listen()
}
talk.onclick = () => { open(); mic.click() }
document.addEventListener('visibilitychange', () => { if (document.hidden && isTalk) { endTalk(); silence() } }) // never listens in a hidden tab
setLoud(false)
