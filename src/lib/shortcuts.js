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

/**
 * Les jeux que Pirouette propose aujourd'hui dans un monde : d'abord ceux à réviser, puis d'autres chaque jour.
 * Un jeu terminé dans la journée laisse sa place au suivant.
 */
export function picks(list, games, date = new Date(), n = 3) {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  const rank = ({ id }) => {
    if (new Date(games[id]?.completedAt).toDateString() === date.toDateString()) return 2
    return games[id]?.concepts?.some((item) => item.due <= date.getTime()) ? 0 : 1
  }
  return list
    .map((_, i) => list[(i + day * n) % list.length])
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, n)
}
