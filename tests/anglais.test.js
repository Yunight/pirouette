import { expect, it } from 'vitest'
import { gamesOf } from '../src/games/index.js'

const games = gamesOf('anglais')

it('propose les thèmes anglais depuis le registre', () => {
  expect(games.map((game) => game.id)).toEqual([
    'en-animaux', 'en-fruits', 'en-couleurs', 'en-nombres', 'en-corps', 'en-vetements', 'en-maison', 'en-repas', 'en-transports', 'en-nature', 'en-actions', 'en-combien',
  ])
})

for (const game of games.filter((g) => g.id !== 'en-combien')) {
  it(`${game.title} · relie dix mots aux mêmes images dans les phrases`, () => {
    const meanings = new Map()
    for (const level of [8, 9, 10]) {
      const ctx = { recent: [] }
      for (let i = 0; i < 10; i++) {
        const q = game.makeQuestion(level, ctx)
        expect(ctx.recent).not.toContain(q.answer)
        ctx.recent.push(q.answer)
        const target = q.choices.find((c) => c.value === q.answer)
        expect(q.translation).toContain(target.aria)
        expect(new Set(q.choices.map((c) => c.label)).size).toBe(q.choices.length)
        if (level === 8) {
          expect(q.en).toBe(q.answer)
          meanings.set(q.answer, target)
        } else {
          expect(q.en.split(/\W+/)).toContain(q.answer)
          expect(q.en).not.toBe(q.answer)
          expect(target).toEqual(meanings.get(q.answer))
        }
      }
    }
    expect(meanings.size).toBe(10)
  })
}

it('combien ? · les images montrent le bon nombre, et une seule réponse convient', () => {
  const words = ['', 'one', 'two', 'three', 'four', 'five', 'six']
  const game = games.find((g) => g.id === 'en-combien')
  for (let level = 1; level <= 10; level++) {
    for (let i = 0; i < 60; i++) {
      const q = game.makeQuestion(level, { recent: [] })
      const [n] = q.answer.split(' ')
      expect(q.en).toContain(words[n])
      expect(q.en).toMatch(n > 1 ? /s\b/ : /[^s]\.?$/)
      const target = q.choices.find((c) => c.value === q.answer)
      expect([...target.label]).toHaveLength(Number(n))
      expect(new Set(q.choices.map((c) => c.label)).size).toBe(q.choices.length)
    }
  }
})
