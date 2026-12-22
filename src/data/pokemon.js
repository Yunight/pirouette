// Les Pokémon à collectionner (générations 1 et 2) : on en gagne un à chaque sans-faute.
// Les noms viennent de PokéAPI (scripts/pokemon-names.mjs) ; les images viennent du dépôt d'images
// de PokéAPI, et sont gardées à l'avance pour jouer sans internet (src/lib/pokemon-cache.js).
import { POKEMON_NAMES } from './pokemon-names.js'
import { pick } from '../lib/utils.js'

/**
 * Comment la voix doit dire certains noms : les symboles (♀, M.) et les noms à l'anglaise
 * seraient mal lus. Ces écritures suivent la prononciation du dessin animé en français.
 * Jamais de double n en fin de mot (« -anne », « -onne ») : certaines voix le lisent « -annet ».
 */
export const POKEMON_SAY = {
  'Nidoran♀': 'Nidoran femelle',
  'Nidoran♂': 'Nidoran mâle',
  'M. Mime': 'Monsieur Mime',
  Mew: 'Miou',
  Mewtwo: 'Mioutou',
  Porygon2: 'Porigone deux',
  'Ho-Oh': 'Ho-Ho',
  Celebi: 'Célébi',
  Hoothoot: 'Houthoute',
  Tentacool: 'Tentacoule',
  Kicklee: 'Kiklie',
  Persian: 'Persiane',
  Qwilfish: 'Kouilfiche',
  Steelix: 'Stilix',
  Raikou: 'Raïkou',
  Suicune: 'Souicoune',
  Togepi: 'Togépi',
  Togetic: 'Togétic',
  // « chu » se dit « chou », le « u » japonais se dit « ou ».
  Pikachu: 'Pikachou',
  Raichu: 'Raïchou',
  Pichu: 'Pichou',
  Kabuto: 'Kabouto',
  Kabutops: 'Kaboutopse',
  Natu: 'Natou',
  Xatu: 'Xatou',
  // La voix lirait « ill » comme dans « fille ».
  Marill: 'Marile',
  Azumarill: 'Azoumarile',
  // Le « s » et le « g » de la fin se disent.
  Paras: 'Parasse',
  Caninos: 'Caninosse',
  Staross: 'Starosse',
  Tauros: 'Torosse',
  Kokiyas: 'Kokiyasse',
  Migalos: 'Migalosse',
  Girafarig: 'Girafarigue',
  Noarfang: 'Noarfangue',
  Nidoking: 'Nidokingue',
  Nidoqueen: 'Nidokouine',
  Porygon: 'Porigone',
  Lanturn: 'Lanteurne',
  Foretress: 'Fortèresse',
  Octillery: 'Octilleri',
  Phanpy: 'Fanpi',
  Donphan: 'Donfane',
  Entei: 'Enntéï',
}

export const GENERATIONS = [
  { n: 1, title: 'Génération 1', from: 1, to: 151 },
  { n: 2, title: 'Génération 2', from: 152, to: 251 },
]

export const POKEMON = POKEMON_NAMES.map((name, i) => ({
  id: i + 1,
  name,
  say: POKEMON_SAY[name] ?? name,
  gen: i < 151 ? 1 : 2,
}))

export const POKEMON_BY_ID = Object.fromEntries(POKEMON.map((p) => [p.id, p]))

const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'
/** La petite image (96 px), pour l'album. */
export const spriteUrl = (id) => `${SPRITES}/${id}.png`
/** La grande image officielle, quand on gagne ou qu'on ouvre un Pokémon. */
export const artworkUrl = (id) => `${SPRITES}/other/official-artwork/${id}.png`

/**
 * Le prochain Pokémon à gagner : au hasard parmi ceux qui manquent,
 * en finissant la génération 1 avant de passer à la 2. null s'ils sont tous là.
 * ready : ceux dont l'image est déjà dans la tablette passent d'abord (elle s'affichera sans internet).
 */
export function nextPokemon(owned, choose = pick, ready = new Set()) {
  const have = new Set(owned)
  for (const g of GENERATIONS) {
    const missing = POKEMON.filter((p) => p.gen === g.n && !have.has(p.id))
    const shown = missing.filter((p) => ready.has(p.id))
    if (missing.length) return choose(shown.length ? shown : missing)
  }
  return null
}
