// Sauvegarde de la progression dans le navigateur (localStorage).
import { STICKERS } from '../data/stickers.js'
import { pick } from './utils.js'

const KEY = 'pirouette:v1'

const defaults = () => ({
  profile: { name: '', avatar: '🦊', skipped: false },
  stars: 0,
  stickers: [],
  games: {},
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
      }
    }
  } catch {
    /* sauvegarde illisible : on repart de zéro */
  }
  return defaults()
}

let state = load()

export const store = {
  get state() {
    return state
  },

  save() {
    try {
      globalThis.localStorage?.setItem(KEY, JSON.stringify(state))
    } catch {
      /* navigation privée ou stockage plein : on continue sans sauvegarde */
    }
  },

  game(id) {
    if (!state.games[id]) state.games[id] = { level: 1, played: 0, firstTry: 0, rounds: 0, last: 0 }
    return state.games[id]
  },

  setLevel(id, level) {
    this.game(id).level = level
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
