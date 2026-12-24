import { expect, it } from 'vitest'
import { exportProgress, importProgress } from '../src/lib/backup.js'
import { shortcuts } from '../src/lib/shortcuts.js'
import { DRAWINGS_BY_ID } from '../src/data/drawings.js'

const drawing = Object.keys(DRAWINGS_BY_ID)[0]
const progress = {
  stars: 5, stickers: ['licorne'], pokemon: [1], studioDone: 2, createdAt: 1,
  games: { compter: { level: 2, played: 5, firstTry: 5, rounds: 1, last: 100, completedAt: 100, streak: 0 } },
  coloring: { [drawing]: { bg: 'rouge', 2: 'vert' } },
}

it('transporte la progression sans le profil', () => {
  const file = exportProgress({ ...progress, profile: { name: 'Lina' } })
  expect(file).not.toContain('Lina')
  expect(importProgress(file)).toEqual(progress)
})

it('rejette un fichier incomplet, une couleur inconnue ou un niveau impossible', () => {
  expect(() => importProgress('{}')).toThrow()
  expect(() => importProgress(exportProgress({ ...progress, coloring: { [drawing]: { bg: 'abc' } } }))).toThrow()
  expect(() => importProgress(exportProgress({ ...progress, games: { compter: { ...progress.games.compter, level: 11 } } }))).toThrow()
})

it('change de défi à minuit et retient le dernier jeu', () => {
  const today = new Date(2026, 6, 3, 23, 59)
  const { daily } = shortcuts({}, today)
  const games = { [daily.id]: { completedAt: +today, last: +today } }
  expect(shortcuts(games, today)).toMatchObject({ done: true, recent: daily })
  const tomorrow = shortcuts(games, new Date(2026, 6, 4))
  expect(tomorrow.daily).not.toBe(daily)
  expect(tomorrow.done).toBe(false)
})

import { recordConcept, reviewTarget } from '../src/lib/review.js'

it('révise les erreurs puis espace les réussites', () => {
  const g = {}
  recordConcept(g,'B',false,100)
  expect(reviewTarget(g.concepts,1,100)).toBe('B')
  recordConcept(g,'B',true,200)
  expect(reviewTarget(g.concepts,1,201)).toBeNull()
  expect(reviewTarget(g.concepts,1,86400200)).toBe('B')
  expect(g.concepts[0]).toMatchObject({ tries:2,hits:1 })
})

import { mission, picks } from '../src/lib/shortcuts.js'
it('conserve les trois activités de la journée après une réussite',()=>{
  const disk=new Map()
  const storage={getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v)}
  const date=new Date(2026,1,1)
  const games={ rimes:{concepts:[{due:1}]} }
  expect(mission(games,date,storage)[0].game.id).toBe('rimes')
  expect(mission({rimes:{completedAt:+date}},date,storage)[0].done).toBe(true)
})

it('propose trois jeux : à réviser d’abord, déjà faits en dernier, et d’autres le lendemain', () => {
  const list = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) => ({ id }))
  const today = new Date(2026, 11, 24, 10)
  const ids = (games, date = today) => picks(list, games, date).map((g) => g.id)
  const first = ids({})
  expect(new Set(first).size).toBe(3)
  expect(ids({}, new Date(2026, 11, 25, 10))).not.toEqual(first)
  expect(ids({ [first[0]]: { completedAt: +today } })).not.toContain(first[0])
  const other = list.find((g) => !first.includes(g.id)).id
  expect(ids({ [other]: { concepts: [{ due: +today - 1 }] } })[0]).toBe(other)
})
