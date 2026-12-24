import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { collect, drawingName, emojiKey, fluentDrawing, isEmoji, usedEmoji } from '../scripts/emoji-plugin.mjs'

describe('les émojis dessinés (Fluent Emoji)', () => {
  it('chaque émoji de l’appli a son dessin', () => {
    const { own, drawings, missing } = collect()
    expect(missing).toEqual([])
    expect(Object.keys(own).length).toBeGreaterThan(450)
    for (const [viewBox, body] of Object.values(drawings)) {
      expect(viewBox).toMatch(/^0 0 \d+ \d+$/)
      expect(body).toMatch(/^<(g|path|defs|circle|ellipse|rect)/)
    }
  })

  it('les dessins de Pirouette sont des WebP légers, et aucun ne traîne sans servir', () => {
    const { own } = collect()
    for (const file of Object.values(own)) {
      const data = readFileSync(file)
      expect(data.toString('latin1', 8, 12)).toBe('WEBP')
      expect(data.length, file).toBeLessThan(16_000)
    }
    const used = new Set([...usedEmoji()].map(drawingName))
    expect(readdirSync('src/dessins').filter((f) => f.endsWith('.webp') && !used.has(f))).toEqual([])
  })

  it('les symboles de texte restent du texte : « Nidoran♀ », ©', () => {
    expect(isEmoji('♀')).toBe(false)
    expect(isEmoji('©')).toBe(false)
    expect(isEmoji('♀️')).toBe(true)
    expect(isEmoji('🍎')).toBe(true)
    expect(isEmoji('🏴‍☠️')).toBe(true)
    expect(usedEmoji().has('♀')).toBe(false)
  })

  it('« ✏️ » et « ✏ » ont le même dessin', () => {
    expect(emojiKey('✏️')).toBe('✏')
    expect(fluentDrawing('✏️')).toEqual(fluentDrawing('✏'))
    expect(fluentDrawing('🏴‍☠️')).not.toBeNull()
  })
})
