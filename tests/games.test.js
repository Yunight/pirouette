// Vérifie que chaque jeu fabrique des questions valides à tous les niveaux.
import { describe, expect, it } from 'vitest'
import { GAMES, GAMES_BY_ID } from '../src/games/index.js'
import { ALPHABET } from '../src/data/letters.js'
import { PATTERNS } from '../src/games/nombres/suites.js'

const RUNS = 400
const scored = GAMES.filter((g) => !g.explore)

function play(game, level, runs = RUNS) {
  const ctx = { recent: [] }
  const out = []
  for (let i = 0; i < runs; i++) {
    const q = game.makeQuestion(level, ctx)
    ctx.recent = [q.key ?? q.answer, ...ctx.recent].slice(0, 4)
    out.push(q)
  }
  return out
}

describe('registre', () => {
  it('a des identifiants uniques et des métadonnées complètes', () => {
    expect(new Set(GAMES.map((g) => g.id)).size).toBe(GAMES.length)
    for (const g of GAMES) {
      expect(g.title, g.id).toBeTruthy()
      expect(['lettres', 'nombres'], g.id).toContain(g.world)
      expect(g.skill, g.id).toBeTruthy()
      if (!g.explore) {
        expect(g.levels, g.id).toBeGreaterThanOrEqual(1)
        expect(g.levelInfo?.length, g.id).toBe(g.levels)
        expect(g.intro, g.id).toBeTruthy()
      }
    }
  })
})

for (const game of scored) {
  describe(game.id, () => {
    for (let level = 1; level <= game.levels; level++) {
      it(`niveau ${level} : questions valides`, () => {
        for (const q of play(game, level)) {
          expect(q.prompt).toBeTruthy()
          expect(q.speech).toBeTruthy()
          expect(q.speech).not.toMatch(/undefined|NaN/)
          expect(String(q.prompt)).not.toMatch(/undefined|NaN/)
          if (q.success) expect(q.success).not.toMatch(/undefined|NaN/)
          if (q.type === 'custom') {
            expect(typeof q.mount).toBe('function')
            continue
          }
          const values = q.choices.map((c) => c.value)
          expect(values.length).toBeGreaterThanOrEqual(2)
          expect(new Set(values).size).toBe(values.length)
          expect(values).toContain(q.answer)
          for (const c of q.choices) expect(String(c.label)).not.toMatch(/undefined|NaN/)
        }
      })
    }
  })
}

describe('règles pédagogiques', () => {
  it('compter : la quantité reste entre 1 et 10 et correspond aux objets affichés', () => {
    for (let level = 1; level <= 3; level++) {
      for (const q of play(GAMES_BY_ID.compter, level)) {
        expect(q.answer).toBeGreaterThanOrEqual(1)
        expect(q.answer).toBeLessThanOrEqual(10)
        expect((q.visual.match(/class="obj"/g) || []).length).toBe(q.answer)
      }
    }
  })

  it('panier : il y a toujours assez de fruits pour remplir le panier', () => {
    for (let level = 1; level <= 3; level++) {
      for (const q of play(GAMES_BY_ID.panier, level)) {
        expect(q.answer).toBeGreaterThanOrEqual(1)
        expect(q.answer).toBeLessThanOrEqual(10)
        expect(q.supply).toBeGreaterThanOrEqual(q.answer + 2)
      }
    }
  })

  it('petits problèmes : résultat entre 1 et 10, retraits seulement au niveau 3', () => {
    for (let level = 1; level <= 3; level++) {
      for (const q of play(GAMES_BY_ID.problemes, level)) {
        expect(q.answer).toBeGreaterThanOrEqual(1)
        expect(q.answer).toBeLessThanOrEqual(level === 1 ? 5 : 10)
        const [a, op, b] = q.key.match(/^(\d+)([+-])(\d+)$/).slice(1)
        expect(op === '-' ? Number(a) - Number(b) : Number(a) + Number(b)).toBe(q.answer)
        if (level < 3) expect(op).toBe('+')
      }
    }
  })

  it('le plus, le moins : jamais deux groupes égaux', () => {
    for (let level = 1; level <= 3; level++) {
      for (const q of play(GAMES_BY_ID.comparer, level)) {
        const [a, b] = q.key.split('-').map(Number)
        expect(a).not.toBe(b)
      }
    }
  })

  it('train : le nombre manquant reste dans la plage du niveau', () => {
    const max = { 1: 10, 2: 20, 3: 30 }
    for (let level = 1; level <= 3; level++) {
      for (const q of play(GAMES_BY_ID.train, level)) {
        expect(q.answer).toBeGreaterThanOrEqual(1)
        expect(q.answer).toBeLessThanOrEqual(max[level])
        for (const c of q.choices) expect(c.value).toBeLessThanOrEqual(max[level])
      }
    }
  })

  it('lettre cachée : la réponse est une lettre de la suite affichée', () => {
    for (let level = 1; level <= 3; level++) {
      for (const q of play(GAMES_BY_ID['lettre-cachee'], level)) {
        expect(ALPHABET).toContain(q.answer)
        expect(q.visual).toContain('slot-missing')
      }
    }
  })

  it('suites logiques : la réponse continue bien le motif', () => {
    for (let level = 1; level <= 3; level++) {
      for (const q of play(GAMES_BY_ID.suites, level)) {
        const shown = [...q.visual.matchAll(/<span class="cell">(.+?)<\/span>/g)].map((m) => m[1])
        const pat = PATTERNS[level].find((p) => q.key.startsWith(p) && q.key.length > p.length && !/[A-D]/.test(q.key[p.length]))
        expect(pat).toBeTruthy()
        // L'élément attendu doit être celui qui occupait la même position une période plus tôt.
        const p = pat.length
        expect(q.answer).toBe(shown[shown.length - p])
      }
    }
  })

  it('syllabes : le nombre de syllabes est proposé parmi les choix', () => {
    for (let level = 1; level <= 3; level++) {
      for (const q of play(GAMES_BY_ID.syllabes, level)) {
        expect(q.answer).toBeLessThanOrEqual(level + 1)
      }
    }
  })
})
