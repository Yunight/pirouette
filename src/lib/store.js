import { scoped } from './profiles.js'
import { recordConcept } from './review.js'
// Sauvegarde de la progression dans le navigateur (localStorage).
import { STICKERS } from '../data/stickers.js'
import { nextPokemon } from '../data/pokemon.js'
import { readyImages } from './pokemon-cache.js'
import { pick } from './utils.js'

const KEY = scoped('pirouette:v1')
const TOP_LEVEL = 10 // tous les jeux ont 10 niveaux

const defaults = () => ({
  profile: { name: '', avatar: '🦊', skipped: false },
  stars: 0,
  stickers: [],
  pokemon: [], // numéros des Pokémon gagnés (un par sans-faute, une fois l'album d'autocollants complet)
  games: {},
  coloring: {}, // coloriages en cours : { dessin: { zone: couleur } }
  studioDone: 0, // activités de l'atelier terminées (une pochette surprise toutes les 3)
  // recordedVoice : la voix enregistrée partout où elle sait dire la phrase ; sinon, celle de l'appareil.
  settings: { voice: true, recordedVoice: true, sound: true, rate: 0.9, voiceURI: '' },
  createdAt: Date.now(),
})

const newGame = () => ({ level: 1, played: 0, firstTry: 0, rounds: 0, last: 0 })
const list = (x) => (Array.isArray(x) ? x : [])
/** Un niveau de 1 à 10 : hors de là, la plupart des jeux n'ont pas de question. */
const validLevel = (level) => Math.min(TOP_LEVEL, Math.max(1, Math.round(Number(level)) || 1))

/** La sauvegarde du navigateur, complétée et réparée ; null si elle est illisible. */
function read() {
  let raw = null
  try {
    raw = globalThis.localStorage?.getItem(KEY)
    if (!raw) return defaults()
    const saved = JSON.parse(raw)
    const base = defaults()
    const games = Object.entries(saved.games ?? {}).filter(([, g]) => g)
    return {
      ...base,
      ...saved,
      profile: { ...base.profile, ...saved.profile },
      settings: { ...base.settings, ...saved.settings },
      games: Object.fromEntries(games.map(([id, g]) => [id, { ...newGame(), ...g, level: validLevel(g.level) }])),
      stickers: list(saved.stickers),
      pokemon: list(saved.pokemon),
      coloring: saved.coloring ?? {},
    }
  } catch {
    // Illisible : mise de côté, car la prochaine sauvegarde va prendre sa place.
    try {
      if (raw) globalThis.localStorage.setItem(`${KEY}:illisible`, raw)
    } catch {
      /* pas de place pour la copie */
    }
    return null
  }
}

let unsaved = false // la dernière sauvegarde a-t-elle échoué ?
let state = read()
let unreadable = !state
state ??= defaults()

// L'appli installée et un onglet Chrome partagent la même sauvegarde : quand l'autre a joué,
// on la relit, sinon la prochaine sauvegarde d'ici effacerait ses étoiles et ses niveaux.
function reload() {
  if (!unsaved) state = read() ?? state
}
globalThis.addEventListener?.('storage', (e) => {
  if (e.key === KEY || e.key === null) reload()
})
// Une page endormie peut rater le message : on relit aussi à son réveil.
globalThis.document?.addEventListener?.('visibilitychange', () => {
  if (document.visibilityState === 'visible') reload()
})

export const store = {
  practice: null,
  get state() {
    return state
  },

  /** Ce qui ne va pas avec la sauvegarde, pour l'espace parents : 'stockage', 'illisible' ou ''. */
  get trouble() {
    return unsaved ? 'stockage' : unreadable ? 'illisible' : ''
  },

  save() {
    try {
      globalThis.localStorage?.setItem(KEY, JSON.stringify(state))
      unsaved = false
    } catch {
      unsaved = true // navigation privée ou stockage plein : on continue sans sauvegarde
    }
  },

  game(id) {
    if (!state.games[id]) state.games[id] = newGame()
    return state.games[id]
  },

  setLevel(id, level) {
    this.game(id).best = Math.max(this.game(id).best ?? 1, this.game(id).level, level)
    this.game(id).level = level
    this.game(id).streak = 0
    this.save()
  },

  recordAnswer(id, firstTry, key) {
    const g = this.game(id)
    g.played++
    recordConcept(g, key, firstTry, Date.now())
    const day = Math.floor(Date.now() / 86400000)
    const history = (g.history ??= [])
    if (history[0]?.day !== day) history.unshift({ day, at: Date.now(), hits: 0, tries: 0 })
    history.length = Math.min(history.length, 91)
    history[0].tries++
    history[0].hits += Number(firstTry)
    if (firstTry) g.firstTry++
    g.last = Date.now()
    this.save()
  },

  /**
   * Fin d'une partie : ajoute les étoiles et adapte le niveau.
   * Monte d'un niveau après deux parties de suite presque toutes réussies du premier coup
   * (une seule peut être de la chance : beaucoup de jeux commencent avec deux réponses),
   * redescend discrètement si l'enfant a eu beaucoup de mal.
   * Renvoie +1, 0 ou -1.
   */
  finishRound(id, firstTryCount, total, maxLevel, assisted=false) {
    const g = this.game(id)
    g.rounds++
    g.completedAt = Date.now()
    state.stars += firstTryCount
    let change = 0
    g.best = Math.max(g.best ?? 1, g.level)
    if (this.practice) {
      this.save()
      return 0
    }
    g.streak = firstTryCount >= total - 1 ? (g.streak ?? 0) + 1 : 0
    if (g.streak >= 2 && g.level < maxLevel) {
      g.level++
      g.streak = 0
      g.best = Math.max(g.best ?? 1, g.level)
      change = 1
    } else if (!assisted && firstTryCount <= 2 && g.level > 1) {
      g.level--
      change = -1
    }
    this.save()
    return change
  },

  awardSticker() {
    const remaining = STICKERS.filter((s) => !state.stickers.includes(s.id))
    if (!remaining.length) return null
    const s = pick(remaining)
    state.stickers.push(s.id)
    this.save()
    return s
  },

  /** L'album d'autocollants est-il complet ? C'est seulement après qu'on gagne des Pokémon. */
  get stickersDone() {
    return STICKERS.every((s) => state.stickers.includes(s.id))
  },

  /**
   * La surprise de fin de partie, jamais deux à la fois : un autocollant tant qu'il en manque un,
   * ensuite un Pokémon pour chaque sans-faute, sinon trois étoiles de plus.
   */
  awardPrize(perfect) {
    const sticker = this.awardSticker()
    const pokemon = !sticker && perfect ? this.awardPokemon() : null
    if (!sticker && !pokemon) this.addStars(3)
    return { sticker, pokemon }
  },

  /** Un nouveau Pokémon (null s'ils sont déjà tous dans l'album). */
  awardPokemon() {
    const p = nextPokemon(state.pokemon, pick, readyImages)
    if (!p) return null
    state.pokemon.push(p.id)
    this.save()
    return p
  },

  /**
   * Fin d'une activité de l'atelier : quelques étoiles, le niveau monte après
   * deux réussites au même niveau, et une pochette surprise toutes les 3 activités.
   */
  finishActivity(id, { stars = 1, maxLevel = 0 } = {}) {
    const g = this.game(id)
    g.rounds++
    g.last = Date.now()
    g.completedAt = g.last
    state.stars += stars
    let levelUp = 0
    if (maxLevel && !this.practice) {
      g.streak = (g.streak ?? 0) + 1
      if (g.streak >= 2 && g.level < maxLevel) {
        g.level++
        g.best = Math.max(g.best ?? 1, g.level)
        g.streak = 0
        levelUp = g.level
      }
    }
    state.studioDone = (state.studioDone ?? 0) + 1
    this.save()
    const sticker = state.studioDone % 3 === 0 ? this.awardSticker() : null
    return { levelUp, sticker }
  },

  /** Note qu'on a ouvert une activité (pour la date « dernière fois » des parents). */
  touch(id) {
    this.game(id).last = Date.now()
    this.save()
  },

  saveColoring(drawingId, fills) {
    state.coloring = { ...state.coloring, [drawingId]: fills }
    this.save()
  },

  addStars(n) {
    state.stars += n
    this.save()
  },

  updateSettings(patch) {
    Object.assign(state.settings, patch)
    this.save()
  },

  updateProfile(patch) {
    Object.assign(state.profile, patch)
    this.save()
  },

  restoreProgress(progress) {
    const next = { ...defaults(), ...progress, profile: state.profile, settings: state.settings }
    // Ne remplacer la partie en mémoire qu'après une écriture réussie.
    globalThis.localStorage.setItem(KEY, JSON.stringify(next))
    state = next
    unsaved = false
    unreadable = false
  },

  /** Efface la progression mais garde le profil et les réglages. */
  resetProgress() {
    const { profile, settings } = state
    state = { ...defaults(), profile, settings }
    this.save()
  },
}
