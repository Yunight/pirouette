import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { THEMES, WORLDS } from '../src/games/index.js'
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
  it('sert de décor aux autres écrans, sans l’heure', () => {
    expect(landscape({ backdrop: true })).toContain('class="landscape backdrop"')
    expect(landscape({ backdrop: true })).not.toContain('data-time')
  })
  it('a une palette pour chaque monde', () => {
    const css = readFileSync(new URL('../src/monde.css', import.meta.url), 'utf8')
    // « Le monde » garde les couleurs du pays de Pirouette.
    const missing = Object.keys({ ...WORLDS, ...THEMES }).filter((id) => id !== 'monde' && !css.includes(`[data-world='${id}']`))
    expect(missing).toEqual([])
  })
})
