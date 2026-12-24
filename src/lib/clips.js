// La voix enregistrée de Pirouette : les phrases d'un jeu sont assemblées à partir de morceaux
// enregistrés à l'avance (voir scripts/voix/). Tous les morceaux d'un jeu sont dans un seul fichier.
import { planClips } from './clip-plan.js'
import { audioContext } from './sound.js'
import { store } from './store.js'

const files = import.meta.glob('../data/voix/*.json', { eager: true, import: 'default' })
const urls = import.meta.glob('../data/voix/*.mp3', { eager: true, import: 'default', query: '?url' })
/** Un paquet par monde : { nom: { index: { morceau: [début, fin, moments des syllabes] }, url } } */
const PACKS = Object.fromEntries(
  Object.entries(files).map(([path, index]) => [path.match(/([\w-]+)\.json$/)[1], { index, url: urls[path.replace('.json', '.mp3')] }]),
)
/** Six jeux de lettres ont leur propre paquet, « lettres » ; les autres jeux de ce monde ont « langage ». */
const LETTER_GAMES = ['syllabes', 'syllabes-magiques', 'trouve-lettre', 'jumelles', 'premier-son', 'lettre-cachee']
export const packName = ({ id, world }) => (LETTER_GAMES.includes(id) ? 'lettres' : world === 'lettres' ? 'langage' : world)
/** Vitesse réglée par défaut dans l'espace parents : les morceaux sont enregistrés pour elle. */
export const CLIP_RATE = 0.9

let pack = null
let last = null // le dernier paquet d'un jeu : on libère sa place quand un autre monde s'ouvre
let playing = null

/** Choisit les morceaux du jeu ouvert, ou aucun hors des jeux ; ils se chargent tout de suite. */
export function useClips(game) {
  stopClip()
  pack = (game && PACKS[packName(game)]) || null
  if (pack && last && last !== pack) last.data = last.sounds = null
  last = pack ?? last
  if (pack && store.state.settings.recordedVoice) load(pack)
  const foreign = PACKS[LANG_OF[game?.world]]
  if (foreign && store.state.settings.recordedVoice) load(foreign)
}

/** L'anglais et le chinois ont chacun leur paquet, dit par une voix du pays. */
const LANG_OF = { anglais: 'en', chinois: 'zh' }

/** Où trouver les morceaux : le paquet du jeu ouvert d'abord, puis ceux de tous les écrans. */
const packsNow = (lang = 'fr') => (lang === 'fr' ? [pack, PACKS.accueil, PACKS.partout] : [PACKS[lang]]).filter(Boolean)
const packWith = (key, lang) => packsNow(lang).find((p) => Object.hasOwn(p.index, key))

/** Le fichier entier, demandé une seule fois ; un échec (pas de réseau) sera retenté à la phrase suivante. */
function load(p) {
  p.sounds ??= new Map()
  p.data ??= fetch(p.url)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`voix : ${r.status}`))))
    .catch((e) => {
      console.warn(e)
      p.data = null
      return null
    })
  return p.data
}

/**
 * Les morceaux enregistrés qui disent la phrase (voir planClips), ou null : un morceau manque,
 * ou les parents ont gardé la voix de l'appareil.
 */
export function clipPlan(parts, pauseMs, lang) {
  if (!store.state.settings.recordedVoice) return null
  const packs = packsNow(lang)
  return packs.length ? planClips(parts, pauseMs, (key) => packs.some((p) => Object.hasOwn(p.index, key))) : null
}

/** Le moment (en secondes) où commence chaque syllabe d'un morceau. */
export const clipTimes = (key) => packWith(key)?.index[key][2] ?? [0]

/** Prépare les sons d'une phrase. Renvoie null si le fichier ou le son manque : la voix de l'appareil parlera. */
export async function prepareClips(plan, rate, lang) {
  const ctx = audioContext()
  const found = plan.map(({ key }) => ({ key, from: packWith(key, lang) }))
  if (!ctx || found.some(({ from }) => !from)) return null
  const wait = (ms) => new Promise((r) => setTimeout(r, ms, null))
  const speed = rate / CLIP_RATE
  const sound = async ({ key, from }) => {
    const data = await load(from)
    if (!data) return null
    const id = `${key}@${speed.toFixed(2)}`
    if (!from.sounds.has(id)) {
      from.sounds.set(id, ctx.decodeAudioData(data.slice(...from.index[key].slice(0, 2))).then((b) => stretch(ctx, b, speed)))
    }
    return from.sounds.get(id)
  }
  const sounds = () => Promise.all(found.map(sound)).then((all) => (all.includes(null) ? null : all))
  try {
    const ready = await Promise.race([sounds(), wait(2500)])
    // Sans toucher de l'enfant, l'iPad garde le son coupé.
    if (ctx.state !== 'running') await Promise.race([ctx.resume(), wait(300)])
    return ctx.state === 'running' ? ready : null
  } catch (e) {
    console.warn(e)
    found.forEach(({ from }) => from.sounds?.clear())
    return null
  }
}

/** Joue un son ; la promesse se termine à la fin du son, ou quand on le coupe. */
export function playClip(buffer) {
  stopClip()
  const ctx = audioContext()
  return new Promise((resolve) => {
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(ctx.destination)
    // Secours si le navigateur oublie de prévenir la fin.
    const guard = setTimeout(() => done(), buffer.duration * 1000 + 800)
    const done = () => {
      clearTimeout(guard)
      if (playing?.source === source) playing = null
      resolve()
    }
    playing = { source, done }
    source.onended = done
    source.start()
  })
}

export function stopClip() {
  if (!playing) return
  const { source, done } = playing
  source.onended = null
  source.stop()
  done()
}

/** Change la vitesse sans changer la hauteur de la voix (on recolle de petites tranches qui se ressemblent). */
function stretch(ctx, buffer, speed) {
  if (Math.abs(speed - 1) < 0.03) return buffer
  const input = buffer.getChannelData(0)
  const out = stretchSamples(input, speed, buffer.sampleRate)
  const slow = ctx.createBuffer(1, out.length, buffer.sampleRate)
  slow.copyToChannel(out, 0)
  return slow
}

export function stretchSamples(input, speed, sampleRate) {
  const hop = Math.round(sampleRate * 0.015)
  const seek = Math.round(sampleRate * 0.008)
  const out = new Float32Array(Math.ceil(input.length / speed) + 2 * hop)
  const fade = Float32Array.from({ length: 2 * hop }, (_, i) => 0.5 - 0.5 * Math.cos((Math.PI * i) / hop))
  let last = 0
  for (let at = 0; at * speed < input.length; at += hop) {
    const ideal = Math.round(at * speed)
    let from = ideal
    if (at > 0) {
      // La tranche qui prolonge le mieux la précédente.
      const next = last + hop
      let best = -Infinity
      for (let d = -seek; d <= seek; d += 2) {
        if (ideal + d < 0) continue
        let same = 0
        for (let i = 0; i < hop; i += 4) same += (input[next + i] ?? 0) * (input[ideal + d + i] ?? 0)
        if (same > best) [best, from] = [same, ideal + d]
      }
    }
    for (let i = 0; i < 2 * hop && at + i < out.length; i++) {
      out[at + i] += (input[from + i] ?? 0) * (at === 0 && i < hop ? 1 : fade[i])
    }
    last = from
  }
  return out
}
