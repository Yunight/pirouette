// Synthèse vocale en français : un enfant de 5 ans ne lit pas encore,
// donc toutes les consignes sont dites à voix haute.
//
// Pour une voix fluide :
// - on choisit d'abord une voix « naturelle » (neuronale) quand le navigateur en a ;
// - une consigne = une phrase ; seul « | » la coupe, pour un silence voulu avant le mot important ;
// - les comptines sont dites d'un seul souffle, et l'écran suit la voix mot à mot.
import { clipPlan, clipTimes, CLIP_RATE, playClip, prepareClips, stopClip } from './clips.js'
import { store } from './store.js'

const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
let voices = []
let chosen = null
let enVoices = []
let zhVoices = [] // voix chinoises (mandarin), pour le monde « Le chinois »
const live = new Set() // garde une référence (bug Chrome : onend jamais appelé sinon)
const talkListeners = new Set()
let talking = 0
let epoch = 0 // change à chaque interruption : une phrase coupée ne compte pas comme finie

// Voix neuronales : Edge (« Online (Natural) »), Apple (améliorée, Premium, Siri)…
const NATURAL = /natural|neural|online|premium|enhanced|améliorée|siri/i
// Anciennes voix très robotiques (macOS, Chrome) : seulement en dernier recours.
const ROBOTIC = /\b(eddy|flo|grandma|grandpa|grand-mère|grand-père|reed|rocko|sandy|shelley)\b/i

/** 'natural', 'standard' ou 'robotic' : pour trier les voix et l'afficher aux parents. */
export function voiceQuality(v) {
  const id = `${v.name} ${v.voiceURI}`
  if (ROBOTIC.test(v.name)) return 'robotic'
  if (NATURAL.test(id)) return 'natural'
  if (/google/i.test(id) && !v.localService) return 'natural' // voix en ligne de Chrome
  if (/-network\b/i.test(id)) return 'natural' // voix en ligne des tablettes Android
  return 'standard'
}

export function scoreVoice(v) {
  const lang = (v.lang || '').toLowerCase().replace('_', '-')
  if (!lang.startsWith('fr')) return -1
  let s = lang === 'fr-fr' ? 50 : 30
  const quality = voiceQuality(v)
  const id = `${v.name} ${v.voiceURI}`
  if (quality === 'natural') s += /google/i.test(id) ? 25 : 40
  if (quality === 'robotic') s -= 45
  // Les voix « multilingues » hésitent parfois sur un mot isolé (« bé », « 3 »).
  if (/multilingual/i.test(id)) s -= 6
  if (/denise|vivienne|amélie|amelie|audrey|eloise|julie|hortense|céline|celine|léa/i.test(id)) s += 4
  return s
}

/**
 * Voix chinoises : le mandarin de Chine d'abord, puis celui de Taïwan.
 * Le cantonais (Hong Kong) se prononce autrement : on l'écarte.
 */
export function scoreChineseVoice(v) {
  const lang = (v.lang || '').toLowerCase().replace('_', '-')
  const id = `${v.name} ${v.voiceURI}`
  if (!/^(zh|cmn)/.test(lang)) return -1
  if (/hk|yue|mo\b/.test(lang) || /cantonese|粤|粵|香港|sinji|aasing/i.test(id)) return -1
  let s = /^(zh-cn|cmn|zh-hans|zh$)/.test(lang) ? 50 : 30
  const quality = voiceQuality(v)
  if (quality === 'natural') s += /google/i.test(id) ? 25 : 40
  if (/xiaoxiao|tingting|ting-ting|lili|yaoyao|huihui|xiaoyi/i.test(id)) s += 4
  return s
}

// Les voix « en ligne » se taisent sans internet : on prend alors une voix de la tablette.
const VOICE_DOWN = new Set(['network', 'synthesis-failed', 'synthesis-unavailable', 'voice-unavailable'])
const isOnline = (v) => v?.localService === false
let onlineDown = false // une voix en ligne n'a pas répondu
if (typeof window !== 'undefined') window.addEventListener?.('online', () => (onlineDown = false))

/** La voix à utiliser maintenant : la préférée, ou la meilleure de la tablette si internet manque. */
function voiceFor(lang) {
  const list = lang === 'en' ? enVoices : lang === 'zh' ? zhVoices : [chosen, ...voices].filter(Boolean)
  const offline = onlineDown || globalThis.navigator?.onLine === false
  return (offline && list.find((v) => !isOnline(v))) || list[0] || null
}

function chooseVoice() {
  const pref = store.state.settings.voiceURI
  chosen = (pref && voices.find((v) => v.voiceURI === pref)) || voices[0] || null
}

function loadVoices() {
  if (!synth) return
  voices = synth
    .getVoices()
    .filter((v) => scoreVoice(v) >= 0)
    .sort((a, b) => scoreVoice(b) - scoreVoice(a))
  enVoices = synth.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang))
  enVoices.sort((a, b) => Number(isOnline(a)) - Number(isOnline(b)))
  zhVoices = synth
    .getVoices()
    .filter((v) => scoreChineseVoice(v) >= 0)
    .sort((a, b) => scoreChineseVoice(b) - scoreChineseVoice(a))
  chooseVoice()
}

if (synth) {
  loadVoices()
  synth.addEventListener?.('voiceschanged', loadVoices)
}

export const speechAvailable = () => !!synth
export const hasFrenchVoice = () => voices.length > 0
/** Les voix françaises, de la plus agréable à la moins agréable. */
export const frenchVoices = () => voices
export const currentVoice = () => chosen
export const hasNaturalVoice = () => voices.some((v) => voiceQuality(v) === 'natural')
export const englishVoice = () => enVoices.find((v) => !isOnline(v)) ??
  (onlineDown || globalThis.navigator?.onLine === false ? null : enVoices[0] ?? null)
/** La voix chinoise utilisée (la meilleure de l'appareil), ou null. */
export const chineseVoice = () => zhVoices[0] ?? null
export const hasChineseVoice = () => zhVoices.length > 0

export function setVoice(uri) {
  store.updateSettings({ voiceURI: uri })
  chooseVoice()
}

export function stopSpeech() {
  epoch++
  setTalking(-talking)
  stopClip()
  synth?.cancel()
}

/** Prévient quand la mascotte parle (pour l'animer). */
export function onTalk(fn) {
  talkListeners.add(fn)
  return () => talkListeners.delete(fn)
}

function setTalking(delta) {
  talking = Math.max(0, talking + delta)
  talkListeners.forEach((fn) => fn(talking > 0))
}

const canSpeak = () => !!synth && store.state.settings.voice

// Les émojis seraient lus en toutes lettres (« visage souriant ») : on les retire.
const EMOJI = /[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u{FE0F}\u{200D}\u{20E3}]/gu

/**
 * Des mots que la voix française lit mal : on les réécrit comme ils se disent.
 * « Pokémon » se dit comme « anémone », pas « pokémon » comme « bonbon ».
 * Pas de « -onne » : certaines voix le lisent « -onnet ».
 */
const SAY_AS = [[/pokémons?\b/gi, 'Pokémone']]

/**
 * « plus » se dit « plusse » quand il ajoute : « 2 plus 3 », « 3 de plus », « le plus de pommes »,
 * « c'est plus que 5 ». Il se dit « plu » devant un adjectif (« le plus grand », « plus lourde que »)
 * et dans « il n'y a plus ». La voix dit toujours « plu » : on lui écrit « plusse » quand il le faut.
 */
export function sayPlus(text) {
  return text.replace(/\bplus\b/gi, (word, i, s) => {
    const before = s.slice(0, i)
    const after = s.slice(i + word.length)
    const plusse = `${word[0]}lusse`
    // « il n'y a plus que 3 », « on ne voit plus » : la négation garde « plu ».
    if (/\bn['’]\S*(\s+\S+){0,2}\s*$/i.test(before) || /\bne\s+(\S+\s+){0,2}$/i.test(before)) return word
    // 2 plus 3, 4 pommes plus une pomme, 5 plus combien ?
    if (/^\s*(\d|un\b|une\b|combien\b|zéro\b|deux\b|trois\b|quatre\b|cinq\b|six\b|sept\b|huit\b|neuf\b|dix\b)/i.test(after)) return plusse
    // 3 de plus, combien de morceaux de plus (mais « de plus en plus »).
    if (/\bde\s+$/i.test(before) && !/^\s+en\b/i.test(after)) return plusse
    // le plus de pommes, c'est le plus !
    if (/\ble\s+$/i.test(before) && /^\s*(de\b|d['’]|[!?.,;:|)]|$)/i.test(after)) return plusse
    // c'est plus que 5, plus qu'avant
    if (/^\s+qu(e\b|['’])/i.test(after)) return plusse
    // en plus !
    if (/\ben\s+$/i.test(before) && !/\bplus\s+en\s+$/i.test(before) && /^\s*([!?.,;:|]|$)/.test(after)) return plusse
    return word
  })
}

export function cleanForSpeech(text) {
  let out = String(text ?? '').replace(EMOJI, '')
  for (const [re, said] of SAY_AS) out = out.replace(re, said)
  out = sayPlus(out)
  return out.replace(/\s+/g, ' ').trim()
}

/**
 * Marque d'un petit silence dans une phrase : « Par quelle lettre commence le mot | tortue ? ».
 * L'enfant a le temps d'écouter la question avant le mot important. Sert aussi de « blanc »
 * à la place d'une lettre ou d'un nombre caché (« a, bé, |, dé »).
 */
export const PAUSE = '|'
export const PAUSE_MS = 600

/** Les morceaux d'une phrase, entre les silences (un morceau vide = un silence de plus). */
export function splitPauses(text) {
  const parts = String(text ?? '')
    .split(PAUSE)
    .map((p) => (cleanForSpeech(p) ? p.replace(/^[\s,;:.]+/, '').trim() : ''))
  while (parts.length > 1 && !parts.at(-1)) parts.pop()
  return parts
}

/** Attend un silence ; faux si une autre phrase a commencé pendant ce temps. */
export function pause(ms = PAUSE_MS) {
  const mine = epoch
  return new Promise((resolve) => setTimeout(() => resolve(mine === epoch), ms))
}

/**
 * Dit un texte. Renvoie une promesse résolue à la fin de la phrase :
 * true si elle a été dite jusqu'au bout, false si elle a été coupée, ou si la voix est éteinte ou absente.
 * Chaque « | » du texte devient un petit silence (PAUSE_MS).
 */
export function say(text, opts = {}) {
  const parts = splitPauses(text)
  // Un jeu qui a une voix enregistrée : une seule voix du début à la fin de la phrase.
  const plan = (opts.lang ?? 'fr') === 'fr' ? clipPlan(parts, PAUSE_MS) : null
  return plan ? sayClips(plan, opts, () => sayByDevice(parts, opts)) : sayByDevice(parts, opts)
}

/**
 * La voix enregistrée dit la phrase ; si le fichier ou le son manque, fallback() la fait dire par l'appareil.
 * Une vitesse demandée par le jeu ne compte pas : les syllabes sont déjà enregistrées lentement.
 */
async function sayClips(plan, { interrupt = true, onStart, onClip }, fallback) {
  if (!store.state.settings.voice || globalThis.document?.hidden) return false
  if (interrupt) stopSpeech()
  const mine = epoch
  const sounds = await prepareClips(plan, store.state.settings.rate ?? CLIP_RATE)
  if (mine !== epoch) return false
  if (!sounds) return fallback()
  setTalking(1)
  onStart?.()
  for (const [i, { gap }] of plan.entries()) {
    if (gap && !(await pause(gap))) return false
    talkListeners.forEach((fn) => fn(true, 'word'))
    onClip?.(i)
    await playClip(sounds[i])
    if (mine !== epoch) return false
  }
  setTalking(-1)
  return true
}

function sayByDevice(parts, opts) {
  if (parts.length < 2) return sayOne(parts[0] ?? '', opts)
  return (async () => {
    // Le premier morceau coupe ce qui se disait ; si la phrase commence par un silence, on le coupe aussi.
    if (!parts[0]) stopSpeech()
    let ended = parts[0] ? await sayOne(parts[0], opts) : canSpeak()
    for (const part of parts.slice(1)) {
      if (!ended || !(await pause())) return false
      if (part) ended = await sayOne(part, { ...opts, interrupt: false, onStart: undefined })
    }
    return ended
  })()
}

function sayOne(text, { rate, pitch = 1, interrupt = true, onStart, onBoundary, lang = 'fr' } = {}) {
  const spoken = cleanForSpeech(text)
  return new Promise((resolve) => {
    // Écran éteint : la chouette se tait, même si une minuterie du jeu tourne encore.
    if (!canSpeak() || !spoken || globalThis.document?.hidden) return resolve(false)
    const busy = synth.speaking || synth.pending
    // Une nouvelle phrase annule aussi un silence en cours (voir pause()).
    if (interrupt) {
      epoch++
      setTalking(-talking)
      stopClip()
    }
    const mine = epoch
    const u = new SpeechSynthesisUtterance(spoken)
    const voice = voiceFor(lang)
    u.lang = voice?.lang || (lang === 'en' ? 'en-GB' : lang === 'zh' ? 'zh-CN' : 'fr-FR')
    if (voice) u.voice = voice
    u.rate = rate ?? store.state.settings.rate
    u.pitch = pitch
    live.add(u)

    let done = false
    let started = false
    // Un caractère chinois se dit beaucoup plus lentement qu'une lettre.
    const perChar = lang === 'zh' ? 450 : 120
    const duration = () => 2000 + (spoken.length * perChar) / (u.rate || 1)
    // Secours si le navigateur oublie de prévenir la fin de la phrase.
    let fallback = setTimeout(() => finish(true), 3000 + duration())
    const startGuard = setTimeout(begin, 1500)
    function begin() {
      if (done || started || mine !== epoch) return
      started = true
      setTalking(1)
      clearTimeout(startGuard)
      clearTimeout(fallback)
      fallback = setTimeout(() => finish(true), duration())
      onStart?.()
    }
    function finish(ok, retry) {
      if (done) return
      done = true
      live.delete(u)
      clearTimeout(fallback)
      clearTimeout(startGuard)
      if (started && mine === epoch) setTalking(-1)
      resolve(retry ? retry() : ok && mine === epoch)
    }
    u.onstart = begin
    u.onboundary = (e) => {
      begin()
      if (!done && mine === epoch && e.name === 'word') talkListeners.forEach(fn => fn(true, 'word'))
      onBoundary?.(e)
    }
    u.onend = () => finish(true)
    u.onerror = (e) => {
      if (mine !== epoch || !isOnline(voice) || !VOICE_DOWN.has(e?.error)) return finish(false)
      onlineDown = true
      // La même phrase, une seule fois, par une voix de la tablette s'il y en a une.
      if (isOnline(voiceFor(lang))) return finish(false)
      finish(false, () => sayOne(text, { rate, pitch, interrupt: false, onStart, onBoundary, lang }))
    }

    if (synth.paused) synth.resume()
    if (interrupt && busy) {
      synth.cancel()
      // Chrome perd parfois une phrase lancée juste après cancel().
      setTimeout(() => (mine === epoch ? synth.speak(u) : finish(false)), 60)
    } else {
      synth.speak(u)
    }
  })
}

/** Position de départ de chaque élément dans le texte « a, b, c ». */
export function partStarts(parts, sep) {
  const starts = []
  let pos = 0
  for (const p of parts) {
    starts.push(pos)
    pos += p.length + sep.length
  }
  return starts
}

/** L'élément qui contient le caractère charIndex. */
export function partAt(starts, charIndex) {
  let i = 0
  while (i + 1 < starts.length && starts[i + 1] <= charIndex) i++
  return i
}

/**
 * Dit une liste d'un seul souffle (comptine, syllabes) et appelle onPart(i)
 * au moment où chaque élément est prononcé, pour l'allumer à l'écran.
 * Les voix qui ne donnent pas leur position mot à mot suivent un tempo estimé.
 */
export function sayList(parts, { onPart, rate, sep = ', ', interrupt = true, recorded = true } = {}) {
  const items = parts.map((p) => cleanForSpeech(p))
  const r = rate ?? store.state.settings.rate ?? 1
  const starts = partStarts(items, sep)
  const at = (i) => (starts[i] * 65 + i * 230) / r // tempo estimé, en ms
  let shown = -1
  let tracked = false // la voix donne-t-elle sa position mot à mot ?
  const timers = []
  const show = (i) => {
    while (shown < Math.min(i, items.length - 1)) {
      shown++
      onPart?.(shown)
    }
  }
  const follow = () => items.forEach((_, i) => timers.push(setTimeout(() => !tracked && show(i), at(i))))
  const stop = () => timers.forEach(clearTimeout)

  // Voix enregistrée : on connaît le moment exact de chaque syllabe.
  const plan = recorded && store.state.settings.voice ? clipPlan(splitPauses(items.join(sep)), PAUSE_MS) : null
  const times = plan?.length === 1 ? clipTimes(plan[0].key) : []
  if (times.length === items.length) {
    const speed = (store.state.settings.rate ?? CLIP_RATE) / CLIP_RATE
    const onClip = () => times.forEach((t, i) => timers.push(setTimeout(() => show(i), (t * 1000) / speed)))
    const byDevice = () => sayList(parts, { onPart, rate, sep, interrupt: false, recorded: false })
    return sayClips(plan, { interrupt, onClip }, byDevice).then((ended) => {
      stop()
      if (ended) show(items.length - 1)
      return ended
    })
  }

  if (!canSpeak()) {
    // Sans voix, l'écran avance quand même en rythme.
    follow()
    return new Promise((resolve) => setTimeout(resolve, at(items.length - 1) + 700)).then(() => {
      stop()
      show(items.length - 1)
      return true
    })
  }

  return sayByDevice(splitPauses(items.join(sep)), {
    rate: r,
    interrupt,
    onStart: follow,
    onBoundary: (e) => {
      if (e.name && e.name !== 'word') return
      tracked = true
      show(partAt(starts, e.charIndex))
    },
  }).then((ended) => {
    stop()
    if (ended) show(items.length - 1)
    return ended
  })
}

/**
 * Dit une comptine, une phrase après l'autre ; onPart(v, i) : l'élément i de la phrase v est dit.
 * Vrai si elle va jusqu'au bout, faux dès qu'une phrase est coupée (tablette en veille, autre toucher) :
 * les suivantes ne sont alors pas dites.
 */
export async function sayVerses(verses, { onPart, ...opts } = {}) {
  for (const [v, parts] of verses.entries()) {
    if (!(await sayList(parts, { ...opts, onPart: (i) => onPart?.(v, i) }))) return false
  }
  return true
}

/** Sur iPad, la toute première phrase doit partir pendant un toucher de l'enfant. */
export function unlockSpeech() {
  if (!canSpeak() || synth.speaking || synth.pending) return
  const u = new SpeechSynthesisUtterance(' ')
  u.volume = 0
  live.add(u)
  u.onend = u.onerror = () => live.delete(u)
  synth.speak(u)
}
