import { expect, it } from 'vitest'
import { gamesOf } from '../src/games/index.js'

const games = gamesOf('anglais')

it('propose les quatre thèmes anglais depuis le registre', () => {
  expect(games.map((game) => game.id)).toEqual(['en-animaux', 'en-fruits', 'en-couleurs', 'en-nombres'])
})

for (const game of games) {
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
