// La question ne donne pas la réponse : ni par la voix, ni par le dessin.
import { describe, expect, it } from 'vitest'
import { GAMES_BY_ID } from '../src/games/index.js'

const draw = (id, level, n = 200) => Array.from({ length: n }, () => GAMES_BY_ID[id].makeQuestion(level, { recent: [] }))

describe('la réponse reste à trouver', () => {
  for (const id of ['graine', 'cycle', 'journee', 'semaine']) {
    it(`${id} : la voix dit les étapes dans l’ordre des cartes, pas dans le bon ordre`, () => {
      for (const level of [1, 2, 4, 6]) {
        const questions = draw(id, level)
        for (const q of questions) expect(q.speech.split(' | ').slice(1)).toEqual(q.names)
        // Les cartes sont mélangées : la même suite est annoncée de plusieurs façons.
        const orders = new Map()
        for (const q of questions) orders.set(q.key, (orders.get(q.key) ?? new Set()).add(q.speech))
        expect([...orders.values()].some((said) => said.size > 1)).toBe(true)
      }
    })
  }

  it('les mois : une fête n’a jamais le dessin de son mois', () => {
    for (const level of [1, 2, 3]) {
      for (const q of draw('mois', level)) expect(q.choices.filter((c) => q.visual.includes(c.value[0])).map((c) => c.value[1])).toEqual([])
    }
  })

  it('les émotions : « surprise » n’est jamais proposée avec « joie »', () => {
    const surprises = [1, 5, 8, 10].flatMap((level) => draw('emotions', level)).filter((q) => q.answer.includes('surprise'))
    expect(surprises.length).toBeGreaterThan(20)
    for (const q of surprises) expect(q.choices.some((c) => c.value.includes('joie'))).toBe(false)
  })
})
