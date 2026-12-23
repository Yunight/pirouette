// L'atelier et le chinois : les dessins, les figures à relier, les niveaux des activités.
import { describe, expect, it } from 'vitest'
import { COLORS, DOT_FIGURES, DRAWINGS, DRAWING_FAMILIES, PUZZLE_DRAWINGS, labelPoint, regionsOf, drawingSvg } from '../src/data/drawings.js'
import { clearance } from '../src/lib/label-fit.js'
import { COLOR_THINGS, ZH_COLORS, ZH_NUMBERS, ZH_TEENS, zhNumber } from '../src/data/chinese.js'
import { GAMES_BY_ID } from '../src/games/index.js'
import { fitPieces } from '../src/lib/utils.js'
import { scoreChineseVoice } from '../src/lib/speech.js'
import { MAGIC_LEVELS, magicCalc, magicIntro, magicNumbers, potLine } from '../src/views/studio/coloriage.js'
import { PUZZLE_GRIDS, mixed } from '../src/views/studio/puzzle.js'
import { MEMORY_THEMES } from '../src/data/memory-cards.js'
import { MEMORY_LEVELS } from '../src/views/studio/memory.js'
import { FIGURE_EMOJI, dotLabel, figuresFor, labelSpot } from '../src/views/studio/relie-points.js'

describe('dessins', () => {
  it('ont des identifiants uniques et beaucoup de choix', () => {
    expect(new Set(DRAWINGS.map((d) => d.id)).size).toBe(DRAWINGS.length)
    expect(DRAWINGS.length).toBeGreaterThanOrEqual(100)
    expect(PUZZLE_DRAWINGS.length).toBeGreaterThanOrEqual(100)
  })

  it('sont rangés en familles bien remplies, chaque dessin dans une seule famille', () => {
    expect(DRAWING_FAMILIES.length).toBeGreaterThanOrEqual(6)
    for (const f of DRAWING_FAMILIES) {
      expect(f.drawings.length, f.id).toBeGreaterThanOrEqual(8)
      expect(f.emoji).toBeTruthy()
      for (const d of f.drawings) expect(d.family).toBe(f.id)
    }
    expect(DRAWING_FAMILIES.flatMap((f) => f.drawings).length).toBe(DRAWINGS.length)
  })

  for (const d of DRAWINGS) {
    it(`${d.id} : couleurs connues, numéros dans le dessin, 6 couleurs au plus`, () => {
      for (const [, , color, opts = {}] of d.shapes) {
        if (!opts.deco) expect(COLORS[color], `${d.id} ${color}`).toBeTruthy()
      }
      const regions = regionsOf(d)
      expect(regions.length).toBeGreaterThanOrEqual(4)
      for (const r of regions) {
        const p = labelPoint(r)
        expect(p, `${d.id} zone ${r.i} sans place pour son numéro`).toBeTruthy()
        expect(p[0]).toBeGreaterThanOrEqual(0)
        expect(p[0]).toBeLessThanOrEqual(200)
        expect(p[1]).toBeGreaterThanOrEqual(0)
        expect(p[1]).toBeLessThanOrEqual(200)
      }
      // Le coloriage magique a au plus 6 pots de peinture.
      expect(magicNumbers(d).length).toBeLessThanOrEqual(6)
      expect(drawingSvg(d)).not.toMatch(/undefined|NaN/)
    })
  }
})

describe('coloriage magique', () => {
  it('la voix annonce le vrai numéro du premier pot, à chaque niveau', () => {
    for (let level = 1; level <= 10; level++) {
      for (const d of DRAWINGS.slice(0, 20)) {
        const [color] = magicNumbers(d)
        expect(magicIntro(d, level)).toContain(potLine(MAGIC_LEVELS[level].first, color))
      }
    }
  })

  it('« le 4, c’est l’orange », « le 2, c’est le rouge »', () => {
    expect(potLine(4, 'orange')).toBe("Le 4, c'est l'orange.")
    expect(potLine(2, 'rouge')).toBe("Le 2, c'est le rouge.")
  })

  it('chaque calcul donne bien le numéro de la couleur, à chaque niveau', () => {
    const value = (text) => {
      if (text.includes('+')) return text.split('+').map(Number).reduce((x, y) => x + y)
      if (text.includes('−')) {
        const [c, d] = text.split('−').map(Number)
        expect(d).toBeGreaterThanOrEqual(1)
        return c - d
      }
      return Number(text)
    }
    for (let level = 1; level <= GAMES_BY_ID['coloriage-magique'].levels; level++) {
      const { first } = MAGIC_LEVELS[level]
      for (let n = first; n < first + 6; n++) {
        for (let i = 0; i < 50; i++) {
          const { text, said } = magicCalc(n, level)
          expect(value(text), `niveau ${level} : ${text}`).toBe(n)
          expect(text.length).toBeLessThanOrEqual(5)
          if (level > 1) expect(said).toBeTruthy()
        }
      }
    }
    for (let n = 1; n <= 6; n++) expect(magicCalc(n, 1).text).toBe(String(n))
  })
})

describe('relie les points', () => {
  it('chaque niveau a plusieurs figures', () => {
    for (let level = 1; level <= GAMES_BY_ID['relie-points'].levels; level++) {
      expect(figuresFor(level).length, `niveau ${level}`).toBeGreaterThanOrEqual(5)
    }
  })

  it('l’alphabet du niveau 5 ne dépasse pas Z', () => {
    for (const f of figuresFor(5)) expect(f.pts.length).toBeLessThanOrEqual(26)
    expect(dotLabel(5, 0).text).toBe('A')
    expect(dotLabel(4, 2).text).toBe('6')
  })

  it('les niveaux défi comptent de 5 en 5, de 10 en 10, à rebours, en minuscules et depuis 11', () => {
    expect(dotLabel(6, 2).text).toBe('15')
    expect(dotLabel(7, 9).text).toBe('100')
    expect(dotLabel(8, 0, 14).text).toBe('14')
    expect(dotLabel(8, 13, 14).text).toBe('1')
    expect(dotLabel(9, 1).text).toBe('b')
    expect(dotLabel(10, 0).text).toBe('11')
    for (const f of figuresFor(7)) expect(f.pts.length * 10).toBeLessThanOrEqual(100)
    for (const f of figuresFor(10)) expect(f.pts.length + 10).toBeLessThanOrEqual(30)
  })

  it('beaucoup de figures, et assez pour chaque niveau', () => {
    expect(DOT_FIGURES.length).toBeGreaterThanOrEqual(60)
    expect(new Set(DOT_FIGURES.map((f) => f.id)).size).toBe(DOT_FIGURES.length)
    for (let level = 1; level <= 10; level++) expect(figuresFor(level).length, `niveau ${level}`).toBeGreaterThanOrEqual(10)
  })

  for (const f of DOT_FIGURES) {
    it(`${f.id} : points dans le cadre, numéros bien séparés`, () => {
      expect(FIGURE_EMOJI[f.id]).toBeTruthy()
      expect(COLORS[f.color]).toBeTruthy()
      for (const [x, y] of f.pts) {
        expect(x).toBeGreaterThanOrEqual(0)
        expect(x).toBeLessThanOrEqual(100)
        expect(y).toBeGreaterThanOrEqual(0)
        expect(y).toBeLessThanOrEqual(100)
      }
      const labels = f.pts.map((_, k) => labelSpot(f.pts, k))
      for (let i = 0; i < labels.length; i++) {
        for (let j = i + 1; j < labels.length; j++) {
          const d = Math.hypot(labels[i][0] - labels[j][0], labels[i][1] - labels[j][1])
          expect(d, `${f.id} : numéros ${i + 1} et ${j + 1} trop proches`).toBeGreaterThanOrEqual(8)
        }
      }
    })
  }
})

describe('puzzle et mémory', () => {
  it('un niveau par grille de puzzle, de 4 à 25 pièces', () => {
    const levels = GAMES_BY_ID.puzzle.levels
    for (let level = 1; level <= levels; level++) expect(PUZZLE_GRIDS[level]).toBeTruthy()
    expect(PUZZLE_GRIDS[1][0] * PUZZLE_GRIDS[1][1]).toBe(4)
    expect(PUZZLE_GRIDS[levels][0] * PUZZLE_GRIDS[levels][1]).toBe(25)
  })

  it('les pièces sont toujours mélangées', () => {
    for (const n of [4, 6, 9, 12, 16, 20, 25]) {
      for (let i = 0; i < 100; i++) {
        const m = mixed(n)
        expect([...m].sort((a, b) => a - b)).toEqual([...Array(n).keys()])
        expect(m.every((v, k) => v === k)).toBe(false)
      }
    }
  })

  it('fitPieces range toutes les pièces dans la boîte', () => {
    for (const n of [4, 6, 9, 12, 16, 20, 25]) {
      const { w, h, cols } = fitPieces(n, 400, 600, 8, 200, 1)
      const rows = Math.ceil(n / cols)
      expect(cols * w + (cols - 1) * 8).toBeLessThanOrEqual(400.01)
      expect(rows * h + (rows - 1) * 8).toBeLessThanOrEqual(600.01)
    }
  })

  it('chaque thème de mémory a assez de cartes pour le plus grand niveau', () => {
    const most = Math.max(...Object.values(MEMORY_LEVELS).map(([pairs]) => pairs))
    for (let level = 1; level <= GAMES_BY_ID.memory.levels; level++) {
      const [pairs, cols, rows] = MEMORY_LEVELS[level]
      expect(cols * rows).toBe(pairs * 2)
    }
    for (const t of MEMORY_THEMES) {
      expect(t.cards.length, t.id).toBeGreaterThanOrEqual(most)
      expect(new Set(t.cards.map(([e]) => e)).size).toBe(t.cards.length)
    }
  })
})

describe('chinois', () => {
  it('les nombres de 1 à 20 sont complets et dans l’ordre', () => {
    expect(ZH_NUMBERS.map((x) => x.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(ZH_TEENS.map((x) => x.n)).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20])
    expect(zhNumber(14).zh).toBe('十四')
    expect(zhNumber(20).zh).toBe('二十')
    for (let n = 1; n <= 20; n++) {
      const x = zhNumber(n)
      expect(x.n).toBe(n)
      expect(x.py && x.approx).toBeTruthy()
    }
  })

  it('chaque couleur existe dans l’atelier et a deux objets', () => {
    for (const c of ZH_COLORS) {
      expect(COLORS[c.key]).toBeTruthy()
      expect(c.zh && c.py && c.approx).toBeTruthy()
      expect(COLOR_THINGS.filter((t) => t.key === c.key).length).toBeGreaterThanOrEqual(2)
    }
  })

  it('préfère une voix mandarine et écarte le cantonais', () => {
    const v = (name, lang, extra = {}) => ({ name, lang, voiceURI: name, localService: true, ...extra })
    const mandarin = v('Microsoft Xiaoxiao Online (Natural) - Chinese (Mainland)', 'zh-CN', { localService: false })
    const taiwan = v('Microsoft HsiaoChen Online (Natural) - Chinese (Taiwan)', 'zh-TW', { localService: false })
    const cantonese = v('Microsoft HiuGaai Online (Natural) - Chinese (Cantonese Traditional)', 'zh-HK', { localService: false })
    expect(scoreChineseVoice(mandarin)).toBeGreaterThan(scoreChineseVoice(taiwan))
    expect(scoreChineseVoice(cantonese)).toBeLessThan(0)
  })
})

describe('place des numéros du coloriage magique', () => {
  const best = (d, cols) => {
    const k = d.indexOf(Math.max(...d))
    return [k % cols, Math.floor(k / cols)]
  }

  it('la plus grande marge est au milieu d’une zone libre', () => {
    const d = clearance(Array(5 * 5).fill(true), 5, 5)
    expect(best(d, 5)).toEqual([2, 2])
    expect(d[0]).toBe(1)
  })

  it('une partie cachée repousse le numéro vers la partie visible', () => {
    // 9 × 5 cases ; les 4 colonnes de gauche sont cachées par une autre forme.
    const free = Array.from({ length: 9 * 5 }, (_, k) => k % 9 >= 4)
    const d = clearance(free, 9, 5)
    const [x] = best(d, 9)
    expect(x).toBeGreaterThanOrEqual(5)
    expect(d[2 * 9 + 1]).toBe(0)
  })
})
