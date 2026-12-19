// Méthode de Singapour, Montessori, et le bonjour de Pirouette.
import { describe, expect, it } from 'vitest'
import { GAMES_BY_ID, gamesOf } from '../src/games/index.js'
import { coverage, glyphName, precision } from '../src/games/montessori/lettres-rugueuses.js'
import { GREET_EVERY, shouldGreet } from '../src/views/home.js'

function play(game, level, runs = 300) {
  const ctx = { recent: [] }
  const out = []
  for (let i = 0; i < runs; i++) {
    const q = game.makeQuestion(level, ctx)
    ctx.recent = [q.key ?? q.answer, ...ctx.recent].slice(0, 4)
    out.push(q)
  }
  return out
}

describe('les mondes des méthodes', () => {
  it('Singapour et Montessori ont chacun trois jeux', () => {
    expect(gamesOf('singapour').map((g) => g.id)).toEqual(['cadre-dix', 'liens-nombres', 'barres'])
    expect(gamesOf('montessori').map((g) => g.id)).toEqual(['lettres-rugueuses', 'barres-numeriques', 'perles'])
  })
})

describe('Singapour', () => {
  it('cadre à 10 : au niveau 3, la réponse complète à 10', () => {
    for (const q of play(GAMES_BY_ID['cadre-dix'], 3)) expect(q.key + q.answer).toBe(10)
    for (const q of play(GAMES_BY_ID['cadre-dix'], 4)) expect(q.answer).toBeGreaterThan(10)
  })

  it('le tout et les parties : le tout est toujours la somme des parties', () => {
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID['liens-nombres'], level)) {
        const [whole, parts, missing] = q.key.split(':')
        const ps = parts.split('-').map(Number)
        expect(ps.reduce((a, b) => a + b, 0)).toBe(Number(whole))
        expect(ps.every((p) => p >= 1)).toBe(true)
        expect(q.answer).toBe(missing === 'whole' ? Number(whole) : ps[Number(missing)])
        if (level === 4) expect(Number(whole)).toBe(10)
        if (level === 5) expect(ps).toHaveLength(3)
      }
    }
  })

  it('les barres : réponses entre 1 et 10, dans les choix', () => {
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.barres, level)) {
        expect(q.answer).toBeGreaterThanOrEqual(1)
        expect(q.answer).toBeLessThanOrEqual(10)
        expect(q.speech).not.toMatch(/undefined/)
        expect(q.visual).toContain('bar-brace')
      }
    }
  })
})

describe('Montessori', () => {
  it('lettres rugueuses : la voix dit le nom des lettres et des chiffres', () => {
    expect(glyphName('Q')).toBe('cu')
    expect(glyphName('m')).toBe('aime')
    expect(glyphName('7')).toBe('sept')
  })

  it('lettres rugueuses : on mesure la part de la lettre suivie par le doigt', () => {
    const letter = Uint8Array.from([1, 1, 1, 1, 0, 0])
    expect(coverage(letter, Uint8Array.from([1, 1, 0, 0, 1, 1]))).toBe(0.5)
    expect(coverage(letter, Uint8Array.from([1, 1, 1, 1, 0, 0]))).toBe(1)
  })

  it('lettres rugueuses : un gribouillage hors de la lettre ne compte pas', () => {
    const letter = Uint8Array.from([1, 1, 0, 0, 0, 0])
    expect(precision(letter, Uint8Array.from([1, 1, 0, 0, 0, 0]))).toBe(1)
    expect(precision(letter, Uint8Array.from([1, 1, 1, 1, 1, 1]))).toBeCloseTo(1 / 3)
  })

  it('barres numériques : au niveau 5, les deux barres font 10', () => {
    for (const q of play(GAMES_BY_ID['barres-numeriques'], 5)) expect(q.key + q.answer).toBe(10)
  })

  it('perles dorées : de 1 à 9, puis jusqu’à 30', () => {
    for (const q of play(GAMES_BY_ID.perles, 1)) expect(q.answer).toBeLessThanOrEqual(9)
    for (let level = 2; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.perles, level)) {
        expect(q.answer).toBeGreaterThanOrEqual(10)
        expect(q.answer).toBeLessThanOrEqual(30)
      }
    }
  })
})

describe('le bonjour de Pirouette', () => {
  it('une fois, puis plus avant 30 minutes', () => {
    const t = 1_000_000
    expect(shouldGreet(t, 0)).toBe(true)
    expect(shouldGreet(t + 5 * 60 * 1000, t)).toBe(false)
    expect(shouldGreet(t + GREET_EVERY, t)).toBe(true)
  })
})
