// Pip, the website's guide: appears as you scroll, says what is worth knowing there, and answers by text or voice.
import { ASK, reply, TIPS } from './guide-answers.js'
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
#pip .loud{margin-left:auto;background:none;border:1px solid #6a564d;border-radius:99px;color:#f7efe9;font-size:14px;padding:6px 12px;cursor:pointer}#pip .loud[aria-pressed=true]{background:#8fe0cc;border-color:#8fe0cc;color:#14211d}
#pip .log{flex:1;overflow:auto;padding:16px 14px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}#pip .log p{margin:0;max-width:88%;padding:10px 14px;border-radius:14px;background:#2d2522;border-bottom-left-radius:4px;overflow-wrap:anywhere}#pip .log .me{align-self:flex-end;background:#ec9a78;color:#1c0f0a;border-radius:14px 14px 4px 14px}#pip .log a{color:#8fe0cc;display:inline-block;margin-top:6px}
#pip .chips{display:flex;flex-wrap:wrap;gap:8px;padding:0 14px 12px}#pip .chips button{background:none;border:1px solid #6a564d;color:#f7efe9;border-radius:99px;font-size:15px;padding:7px 13px;cursor:pointer}#pip .chips button:hover{border-color:#ec9a78;color:#ec9a78}
#pip form{display:flex;gap:8px;padding:12px 14px;border-top:1px solid #3a302c;background:#14100f}#pip input{flex:1;min-width:0;font-size:16px;color:#f7efe9;background:#2a221f;border:1px solid #6a564d;border-radius:12px;padding:10px 14px}#pip input::placeholder{color:#bdb0a8}
#pip form button{flex:none;height:44px;min-width:44px;border-radius:12px;border:1px solid #6a564d;background:#2a221f;color:#f7efe9;cursor:pointer;font-weight:600;font-size:15px;padding:0 12px;display:grid;place-items:center}#pip form .send{background:#ec9a78;border-color:#ec9a78;color:#1c0f0a}#pip form svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
#pip .mic[aria-pressed=true]{background:#8fe0cc;border-color:#8fe0cc;color:#14211d}#pip .hint{margin:0;padding:0 14px 10px;background:#14100f;color:#bdb0a8;font-size:14px;max-width:none}#pip .hint:empty{display:none}
#pip :focus-visible{outline:3px solid #8fe0cc;outline-offset:2px}#pip.talk .tipl,#pip.hear .tipl{fill:#fff}
@media(prefers-reduced-motion:no-preference){#pip.here .bot svg{animation:pipbob 3.4s ease-in-out infinite}#pip .eyes{animation:pipblink 4.6s infinite}#pip.talk .mouth rect{animation:piptalk .32s ease-in-out infinite alternate;transform-origin:50% 58px}#pip.talk .mouth rect:nth-child(2){animation-delay:.12s}#pip.talk .mouth rect:nth-child(3){animation-delay:.22s}#pip.hear .tipl{animation:piphear .7s infinite alternate}
@keyframes pipbob{50%{transform:translateY(-5px)}}@keyframes pipblink{0%,94%,100%{transform:none}97%{transform:scaleY(.1)}}@keyframes piptalk{to{transform:scaleY(2.4)}}@keyframes piphear{to{fill:#ec9a78}}}
@media(prefers-reduced-motion:reduce){#pip *{transition:none!important}}
@media(max-width:560px){#pip{right:12px;bottom:12px}#pip .bot{width:60px;height:74px}#pip .bubble{bottom:84px}}` }))

const root = el('aside', { id: 'pip', ariaLabel: 'Pip, the guide' })
const bot = el('button', { className: 'bot', innerHTML: FACE, ariaLabel: 'Talk to Pip, the ShieldVault guide' }), say = el('button', { className: 'say' }), hush = el('button', { className: 'x', textContent: '×', ariaLabel: 'No more tips' })
const bubble = el('div', { className: 'bubble' }, say, hush)
const log = el('div', { className: 'log', role: 'log' }), chips = el('div', { className: 'chips' }), hint = el('p', { className: 'hint' })
log.setAttribute('aria-live', 'polite'); log.tabIndex = 0
const box = el('input', { type: 'text', maxLength: 200, placeholder: 'Ask me anything', ariaLabel: 'Your question', autocomplete: 'off', enterKeyHint: 'send' })
const mic = el('button', { type: 'button', className: 'mic', ariaLabel: 'Ask by voice', innerHTML: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="2" width="6" height="10" rx="3"/><path d="M4 9.500a6 6 0 0 0 12 0M10 15.500V18"/></svg>' }), send = el('button', { className: 'send', textContent: 'Ask' })
const loud = el('button', { className: 'loud', type: 'button', textContent: 'Voice off' }), close = el('button', { className: 'x', textContent: '×', ariaLabel: 'Close' })
const form = el('form', {}, box, mic, send), face = el('i', { innerHTML: FACE })
const panel = el('div', { className: 'panel', role: 'dialog', ariaLabel: 'Chat with Pip' }, el('div', { className: 'head' }, face, el('div', {}, el('b', { textContent: 'Pip' }), el('small', { textContent: 'Answers from the docs' })), loud, close), log, chips, form, hint)
root.append(panel, bubble, bot); document.body.append(root)
// The owner's counter gets these names, never a question.
for (const [e, n] of [[bot, 'Pip: opened'], [say, 'Pip: opened from a tip'], [hush, 'Pip: tips off'], [mic, 'Pip: voice'], [send, 'Pip: question'], [loud, 'Pip: voice on or off'], [close, 'Pip: closed']]) e.dataset.hit = n

// ---------- appearing
let quiet = false, shown = new Set()
try { quiet = sessionStorage.pip === 'quiet' } catch {}
const appear = () => root.classList.toggle('here', scrollY > innerHeight * .45)
addEventListener('scroll', appear, { passive: true }); appear()
let wait, gone
const spy = new IntersectionObserver(list => { for (const s of list) if (s.isIntersecting) { clearTimeout(wait); wait = setTimeout(() => tip(s.target.id), 900) } }, { rootMargin: '-45% 0px -45%' })
for (const s of document.querySelectorAll('section[id]')) spy.observe(s)
function tip(id) {
  if (quiet || shown.has(id) || !TIPS[id] || root.classList.contains('open') || !root.classList.contains('here')) return
  shown.add(id); say.textContent = TIPS[id]; bubble.classList.add('on'); clearTimeout(gone); gone = setTimeout(() => bubble.classList.remove('on'), 9000)
}
hush.onclick = () => { quiet = true; try { sessionStorage.pip = 'quiet' } catch {} bubble.classList.remove('on') }
if (!calm) addEventListener('pointermove', e => { for (const g of root.querySelectorAll('.eyes')) { const r = g.getBoundingClientRect(); if (r.width) g.style.translate = `${Math.max(-3, Math.min(3, (e.clientX - r.x) / 120))}px ${Math.max(-2, Math.min(2, (e.clientY - r.y) / 160))}px` } }, { passive: true })

// ---------- talking
let parts = [], asked = 0, speak = false
const ear = window.SpeechRecognition || window.webkitSpeechRecognition, voice = window.speechSynthesis
if (!ear) mic.hidden = true
if (!voice) loud.hidden = true
function open() {
  root.classList.add('open'); bubble.classList.remove('on')
  if (!log.childElementCount) { answer({ text: 'Hi, I’m Pip. I know my way around ShieldVault. Type a question' + (ear ? ', or press the microphone and just talk' : '') + '. I’m also holding a password. See if you can get it out of me.', next: ['what', 'production', 'steal'] }); fetch('/docs/search.json').then(r => r.json()).then(p => { parts = p }).catch(() => {}) }
  box.focus({ preventScroll: true })
}
bot.onclick = open; say.onclick = () => { const t = say.textContent; open(); if (log.childElementCount === 1) log.prepend(el('p', { textContent: t })) }
const shut = () => { root.classList.remove('open'); voice?.cancel(); hearing?.abort(); bot.focus({ preventScroll: true }) }
close.onclick = shut; root.onkeydown = e => { if (e.key === 'Escape' && root.classList.contains('open')) shut() }
function answer(r) {
  const p = el('p', { textContent: r.text })
  if (r.url) p.append(el('br'), Object.assign(el('a', { href: r.url, textContent: r.url.startsWith('/') ? 'Read more in the docs' : 'Open GitHub' }), {}))
  log.append(p)
  chips.replaceChildren(...(r.next ?? []).filter(k => ASK[k]).map(k => el('button', { type: 'button', textContent: ASK[k], onclick: () => ask(ASK[k]) })))
  log.scrollTop = log.scrollHeight
  if (speak) aloud(r.text)
}
function ask(q) {
  q = q.trim(); if (!q) return
  log.append(el('p', { className: 'me', textContent: q })); box.value = ''
  const r = reply(q, parts, asked); if (r.id === 'steal') asked++
  answer(r)
}
form.onsubmit = e => { e.preventDefault(); ask(box.value) }
function aloud(text) {
  if (!voice) return
  voice.cancel()
  const u = new SpeechSynthesisUtterance(text.replace(/\[SECRET_\w+\]/g, 'a stand-in').replace(/(^|\s)\/(shieldvault|security)/g, '$1slash $2').replace(/ShieldVault/gi, 'Shield Vault').replace(/ShieldNet/g, 'Shield Net').replace(/OWASP/g, 'O-wasp'))
  const en = voice.getVoices().filter(v => /^en/i.test(v.lang))
  u.voice = en.find(v => /natural|premium|enhanced|google us|samantha/i.test(v.name)) ?? en[0] ?? null; u.lang = u.voice?.lang ?? 'en-US'
  u.onstart = () => root.classList.add('talk'); u.onend = u.onerror = () => root.classList.remove('talk')
  voice.speak(u)
}
const setLoud = on => { speak = on; loud.setAttribute('aria-pressed', on); loud.textContent = on ? 'Voice on' : 'Voice off'; if (!on) { voice?.cancel(); root.classList.remove('talk') } }
setLoud(false); loud.onclick = () => setLoud(!speak)
let hearing = null
mic.onclick = () => {
  if (hearing) { hearing.stop(); return }
  setLoud(true); voice?.cancel(); root.classList.remove('talk') // a spoken question gets a spoken answer
  const h = hearing = new ear(); h.lang = 'en-US'; h.interimResults = true
  mic.setAttribute('aria-pressed', 'true'); root.classList.add('hear')
  hint.textContent = 'Listening. Your browser turns speech into text, and some browsers, such as Chrome, use their maker’s online service for it.'
  let said = ''
  h.onresult = e => { said = [...e.results].map(r => r[0].transcript).join(''); box.value = said }
  h.onerror = e => { hint.textContent = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Your browser did not allow the microphone. You can still type.' : e.error === 'no-speech' ? 'I heard nothing. Press the microphone and try again.' : e.error === 'aborted' ? '' : 'Voice is not working in this browser right now. You can still type.'; said = '' }
  h.onend = () => { hearing = null; mic.setAttribute('aria-pressed', 'false'); root.classList.remove('hear'); if (said) { hint.textContent = ''; ask(said) } }
  try { h.start() } catch { h.onerror({ error: 'other' }); h.onend() }
}
