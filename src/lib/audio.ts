// Sound effects synthesised with Web Audio (no files) and speech via the
// browser's built-in text-to-speech voices.
let ctx: AudioContext | null = null
const ac = () => (ctx ??= new AudioContext())

function tone(freqs: number[], dur = 0.12, type: OscillatorType = "sine", gap = 0.09, vol = 0.18) {
  try {
    const a = ac()
    freqs.forEach((f, i) => {
      const o = a.createOscillator()
      const g = a.createGain()
      o.type = type
      o.frequency.value = f
      const t = a.currentTime + i * gap
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(vol, t + 0.01)
      g.gain.exponentialRampToValueAtTime(0.001, t + dur)
      o.connect(g).connect(a.destination)
      o.start(t)
      o.stop(t + dur + 0.02)
    })
  } catch {
    /* audio not available */
  }
}

export const sfx = {
  correct: () => tone([660, 880], 0.16, "triangle"),
  wrong: () => tone([220, 165], 0.2, "square", 0.12, 0.08),
  tap: () => tone([520], 0.05, "sine", 0, 0.08),
  complete: () => tone([523, 659, 784, 1047], 0.22, "triangle", 0.11),
}

export function speak(text: string, lang: string, slow = false) {
  if (typeof speechSynthesis === "undefined") return false
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang
  u.rate = slow ? 0.6 : 0.95
  const voice = speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase().startsWith(lang.toLowerCase().slice(0, 2)))
  if (voice) u.voice = voice
  speechSynthesis.speak(u)
  return true
}
