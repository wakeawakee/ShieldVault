// Runs beside the page and turns the microphone into small pieces of 16,000 samples a second, each with its loudness.
registerProcessor('ear', class extends AudioWorkletProcessor {
  sum = 0; n = 0; at = 0; len = 0; power = 0; out = new Int16Array(800)
  process([[mono]]) {
    for (const v of mono ?? []) {
      this.sum += v; this.n++; this.at += 16000 / sampleRate
      if (this.at < 1) continue
      const s = Math.max(-1, Math.min(1, this.sum / this.n))
      this.at -= 1; this.sum = this.n = 0; this.power += s * s; this.out[this.len++] = s * 32767
      if (this.len < 800) continue
      this.port.postMessage({ pcm: this.out, loud: Math.sqrt(this.power / 800) })
      this.out = new Int16Array(800); this.len = 0; this.power = 0
    }
    return true
  }
})
