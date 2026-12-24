import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { LISTENING } from '../src/data/histoires-lues.js'
import { stories } from '../src/views/histoires.js'
import { GAMES_BY_ID } from '../src/games/index.js'

describe('les grandes images (src/scenes)', () => {
  it('chaque chapitre et chaque histoire a la sienne, et aucune ne traîne sans servir', () => {
    const chapters = stories.flatMap(([, steps]) => steps.map(([scene]) => scene))
    const wanted = [...chapters, ...LISTENING.map((s) => s.id), 'carte'].map((name) => `${name}.webp`)
    expect(new Set(wanted).size).toBe(wanted.length)
    expect(readdirSync('src/scenes').sort()).toEqual(wanted.sort())
  })

  it('ce sont des WebP légers', () => {
    for (const file of readdirSync('src/scenes')) {
      const data = readFileSync(`src/scenes/${file}`)
      expect(data.toString('latin1', 8, 12)).toBe('WEBP')
      expect(data.length, file).toBeLessThan(45_000)
    }
  })

  it('« Écoute l’histoire » montre l’image jusqu’au niveau 8, puis on écoute seulement', () => {
    for (let level = 1; level <= 10; level++) {
      const q = GAMES_BY_ID['ecoute-histoire'].makeQuestion(level, { recent: [] })
      expect(JSON.stringify(q).includes('class=\\"scene\\"'), `niveau ${level}`).toBe(level < 9)
    }
  })

  it('les jeux se chargent aussi sans Vite, pour enregistrer la voix', () => {
    execFileSync(process.execPath, ['--input-type=module', '-e', "await import('./src/games/index.js')"])
  })
})
