import { scoped } from './profiles.js'
import { GAMES, GAMES_BY_ID } from '../games/index.js'

const rotation = ['compter', 'jumelles', 'formes', 'lettre-cachee', 'comparer', 'syllabes', 'suites', 'trouve-lettre']

export function shortcuts(games, date = new Date()) {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  const daily = GAMES_BY_ID[rotation[day % rotation.length]]
  const done = new Date(games[daily.id]?.completedAt).toDateString() === date.toDateString()
  const recent = GAMES.filter((g) => games[g.id]?.last > 0).sort((a, b) => games[b.id].last - games[a.id].last)[0]
  return { daily, done, recent }
}

const pools = [
  ['rimes', 'train-sons', 'detective', 'trouve-lettre', 'jumelles', 'phrase', 'syllabes', 'ecoute-histoire', 'syllabes-magiques', 'contraires', 'familles-mots', 'je-lis'],
  ['compter', 'comparer', 'formes', 'marchande', 'restaurant', 'additions', 'suites'],
  ['robot', 'disparu', 'musique', 'tri', 'miroir', 'architecte', 'recherche'],
]

export function mission(games, date = new Date(), disk) {
  const day = date.toDateString()
  const key = scoped('pirouette:mission')
  let ids
  try {
    disk ??= globalThis.localStorage
    const saved = JSON.parse(disk.getItem(key))
    if (saved?.day === day && pools.every((pool, i) => pool.includes(saved.ids[i]))) ids = saved.ids.slice(0, 3)
  } catch {
    /* Stockage facultatif. */
  }
  if (!ids) {
    ids = pools.map((pool) => {
      const due = pool.filter((id) => games[id]?.concepts?.some((item) => item.due <= date.getTime()))
      const options = due.length ? due : pool
      return options[date.getDate() % options.length]
    })
    try {
      disk.setItem(key, JSON.stringify({ day, ids }))
    } catch {
      /* Navigation privée. */
    }
  }
  return ids.map((id) => ({ game: GAMES_BY_ID[id], done: new Date(games[id]?.completedAt).toDateString() === day }))
}

// Par quoi commencer dans les mondes très remplis : les jeux les plus simples d'abord.
const STARTERS = {
  lettres: ['trouve-lettre', 'premier-son', 'jumelles', 'rimes', 'syllabes', 'lettre-cachee'],
  nombres: ['compter', 'formes', 'comparer', 'panier', 'suites', 'additions'],
  monde: ['habitats', 'emotions', 'corps', 'saisons', 'lieux', 'journee'],
  logique: ['tri', 'disparu', 'recherche', 'robot', 'ombres', 'miroir'],
  chinois: ['zh-nombres', 'zh-ecoute-nombre', 'zh-couleurs', 'zh-ecoute-couleur', 'zh-animaux', 'zh-bonjour'],
}

/**
 * Les deux jeux que Pirouette conseille dans un monde très rempli : un jeu à revoir s'il y en a un,
 * puis les premiers jeux jamais terminés, puis ceux laissés de côté depuis le plus longtemps.
 * Rien dans les autres mondes : tout s'y voit d'un coup d'œil.
 */
export function advised(world, games, now = Date.now()) {
  const starters = STARTERS[world] ?? []
  const review = starters.filter((id) => games[id]?.concepts?.some((item) => item.due <= now)).slice(0, 1)
  const fresh = starters.filter((id) => !games[id]?.rounds)
  const oldest = [...starters].sort((a, b) => (games[a]?.last ?? 0) - (games[b]?.last ?? 0))
  return [...new Set([...review, ...fresh, ...oldest])].slice(0, 2)
}
