// Le moteur commun : pas deux fois la même question de suite, et des jeux de cartes qu'on peut finir.
import { describe, expect, it } from 'vitest'
import { GAMES, GAMES_BY_ID } from '../src/games/index.js'
import { nextQuestion } from '../src/games/next-question.js'
import { SEQUENCES, fakeApi, fakeScreen, playByTrial } from './helpers.js'

const keyOf = (q) => q.key ?? q.answer

describe('la question suivante', () => {
  for (const game of GAMES.filter((g) => g.makeQuestion)) {
    it(`${game.id} : jamais deux fois la même question de suite`, () => {
      for (let level = 1; level <= game.levels; level++) {
        for (let round = 0; round < 60; round++) {
          const ctx = { recent: [] }
          let previous
          for (let i = 0; i < 5; i++) {
            const key = keyOf(nextQuestion(game, level, ctx))
            expect(key, `niveau ${level}`).not.toBe(previous)
            previous = key
          }
        }
      }
    })
  }

  it('retient les 4 dernières questions, la plus récente d’abord', () => {
    let n = 0
    const game = { makeQuestion: () => ({ key: ++n }) }
    const ctx = { recent: [] }
    for (let i = 0; i < 6; i++) nextQuestion(game, 1, ctx)
    expect(ctx.recent).toEqual([6, 5, 4, 3])
  })

  it('avec 3 questions possibles, repose celle qui date le plus', () => {
    let n = 0
    const game = { makeQuestion: () => ({ key: ['a', 'b', 'c'][n++ % 3] }) }
    expect(nextQuestion(game, 1, { recent: ['b', 'a', 'c'] }).key).toBe('c')
  })

  it('un jeu qui n’a qu’une seule question la repose, sans tourner en rond', () => {
    const game = { makeQuestion: () => ({ answer: 'seule' }) }
    const ctx = { recent: ['seule'] }
    expect(nextQuestion(game, 1, ctx).answer).toBe('seule')
  })
})

describe('les cartes à ranger', () => {
  for (const [id, levels] of Object.entries(SEQUENCES)) {
    for (const level of levels) {
      it(`${id} niveau ${level} : on peut finir, et toutes les cases sont remplies`, () => {
        for (let run = 0; run < 40; run++) {
          const { screen, api } = playByTrial(GAMES_BY_ID[id].makeQuestion(level, { recent: [] }))
          expect(api.corrects).toBe(1)
          expect(screen.emptySlots()).toBe(0)
        }
      })
    }
  }

  for (const level of SEQUENCES.histoire) {
    it(`histoire niveau ${level} : les images touchées dans l’ordre de l’histoire sont toutes justes`, () => {
      for (let run = 0; run < 40; run++) {
        const q = GAMES_BY_ID.histoire.makeQuestion(level, { recent: [] })
        const screen = fakeScreen()
        const api = fakeApi()
        q.mount(screen.zones, api)
        // La phrase de fin raconte l'histoire : elle donne le bon ordre.
        const place = (card) => q.success.indexOf(card.label)
        const inOrder = screen.cards().filter((c) => c.label !== 'une autre image').sort((a, b) => place(a) - place(b))
        for (const card of inOrder) screen.tap(card)
        expect(api.instructions).toEqual(Array(inOrder.length - 1).fill("Touche l’image qui vient ensuite."))
        expect(api.wrongs, q.success).toEqual([])
        expect(api.corrects, q.success).toBe(1)
      }
    })
  }
})
