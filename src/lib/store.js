// Sauvegarde de la progression dans le navigateur (localStorage).
import { STICKERS } from '../data/stickers.js'
import { nextPokemon } from '../data/pokemon.js'
import { pick } from './utils.js'

const KEY = 'pirouette:v1'

const defaults = () => ({
  profile: { name: '', avatar: '🦊', skipped: false },
  stars: 0,
  stickers: [],
  pokemon: [], // numéros des Pokémon gagnés (un par sans-faute)
  games: {},
  coloring: {}, // coloriages en cours : { dessin: { zone: couleur } }
  studioDone: 0, // activités de l'atelier terminées (une pochette surprise toutes les 3)
  settings: { voice: true, sound: true, rate: 0.9, voiceURI: '' },
  createdAt: Date.now(),
})

function load() {
  try {
    const raw = globalThis.localStorage?.getItem(KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      const base = defaults()
      return {
        ...base,
        ...saved,
        profile: { ...base.profile, ...saved.profile },
        settings: { ...base.settings, ...saved.settings },
        games: saved.games ?? {},
        stickers: saved.stickers ?? [],
        pokemon: saved.pokemon ?? [],
        coloring: saved.coloring ?? {},
      }
    }
  } catch {
    /* sauvegarde illisible : on repart de zéro */
  }
  return defaults()
}

let state = load()
let unsaved = false // la dernière sauvegarde a-t-elle échoué ?

// L'appli installée et un onglet Chrome partagent la même sauvegarde : quand l'autre a joué,
// on la relit, sinon la prochaine sauvegarde d'ici effacerait ses étoiles et ses niveaux.
function reload() {
  if (!unsaved) state = load()
}
globalThis.addEventListener?.('storage', (e) => {
  if (e.key === KEY || e.key === null) reload()
})
// Une page endormie peut rater le message : on relit aussi à son réveil.
globalThis.document?.addEventListener?.('visibilitychange', () => {
  if (document.visibilityState === 'visible') reload()
})

export const store = {
  get state() {
    return state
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
    if (!state.games[id]) state.games[id] = { level: 1, played: 0, firstTry: 0, rounds: 0, last: 0 }
    return state.games[id]
  },

  setLevel(id, level) {
    this.game(id).level = level
    this.game(id).streak = 0
    this.save()
  },

  recordAnswer(id, firstTry) {
    const g = this.game(id)
    g.played++
    if (firstTry) g.firstTry++
    g.last = Date.now()
    this.save()
  },

  /**
   * Fin d'une partie : ajoute les étoiles et adapte le niveau.
   * Monte d'un niveau si presque tout est réussi du premier coup,
   * redescend discrètement si l'enfant a eu beaucoup de mal.
   * Renvoie +1, 0 ou -1.
   */
  finishRound(id, firstTryCount, total, maxLevel) {
    const g = this.game(id)
    g.rounds++
    state.stars += firstTryCount
    let change = 0
    if (firstTryCount >= total - 1 && g.level < maxLevel) {
      g.level++
      change = 1
    } else if (firstTryCount <= 2 && g.level > 1) {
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

  /** Un sans-faute : un nouveau Pokémon (null s'ils sont déjà tous dans l'album). */
  awardPokemon() {
    const p = nextPokemon(state.pokemon)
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
    state.stars += stars
    let levelUp = 0
    if (maxLevel) {
      g.streak = (g.streak ?? 0) + 1
      if (g.streak >= 2 && g.level < maxLevel) {
        g.level++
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

  /** Efface la progression mais garde le profil et les réglages. */
  resetProgress() {
    const { profile, settings } = state
    state = { ...defaults(), profile, settings }
    this.save()
  },
}
