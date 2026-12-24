import { describe, expect, it } from 'vitest'
import { dayPart, landscape } from '../src/components/landscape.js'

describe('le paysage de Pirouette', () => {
  it('suit l’heure de la tablette', () => {
    expect([0, 5, 6, 9, 10, 16, 17, 19, 20, 23].map((h) => dayPart(h))).toEqual([
      'nuit', 'nuit', 'matin', 'matin', 'jour', 'jour', 'soir', 'soir', 'nuit', 'nuit',
    ])
  })
  it('n’a de rayons que pour la récompense', () => {
    expect(landscape()).not.toContain('land-rays')
    expect(landscape({ rays: true })).toContain('land-rays')
  })
})
