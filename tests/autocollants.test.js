import { beforeEach, describe, expect, it, vi } from 'vitest'
import { STICKERS, STICKER_PAGES } from '../src/data/stickers.js'
import { drawingName } from '../scripts/emoji-plugin.mjs'
import { existsSync } from 'node:fs'

describe('les autocollants', () => {
  it('240 autocollants différents, en pages de 20', () => {
    expect(STICKER_PAGES.map((p) => p.stickers.length)).toEqual(Array(12).fill(20))
    for (const field of ['id', 'e', 'n']) expect(new Set(STICKERS.map((s) => s[field])).size, field).toBe(240)
    // « pokemon » est l'autre onglet de l'album : #/album/pokemon.
    expect(STICKERS.map((s) => s.id).filter((id) => !/^[a-z-]+$/.test(id) || id === 'pokemon')).toEqual([])
  })

  it('chacun a une description courte', () => {
    expect(STICKERS.filter((s) => !/^\p{Lu}.{20,98}[.!?»]$/u.test(s.d ?? '')).map((s) => s.id)).toEqual([])
    expect(new Set(STICKERS.map((s) => s.d)).size).toBe(240)
  })

  it('chacun a son dessin de Pirouette', () => {
    expect(STICKERS.filter((s) => !existsSync(`src/dessins/${drawingName(s.e)}`))).toEqual([])
  })
})

describe('la surprise de fin de partie', () => {
  let store
  beforeEach(async () => {
    vi.resetModules()
    store = (await import('../src/lib/store.js')).store
  })
  const own = (n) => (store.state.stickers = STICKERS.slice(0, n).map((s) => s.id))

  it('tant qu’il manque un autocollant, un sans-faute ne donne pas de Pokémon', () => {
    own(238)
    for (const left of [1, 0]) {
      expect(store.awardPrize(true)).toMatchObject({ sticker: expect.anything(), pokemon: null })
      expect(store.stickersDone).toBe(left === 0)
    }
    expect(store.state.pokemon).toEqual([])
  })

  it('album complet : un Pokémon par sans-faute, sinon trois étoiles', () => {
    own(240)
    expect(store.awardPrize(true)).toMatchObject({ sticker: null, pokemon: expect.anything() })
    expect(store.state).toMatchObject({ stars: 0, pokemon: [expect.any(Number)] })
    expect(store.awardPrize(false)).toEqual({ sticker: null, pokemon: null })
    expect(store.state.stars).toBe(3)
  })

  it('les Pokémon déjà gagnés avant restent dans l’album', () => {
    own(40)
    store.state.pokemon = [25, 7]
    store.awardPrize(true)
    expect(store.state.pokemon).toEqual([25, 7])
  })
})
