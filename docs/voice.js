// Notices when somebody starts and stops talking. Pieces are 50 ms long, see ear.js.
const START = 3, PAUSE = 14, BEFORE = 8, LONGEST = 400, NOBODY = 180
/** Give it each piece. It answers 'wait', 'talk' (you are speaking), 'done' (you finished) or 'nobody'. */
export function hearing() {
  let floor = 0.01, loudFor = 0, calmFor = 0, waited = 0, isTalking = false
  const kept = []
  return {
    kept,
    get heard() { return isTalking },
    take({ pcm, loud }) {
      // The room's own noise: falls at once, rises slowly, so a fan does not count as a voice.
      floor = loud < floor ? loud : Math.min(0.05, floor * 1.015 + 0.00002)
      const isLoud = loud > Math.max(0.01, floor * (isTalking ? 2 : 3))
      kept.push(pcm)
      if (!isTalking) {
        loudFor = isLoud ? loudFor + 1 : 0
        if (loudFor >= START) isTalking = true
        else if (kept.length > BEFORE) kept.shift() // the start of the first word is not lost
        return isTalking ? 'talk' : ++waited >= NOBODY ? 'nobody' : 'wait'
      }
      calmFor = isLoud ? 0 : calmFor + 1
      return calmFor >= PAUSE || kept.length >= LONGEST ? 'done' : 'talk'
    },
  }
}
/** The pieces as one sound file: 16,000 samples a second, one channel, 16 bits. */
export function wav(pieces) {
  const size = pieces.reduce((n, p) => n + p.length * 2, 0), v = new DataView(new ArrayBuffer(44 + size))
  const text = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)))
  text(0, 'RIFF'); v.setUint32(4, 36 + size, true); text(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); text(36, 'data'); v.setUint32(40, size, true)
  let at = 44
  for (const p of pieces) for (const s of p) { v.setInt16(at, s, true); at += 2 }
  return v.buffer
}
/** Hides what looks like a key before a question leaves the page. */
export const masked = text => text.replace(/\b(?:sk|pk|rk|gh[pousr]|github_pat|xox[a-z]|AKIA|AIza|eyJ|npm|whsec)[-_A-Za-z0-9.]{12,}|\b(?=[\w+/-]*\d)(?=[\w+/-]*[A-Za-z])[\w+/-]{24,}={0,2}/g, '[HIDDEN_KEY]')
/** The full sentences at the start of a text that is still being written, and the rest. */
export function sentences(text) {
  const done = text.match(/^[\s\S]*[.!?…](?=\s)/)?.[0] ?? ''
  return [done.split(/(?<=[.!?…])\s+/).filter(s => s.trim()), text.slice(done.length)]
}
