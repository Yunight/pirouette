import { GAMES, GAMES_BY_ID } from '../games/index.js'

const rotation = ['compter', 'jumelles', 'formes', 'lettre-cachee', 'comparer', 'syllabes', 'suites', 'trouve-lettre']

export function shortcuts(games, date = new Date()) {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  const daily = GAMES_BY_ID[rotation[day % rotation.length]]
  const done = new Date(games[daily.id]?.completedAt).toDateString() === date.toDateString()
  const recent = GAMES.filter(g => games[g.id]?.last > 0)
    .sort((a, b) => games[b.id].last - games[a.id].last)[0]
  return { daily, done, recent }
}
