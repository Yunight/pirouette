// Les bruitages, fabriqués avec Web Audio : aucun fichier son à charger.
// Un petit instrument à lames (entre le marimba et le célesta), dans une pièce qui résonne un peu.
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

/** La sortie des bruitages : le son direct, plus un léger écho de pièce. Montée une seule fois. */
let room = null
function studio(c) {
  if (room?.context === c) return room
  room = c.createGain()
  const len = Math.floor(c.sampleRate * 0.9)
  const echo = c.createBuffer(2, len, c.sampleRate)
  for (let side = 0; side < 2; side++) {
    const data = echo.getChannelData(side)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.5)
  }
  const reverb = c.createConvolver()
  reverb.buffer = echo
  const wet = c.createGain()
  wet.gain.value = 0.16
  room.connect(c.destination)
  room.connect(reverb).connect(wet).connect(c.destination)
  return room
}

/**
 * Une lame frappée : la note, plus un éclat aigu très court au moment du choc.
 * bright : de 0 (bois doux) à 1 (clochette).
 */
function mallet(freq, start = 0, { gain = 0.16, long = 0.5, bright = 0.3 } = {}) {
  const c = ac()
  if (!c) return
  const t0 = c.currentTime + start
  for (const [ratio, level, length] of [[1, 1, long], [3.93, bright * 0.5, long * 0.28], [9.2, bright * 0.16, 0.06]]) {
    if (freq * ratio > 12000) continue
    const o = c.createOscillator()
    const g = c.createGain()
    o.frequency.value = freq * ratio
    g.gain.setValueAtTime(0, t0)
    g.gain.linearRampToValueAtTime(gain * level, t0 + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + length)
    o.connect(g).connect(studio(c))
    o.start(t0)
    o.stop(t0 + length + 0.02)
  }
}

const on = () => {
  lastSound = performance.now()
  return store.state.settings.sound
}
/** Le moment du dernier bruitage demandé (voir tapSound). */
let lastSound = -Infinity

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
    if (on()) mallet(587.33, 0, { gain: 0.11, long: 0.16, bright: 0.15 })
  },
  pop() {
    if (on()) tone(420, 0, 0.13, { type: 'sine', gain: 0.18, slide: 2 })
  },
  unpop() {
    if (on()) tone(700, 0, 0.13, { type: 'sine', gain: 0.14, slide: 0.5 })
  },
  correct() {
    if (!on()) return
    ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => mallet(f, i * 0.075, { long: 0.45 + i * 0.12, gain: 0.17 }))
  },
  /** Deux lames graves et douces : on essaie encore, ce n'est pas une punition. */
  wrong() {
    if (!on()) return
    mallet(329.63, 0, { gain: 0.17, long: 0.3, bright: 0.06 })
    mallet(261.63, 0.15, { gain: 0.17, long: 0.42, bright: 0.06 })
  },
  star() {
    if (!on()) return
    mallet(1318.5, 0, { gain: 0.1, long: 0.4, bright: 0.7 })
    mallet(1760, 0.07, { gain: 0.09, long: 0.7, bright: 0.7 })
  },
  clap() {
    if (on()) noise(0, 0.12)
  },
  fanfare() {
    if (!on()) return
    const notes = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5]
    const times = [0, 0.14, 0.28, 0.46, 0.6, 0.78]
    notes.forEach((f, i) => mallet(f, times[i], { gain: 0.15, long: i === 5 ? 1.4 : 0.45 }))
    // La basse, puis l'accord final.
    ;[[130.81, 0], [196, 0.46], [130.81, 0.78]].forEach(([f, t]) => mallet(f, t, { gain: 0.16, long: 0.9, bright: 0.05 }))
    ;[659.25, 783.99].forEach((f) => mallet(f, 0.78, { gain: 0.09, long: 1.3 }))
  },
  levelUp() {
    if (!on()) return
    ;[392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => mallet(f, i * 0.07, { gain: 0.12, long: 0.35 + i * 0.12, bright: 0.5 }))
  },
  /** Le coffret qui tremble avant de s'ouvrir. */
  rattle() {
    if (!on()) return
    for (let i = 0; i < 5; i++) mallet(i % 2 ? 196 : 164.81, i * 0.075, { gain: 0.1 + i * 0.015, long: 0.12, bright: 0.2 })
  },
  /** Une pluie de clochettes : la surprise sort. */
  magic() {
    if (!on()) return
    ;[783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98, 1760, 2093].forEach((f, i) => mallet(f, i * 0.05, { gain: 0.08, long: 0.6, bright: 0.6 }))
  },
}

/** Chaque bouton touché fait un petit bruit, sauf si son propre bruitage vient de partir. */
export function tapSound(event) {
  if (lastSound < event.timeStamp) sfx.tap()
}
