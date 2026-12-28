import { describe, expect, it } from 'vitest'
import { models } from '../src/data/handwriting.js'
import { plate } from '../src/games/numicon/kit.js'
import { strokes } from '../src/games/gs/cahier.js'
import { frame } from '../src/games/gs/decouvertes.js'

describe('les plaques', () => {
  it('chacune est d’un seul morceau, avec le bon nombre de trous', () => {
    for (let n = 1; n <= 10; n++) {
      const svg = plate(n)
      expect(svg).not.toContain('NaN')
      expect(svg.match(/<path/g)).toHaveLength(2) // le contour, puis la couleur
      expect(svg.match(/np-hole/g)).toHaveLength(n)
    }
    expect(plate([4, 5]).match(/<path/g)).toHaveLength(4)
  })
})

describe('les lettres du cahier', () => {
  it('se tracent d’un seul trait, accents, tirets et chiffres compris', () => {
    for (const word of ['LÉA', 'ZOË', 'FRANÇOIS', 'JEAN-LOUIS', 'NOÉ B', ...'0123456789']) expect(strokes(word), word).toContain('<path')
    expect(strokes('É').match(/<g>/g)).toHaveLength(1)
  })
  it('laissent la place à la police quand un signe n’a pas de modèle', () => expect(strokes('ŒUF')).toBeNull())
})

describe('les lettres cursives', () => {
  it('remplissent leur carte', () => {
    for (const [letter, lines] of Object.entries(models.lower)) {
      const [x, y, side] = frame(lines)
      expect([x, y, side].every(Number.isFinite), letter).toBe(true)
      expect(side, letter).toBeLessThan(230)
    }
  })
})
