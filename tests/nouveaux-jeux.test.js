// Les jeux ajoutés après la revue de chaque thème : une seule bonne réponse, et toujours possible.
import { describe, expect, it } from 'vitest'
import partout from '../src/data/voix/partout.json'
import { CONTINENT_PATHS } from '../src/data/continents.js'
import { CONTINENTS, DURATIONS, TREASURES } from '../src/games/gs/decouvrir.js'
import { PAIRS } from '../src/games/gs/ecoute.js'
import { latin, solveOrder } from '../src/games/gs/observer.js'
import { maze } from '../src/games/kumon/labyrinthe.js'
import { mystery } from '../src/games/mhm/mystere.js'
import { GAMES_BY_ID } from '../src/games/index.js'
import { clipKey } from '../src/lib/clip-plan.js'
import { PLACES } from '../src/views/studio/decor.js'
import { KEYS, SONGS } from '../src/views/studio/piano.js'
import { playByTrial } from './helpers.js'

const draw = (id, level, n = 100) => Array.from({ length: n }, () => GAMES_BY_ID[id].makeQuestion(level, { recent: [] }))
const NEW = [
  'tour-du-monde', 'origines', 'metiers', 'durees', 'presque-pareil', 'ecrits', 'ombres', 'sudoku', 'tableau', 'mesures',
  'boulier', 'nuances', 'labyrinthes', 'combien-de-fois', 'pair-impair', 'laboratoire', 'nombre-mystere', 'zh-repas', 'zh-route',
]

describe('les nouveaux jeux', () => {
  for (const id of NEW) {
    it(`${id} : assez de questions, et des réponses que l’enfant peut distinguer`, () => {
      for (let level = 1; level <= 10; level++) {
        const questions = draw(id, level)
        expect(new Set(questions.map((q) => q.key)).size, `niveau ${level}`).toBeGreaterThanOrEqual(3)
        for (const q of questions.filter((x) => x.choices)) {
          expect(q.choices.filter((c) => c.value === q.answer), `niveau ${level}`).toHaveLength(1)
          const pictures = q.choices.map((c) => c.label.split('<small>')[0])
          expect(new Set(pictures).size, `niveau ${level} : ${pictures}`).toBe(pictures.length)
        }
      }
    })
  }

  for (const id of ['origines', 'metiers', 'ecrits', 'laboratoire', 'presque-pareil']) {
    it(`${id} : la voix dit toutes les réponses`, () => {
      for (let level = 1; level <= 10; level++) {
        for (const q of draw(id, level, 40).filter((x) => x.choices && !['oui', 'non'].includes(x.answer))) {
          for (const c of q.choices) expect(q.speech, `niveau ${level}`).toContain(c.aria)
        }
      }
    })
  }

  it('le tour du monde : chaque continent a sa forme, et chaque trésor un continent connu', () => {
    expect(Object.keys(CONTINENTS).sort()).toEqual(Object.keys(CONTINENT_PATHS).sort())
    for (const treasure of TREASURES) expect(treasure.some((x) => x in CONTINENTS), String(treasure)).toBe(true)
  })

  it('presque pareil : dans une famille, les mots sont tous différents', () => {
    for (const family of PAIRS) expect(new Set(family.flat()).size).toBe(family.length * 2)
  })

  it('les durées : jamais deux durées du même ordre dans une question', () => {
    const rank = (icon) => DURATIONS.find((d) => d[0] === icon)[2]
    for (const level of [9, 10]) {
      for (const q of draw('durees', level, 50)) {
        const ranks = q.order.map(rank)
        expect(ranks).toEqual([...new Set(ranks)].sort())
        expect(playByTrial(q).api.corrects).toBe(1)
      }
    }
  })

  it('le sudoku : la grille est juste et se remplit sans jamais deviner', () => {
    for (const n of [3, 4]) {
      for (let k = 0; k < 50; k++) {
        const grid = latin(n)
        for (let i = 0; i < n; i++) {
          expect(new Set(grid.slice(i * n, i * n + n)).size).toBe(n)
          expect(new Set(grid.filter((_, j) => j % n === i)).size).toBe(n)
        }
        if (n === 4) for (const i of [0, 2, 8, 10]) expect(new Set([0, 1, 4, 5].map((d) => grid[i + d])).size).toBe(4)
      }
    }
    expect(solveOrder(3, latin(3), [0, 1, 2, 3, 4, 5, 6, 7, 8])).toBeNull()
  })

  it('le nombre mystère : une seule réponse va avec tous les indices', () => {
    for (let level = 1; level <= 10; level++) {
      for (let k = 0; k < 200; k++) {
        const { answer, clues, choices } = mystery(level)
        expect(choices.filter((x) => clues.every(([, ok]) => ok(x))), `niveau ${level}`).toEqual([answer])
        expect(new Set(choices).size).toBe(choices.length)
      }
    }
  })

  it('les labyrinthes : toutes les cases sont reliées, sans boucle', () => {
    for (const [w, h] of [[3, 2], [6, 4], [10, 6]]) {
      const links = maze(w, h)
      const seen = new Set([0])
      for (const i of seen) links[i].forEach((j) => seen.add(j))
      expect(seen.size).toBe(w * h)
      expect(links.flat()).toHaveLength(2 * (w * h - 1))
    }
  })

  it('pair ou impair : un seul nombre proposé convient', () => {
    for (const level of [3, 4, 7, 8, 10]) {
      for (const q of draw('pair-impair', level)) {
        expect(q.choices.filter((c) => c.value % 2 === q.answer % 2)).toHaveLength(1)
      }
    }
  })

  it('mon décor et mon piano : les noms sont enregistrés, les airs se jouent sur les touches', () => {
    for (const { name } of [...PLACES, ...SONGS]) {
      for (const part of name.split(/[!,] /)) expect(partout).toHaveProperty([clipKey(part)])
    }
    for (const { notes } of SONGS) expect(notes.every((n) => KEYS[n])).toBe(true)
  })
})
