import { describe, expect, it } from 'vitest'
import { GENERATIONS, POKEMON, POKEMON_SAY, artworkUrl, nextPokemon, spriteUrl } from '../src/data/pokemon.js'
import { POKEMON_NAMES } from '../src/data/pokemon-names.js'

describe('Pokémon', () => {
  it('les générations 1 et 2 : 251 Pokémon, dans l’ordre du Pokédex', () => {
    expect(POKEMON).toHaveLength(251)
    expect(POKEMON[0]).toMatchObject({ id: 1, name: 'Bulbizarre', gen: 1 })
    expect(POKEMON[24]).toMatchObject({ id: 25, name: 'Pikachu', gen: 1 })
    expect(POKEMON[150]).toMatchObject({ id: 151, name: 'Mew', gen: 1 })
    expect(POKEMON[151]).toMatchObject({ id: 152, name: 'Germignon', gen: 2 })
    expect(GENERATIONS.at(-1).to).toBe(POKEMON.length)
  })

  it('la voix ne lit ni symbole ni abréviation', () => {
    for (const name of Object.keys(POKEMON_SAY)) expect(POKEMON_NAMES, name).toContain(name)
    for (const p of POKEMON) {
      expect(p.say, p.name).not.toMatch(/[♀♂.0-9]/)
      // « -anne », « -onne » en fin de mot : certaines voix les lisent « -annet ».
      expect(p.say, p.name).not.toMatch(/nne\b/)
    }
  })

  it('on finit la génération 1 avant de passer à la 2', () => {
    const first = (list) => list[0]
    expect(nextPokemon([], first).id).toBe(1)
    const gen1 = POKEMON.filter((p) => p.gen === 1).map((p) => p.id)
    expect(nextPokemon(gen1.slice(0, 150), first).id).toBe(151)
    expect(nextPokemon(gen1, first).id).toBe(152)
    expect(nextPokemon(POKEMON.map((p) => p.id))).toBeNull()
  })

  it('les images viennent du dépôt de PokéAPI', () => {
    expect(spriteUrl(25)).toBe('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png')
    expect(artworkUrl(25)).toMatch(/official-artwork\/25\.png$/)
  })
})
