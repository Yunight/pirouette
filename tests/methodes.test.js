// Méthode de Singapour, Montessori, et le bonjour de Pirouette.
import { describe, expect, it } from 'vitest'
import { GAMES_BY_ID, gamesOf } from '../src/games/index.js'
import { coverage, FILLED, glyphName, holes, isFilled, MAX_SCRIBBLE, scribble } from '../src/games/montessori/lettres-rugueuses.js'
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

  it('lettres rugueuses : la lettre n\'est finie que quand tout le gris est comblé', () => {
    // Un « E » simplifié sur une grille de 64 : une barre verticale et trois barres horizontales.
    const G = 64
    const mask = (rects) => {
      const m = new Uint8Array(G * G)
      for (const [x0, y0, x1, y1] of rects)
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) m[y * G + x] = 1
      return m
    }
    const E = mask([[10, 8, 18, 56], [10, 8, 50, 16], [10, 28, 44, 36], [10, 48, 50, 56]])
    expect(isFilled(E, E, G)).toBe(true)
    // Trois traits sur quatre : un trait fini ne suffit pas.
    const threeStrokes = mask([[10, 8, 18, 56], [10, 8, 50, 16], [10, 28, 44, 36]])
    expect(coverage(E, threeStrokes)).toBeGreaterThan(0.7) // l'ancienne règle disait déjà « bravo »
    expect(isFilled(E, threeStrokes, G)).toBe(false)
    // Le bout de la barre du bas oublié : 96 % rempli, mais il reste un vrai trou gris.
    const noEnd = mask([[10, 8, 18, 56], [10, 8, 50, 16], [10, 28, 44, 36], [10, 48, 44, 56]])
    expect(coverage(E, noEnd)).toBeGreaterThanOrEqual(FILLED)
    expect(holes(E, noEnd, G)).toBeGreaterThan(4)
    expect(isFilled(E, noEnd, G)).toBe(false)
    // Un fin liseré gris le long du trait (doigt un peu à côté) : c'est rempli.
    const sliver = mask([[11, 8, 18, 56], [10, 8, 50, 16], [10, 28, 44, 36], [10, 48, 50, 56]])
    expect(holes(E, sliver, G)).toBe(0)
    expect(isFilled(E, sliver, G)).toBe(true)
  })

  it('lettres rugueuses : déborder un peu en remplissant n\'est pas un gribouillage', () => {
    const G = 64
    const I = new Uint8Array(G * G)
    for (let y = 8; y < 56; y++) for (let x = 28; x < 36; x++) I[y * G + x] = 1
    // Le doigt a frotté toute la lettre en débordant de 4 points de chaque côté : c'est bien.
    const rubbed = new Uint8Array(G * G)
    for (let y = 4; y < 60; y++) for (let x = 24; x < 40; x++) rubbed[y * G + x] = 1
    expect(scribble(I, rubbed, G)).toBeLessThan(0.05)
    // Tout l'écran barbouillé : c'est un gribouillage.
    expect(scribble(I, new Uint8Array(G * G).fill(1), G)).toBeGreaterThan(MAX_SCRIBBLE)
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
