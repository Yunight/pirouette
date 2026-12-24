import { describe, expect, it } from 'vitest'
import { collect, emojiKey, fluentDrawing, isEmoji, usedEmoji } from '../scripts/emoji-plugin.mjs'

describe('les émojis dessinés (Fluent Emoji)', () => {
  it('chaque émoji de l’appli a son dessin', () => {
    const { own, drawings, missing } = collect()
    expect(missing).toEqual([])
    expect(Object.keys(own).length + Object.keys(drawings).length).toBeGreaterThan(300)
    for (const [viewBox, body] of Object.values(drawings)) {
      expect(viewBox).toMatch(/^0 0 \d+ \d+$/)
      expect(body).toMatch(/^<(g|path|defs|circle|ellipse|rect)/)
    }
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
