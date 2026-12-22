import { GAMES_BY_ID } from '../games/index.js'
import { STICKERS } from '../data/stickers.js'
import { POKEMON } from '../data/pokemon.js'
import { DRAWINGS_BY_ID, COLORS } from '../data/drawings.js'

const format = 'pirouette-progression-v1'

export function exportProgress({ stars, stickers, pokemon, games, coloring, studioDone, createdAt }) {
  return JSON.stringify({ format, stars, stickers, pokemon, games, coloring, studioDone, createdAt })
}

function check(ok) {
  if (!ok) throw new Error('Sauvegarde Pirouette invalide ou incompatible.')
}

function count(n) {
  check(Number.isSafeInteger(n) && n >= 0)
  return n
}

function mapEntries(obj, validate) {
  check(obj && typeof obj === 'object' && !Array.isArray(obj))
  return Object.fromEntries(Object.entries(obj).map(([key, value]) => [key, validate(key, value)]))
}

function collection(list, catalog) {
  const ids = new Set(catalog.map((item) => item.id))
  check(Array.isArray(list) && list.length === new Set(list).size && list.every((id) => ids.has(id)))
  return list
}

export function importProgress(text) {
  const data = JSON.parse(text)
  check(data?.format === format)
  const games = mapEntries(data.games, (id, g) => {
    check(Object.hasOwn(GAMES_BY_ID, id) && g && count(g.level) >= 1 && g.level <= 10)
    check(count(g.firstTry) <= count(g.played))
    if (g.best != null) check(count(g.best) >= g.level && g.best <= 10)
    if (g.history) {
      check(Array.isArray(g.history) && g.history.length <= 29)
      for (const x of g.history) {
        count(x.at)
        count(x.day)
        check(count(x.hits) <= count(x.tries))
      }
    }
    if (g.concepts) {
      check(Array.isArray(g.concepts) && g.concepts.length <= 80)
      for (const x of g.concepts) {
        check(typeof x.key === 'string' && x.key.length <= 40 && count(x.step) <= 3)
        check(count(x.hits) <= count(x.tries))
        count(x.due)
      }
    }
    return {
      ...(g.history ? { history: g.history } : {}),
      ...(g.concepts ? { concepts: g.concepts } : {}),
      ...(g.best == null ? {} : { best: g.best }),
      level: g.level,
      played: g.played,
      firstTry: g.firstTry,
      rounds: count(g.rounds),
      last: count(g.last),
      completedAt: count(g.completedAt ?? 0),
      streak: count(g.streak ?? 0),
    }
  })
  const coloring = mapEntries(data.coloring, (id, fills) => {
    check(Object.hasOwn(DRAWINGS_BY_ID, id.replace(/^magique:/, '')))
    return mapEntries(fills, (zone, color) => {
      check(/^(bg|\d+)$/.test(zone) && typeof color === 'string' && Object.hasOwn(COLORS, color))
      return color
    })
  })
  return {
    games,
    coloring,
    stars: count(data.stars),
    studioDone: count(data.studioDone),
    createdAt: count(data.createdAt),
    stickers: collection(data.stickers, STICKERS),
    pokemon: collection(data.pokemon, POKEMON),
  }
}
