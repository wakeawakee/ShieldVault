// Search, copy buttons, the menu on phones, and the owner's visit counter.
const $ = id => document.getElementById(id), q = $('q'), hits = $('hits'), side = $('side')
$('menu').onclick = e => e.currentTarget.setAttribute('aria-expanded', side.classList.toggle('open'))
for (const b of document.querySelectorAll('.copy')) b.onclick = async () => {
  try { await navigator.clipboard.writeText(b.previousElementSibling.textContent); b.textContent = 'Copied' } catch { b.textContent = 'Select it to copy' }
  setTimeout(() => { b.textContent = 'Copy' }, 2000)
}
let parts
const load = () => parts ??= fetch('/docs/search.json').then(r => r.json()).catch(() => { parts = undefined; return [] })
q.onfocus = load
q.oninput = async () => {
  const words = q.value.toLowerCase().match(/[a-z0-9.]{2,}/g)
  hits.hidden = !words; hits.replaceChildren()
  if (!words) return
  const typed = q.value, found = (await load()).map(p => {
    const title = `${p.p} ${p.h}`.toLowerCase(), text = p.t.toLowerCase()
    return { p, score: words.every(w => title.includes(w) || text.includes(w)) ? words.reduce((n, w) => n + (title.includes(w) ? 5 : 1), 0) : 0, at: text.indexOf(words[0]) }
  }).filter(f => f.score).sort((a, b) => b.score - a.score).slice(0, 7)
  if (typed !== q.value) return
  hits.replaceChildren(...found.map(({ p, at }) => {
    const a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span'), from = Math.max(0, at - 40)
    a.href = p.u; b.textContent = p.h ? `${p.p}: ${p.h}` : p.p; s.textContent = (from ? '…' : '') + p.t.slice(from, from + 130) + '…'
    a.append(b, s); return a
  }))
  if (!found.length) { const p = document.createElement('p'); p.textContent = 'Nothing found. Try another word.'; hits.append(p) }
}
addEventListener('keydown', e => {
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus() }
  if (e.key === 'Escape') { hits.hidden = true; q.blur() }
  if (e.key === 'Enter' && document.activeElement === q) hits.querySelector('a')?.click()
})
addEventListener('click', e => { if (!e.target.closest('.find')) hits.hidden = true; else if (e.target.closest('#hits a')) hits.hidden = true })
const links = [...document.querySelectorAll('.toc a')]
if (links.length) {
  const spy = new IntersectionObserver(l => { for (const s of l) if (s.isIntersecting) for (const a of links) a.classList.toggle('on', a.hash === '#' + s.target.id) }, { rootMargin: '-70px 0px -70%' })
  for (const h of document.querySelectorAll('main h2')) spy.observe(h)
}
if (!location.hostname.endsWith('github.io') && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1') {
  let source = ''; try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) source = h } catch {}
  const what = ('Docs: ' + document.querySelector('h1').textContent).replace(/[^\p{L}\p{N} .,:?'()/-]/gu, '').slice(0, 60)
  const count = () => navigator.sendBeacon('/hit', JSON.stringify([{ kind: 'view', what: '', source }, { kind: 'section', what, source: '' }]))
  document.prerendering ? document.addEventListener('prerenderingchange', count, { once: true }) : count()
}
