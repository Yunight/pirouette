import { readdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { GAMES } from '../src/games/index.js'

const files = readdirSync('src/vignettes').map((f) => f.replace('.webp', ''))

describe('les images des jeux', () => {
  it('chaque jeu a la sienne, et aucune ne traîne sans servir', () => {
    expect(files.sort()).toEqual([...GAMES.map((g) => g.id), 'piece-1', 'piece-2'].sort())
  })
  it('deux jeux n’ont jamais la même, et toutes restent légères', () => {
    const images = files.map((f) => readFileSync(`src/vignettes/${f}.webp`))
    expect(new Set(images.map((b) => createHash('md5').update(b).digest('hex'))).size).toBe(files.length)
    expect(Math.max(...images.map((b) => b.length))).toBeLessThan(30_000)
  })
})
