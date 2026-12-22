// Gagner un Pokémon sans internet : son image doit déjà être dans la tablette.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { pokemonImage } from '../src/components/pokemon.js'
import { POKEMON, artworkUrl, nextPokemon, spriteUrl } from '../src/data/pokemon.js'

let kept // les images gardées dans la tablette
let online
let asked

/** Ouvre l'appli : la réserve repart de ce que la tablette a gardé. */
async function openReserve() {
  vi.resetModules()
  return import('../src/lib/pokemon-cache.js')
}

beforeEach(() => {
  kept = new Set()
  online = true
  asked = []
  vi.stubGlobal('caches', {
    open: async () => ({ keys: async () => [...kept].map((url) => ({ url })), put: async (url) => void kept.add(url) }),
  })
  vi.stubGlobal('navigator', {
    get onLine() {
      return online
    },
  })
  vi.stubGlobal('fetch', async (url) => {
    if (!online) throw new Error('hors ligne')
    asked.push(url)
    return { ok: true }
  })
})
afterEach(() => vi.unstubAllGlobals())

describe('le prochain Pokémon', () => {
  const first = (list) => list[0]

  it('on gagne d’abord un Pokémon dont l’image est prête', () => {
    expect(nextPokemon([], first, new Set([42]))?.id).toBe(42)
  })

  it('aucune image prête : on gagne quand même un Pokémon', () => {
    expect(nextPokemon([42], first, new Set([42])).id).toBe(1)
  })

  it('une image prête de la génération 2 ne passe pas devant la génération 1', () => {
    expect(nextPokemon([], first, new Set([200])).id).toBe(1)
  })
})

describe('la réserve d’images', () => {
  it('avec internet, garde les deux images des 20 prochains Pokémon', async () => {
    const { fillReserve, readyImages } = await openReserve()
    await fillReserve([])
    expect(readyImages.size).toBe(20)
    for (const id of readyImages) {
      expect(id).toBeLessThanOrEqual(151)
      expect(kept).toContain(artworkUrl(id))
      expect(kept).toContain(spriteUrl(id))
    }
  })

  it('sans internet ensuite : 20 sans-faute donnent 20 Pokémon avec leur image', async () => {
    await (await openReserve()).fillReserve([])
    online = false
    const { fillReserve, readyImages } = await openReserve()
    await fillReserve([])
    const owned = []
    for (let i = 0; i < 20; i++) {
      const p = nextPokemon(owned, undefined, readyImages)
      expect(kept, p.name).toContain(artworkUrl(p.id))
      owned.push(p.id)
    }
  })

  it('ne redemande pas ce qui est déjà gardé, et remplace ce qui a été gagné', async () => {
    const { fillReserve, readyImages } = await openReserve()
    await fillReserve([])
    asked = []
    await fillReserve([])
    expect(asked).toEqual([])
    await fillReserve([[...readyImages][0]])
    expect(asked).toHaveLength(2)
  })

  it('génération 1 presque finie : la réserve continue avec la génération 2', async () => {
    const { fillReserve, readyImages } = await openReserve()
    const owned = POKEMON.filter((p) => p.id <= 149).map((p) => p.id)
    owned.forEach((id) => kept.add(artworkUrl(id)).add(spriteUrl(id)))
    await fillReserve(owned)
    const next = [...readyImages].filter((id) => id > 149)
    expect(next).toHaveLength(20)
    expect(next).toEqual(expect.arrayContaining([150, 151]))
  })

  it('un Pokémon gagné sans son image la reçoit au retour d’internet', async () => {
    const { fillReserve } = await openReserve()
    await fillReserve([25])
    expect(kept).toContain(artworkUrl(25))
  })

  it('internet coupé au milieu, ou pas de copie possible : rien ne casse', async () => {
    const { fillReserve } = await openReserve()
    vi.stubGlobal('fetch', async () => {
      throw new Error('coupé')
    })
    await expect(fillReserve([])).resolves.toBeUndefined()
    vi.stubGlobal('caches', undefined)
    await expect(fillReserve([])).resolves.toBeUndefined()
  })
})

describe('une image qui ne charge pas', () => {
  /** Joue le « onerror » de l'image, comme le navigateur. */
  function fail(img) {
    new Function(img.onerror).call(img)
  }
  function image(html) {
    const added = []
    const attr = (name) => html.match(new RegExp(`${name}="([^"]*)"`))?.[1]
    const dataset = attr('data-small') ? { small: attr('data-small') } : {}
    return { src: attr('src'), onerror: attr('onerror'), dataset, classList: { add() {} }, parentNode: { classList: { add: (c) => added.push(c) } }, added }
  }

  it('la grande image manque : on montre la petite, puis seulement le numéro', () => {
    const img = image(pokemonImage(POKEMON[24], 'poke-big', true))
    fail(img)
    expect(img.src).toBe(spriteUrl(25))
    expect(img.added).toEqual([])
    fail(img)
    expect(img.added).toEqual(['poke-missing'])
  })

  it('la petite image manque : le numéro', () => {
    const img = image(pokemonImage(POKEMON[24]))
    fail(img)
    expect(img.added).toEqual(['poke-missing'])
  })
})
