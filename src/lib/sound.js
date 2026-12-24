// Petits bruitages générés avec Web Audio : aucun fichier son à charger.
import { store } from './store.js'

let ctx = null

function ac() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  // « suspended », ou « interrupted » sur iPad après un passage en arrière-plan.
  if (ctx.state !== 'running') ctx.resume().catch(() => {})
  return ctx
}

/** Le même son que les bruitages, pour la voix enregistrée (déjà débloqué par le premier geste). */
export const audioContext = () => ac()

/** À appeler lors du premier geste de l'enfant (obligatoire sur iPad). */
export function unlockAudio() {
  // iPad (Safari 16.4+) : les bruitages jouent même quand la tablette est en mode silencieux.
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'
  } catch {}
  ac()
}

function tone(freq, start, dur, { type = 'triangle', gain = 0.16, slide = 0 } = {}) {
  const c = ac()
  if (!c) return
  const t0 = c.currentTime + start
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t0)
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(c.destination)
  o.start(t0)
  o.stop(t0 + dur + 0.05)
}

function noise(start, dur, gain = 0.35) {
  const c = ac()
  if (!c) return
  const len = Math.floor(c.sampleRate * dur)
  const buffer = c.createBuffer(1, len, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
  const src = c.createBufferSource()
  src.buffer = buffer
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 1400
  filter.Q.value = 0.8
  const g = c.createGain()
  g.gain.value = gain
  src.connect(filter).connect(g).connect(c.destination)
  src.start(c.currentTime + start)
}

const on = () => store.state.settings.sound

export const sfx = {
  sample(notes) {
    if (!on() || !ac()) return false
    notes.forEach((f,i)=>{ if(f) tone(f,i*.23,.21,{type:f<200?"triangle":"sine",gain:.14,slide:f>1400?f*1.3:0}) })
    return true
  },
  /** Une note du piano : le timbre de base, et parfois un second son plus aigu qui le colore. */
  note(freq, { type = 'triangle', long = 0.7, over = 0, gain = 0.2 } = {}) {
    if (!on()) return
    tone(freq, 0, long, { type, gain })
    if (over) tone(freq * over, 0, long * 0.6, { type: 'sine', gain: gain * 0.35 })
  },
  tap() {
    if (on()) tone(700, 0, 0.07, { type: 'sine', gain: 0.1 })
  },
  pop() {
    if (on()) tone(420, 0, 0.13, { type: 'sine', gain: 0.18, slide: 2 })
  },
  unpop() {
    if (on()) tone(700, 0, 0.13, { type: 'sine', gain: 0.14, slide: 0.5 })
  },
  correct() {
    if (!on()) return
    ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.075, 0.22))
  },
  wrong() {
    if (!on()) return
    tone(330, 0, 0.16, { type: 'sine', gain: 0.13 })
    tone(247, 0.15, 0.26, { type: 'sine', gain: 0.13 })
  },
  star() {
    if (!on()) return
    tone(1318.5, 0, 0.12, { type: 'sine', gain: 0.12 })
    tone(1760, 0.07, 0.18, { type: 'sine', gain: 0.1 })
  },
  clap() {
    if (on()) noise(0, 0.12)
  },
  fanfare() {
    if (!on()) return
    const notes = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5]
    const times = [0, 0.14, 0.28, 0.46, 0.6, 0.78]
    notes.forEach((f, i) => tone(f, times[i], i === notes.length - 1 ? 0.6 : 0.18, { gain: 0.15 }))
  },
  levelUp() {
    if (!on()) return
    ;[392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.07, 0.2, { type: 'square', gain: 0.06 }))
  },
  magic() {
    if (!on()) return
    for (let i = 0; i < 8; i++) tone(900 + i * 180, i * 0.05, 0.15, { type: 'sine', gain: 0.07 })
  },
}
