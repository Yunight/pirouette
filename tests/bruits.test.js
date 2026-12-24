// Le Loto sonore : chaque bruit a son fichier, léger, et aucun fichier ne traîne.
import { readdirSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { NOISES } from '../src/games/gs/decouvertes.js'

describe('les bruits du Loto sonore', () => {
  const folder = new URL('../src/data/bruits/', import.meta.url)

  it('un fichier par bruit, de moins de 40 ko', () => {
    expect(readdirSync(folder).sort()).toEqual(NOISES.map(([id]) => `${id}.mp3`).sort())
    for (const [id] of NOISES) expect(statSync(new URL(`${id}.mp3`, folder)).size, id).toBeLessThan(40_000)
  })

  it('un dessin et un nom différents pour chacun', () => {
    for (const k of [1, 2]) expect(new Set(NOISES.map((x) => x[k])).size).toBe(NOISES.length)
  })
})
