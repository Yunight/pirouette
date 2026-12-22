// La réserve d'images de Pokémon. La grande image n'était chargée qu'au moment de gagner : sans
// internet, l'enfant ne voyait qu'un numéro. Maintenant, dès que la tablette a internet, elle garde
// à l'avance les images des prochains Pokémon, et c'est parmi eux qu'on gagne (voir nextPokemon).
import { GENERATIONS, POKEMON, artworkUrl, spriteUrl } from '../data/pokemon.js'
import { shuffle } from './utils.js'

const IMAGES = 'pokemon-images' // le même nom que dans scripts/offline-plugin.mjs
const RESERVE = 20 // environ 3 Mo ; les 251 en feraient 34

/** Les Pokémon dont les deux images sont dans la tablette. */
export const readyImages = new Set()

let filling = null

/**
 * Complète la réserve : les prochains Pokémon à gagner, puis ceux déjà gagnés dont l'image manque.
 * Sans internet, relit seulement ce qui est gardé. Ne rate jamais : on réessaiera plus tard.
 */
export function fillReserve(owned) {
  filling ??= fill(owned)
    .catch(() => {})
    .finally(() => (filling = null))
  return filling
}

async function fill(owned) {
  // Pas de copie possible hors https (essai de l'appli sur le Wi-Fi de la maison).
  const cache = await globalThis.caches?.open(IMAGES)
  if (!cache) return
  const kept = new Set((await cache.keys()).map((req) => req.url))
  const urls = (p) => [artworkUrl(p.id), spriteUrl(p.id)]
  for (const p of POKEMON) {
    if (urls(p).every((url) => kept.has(url))) readyImages.add(p.id)
    else readyImages.delete(p.id)
  }
  if (navigator.onLine === false) return

  const have = new Set(owned)
  const isReady = (p) => readyImages.has(p.id)
  const next = GENERATIONS.flatMap((g) => {
    const missing = shuffle(POKEMON.filter((p) => p.gen === g.n && !have.has(p.id)))
    return [...missing.filter(isReady), ...missing.filter((p) => !isReady(p))]
  }).slice(0, RESERVE)
  const won = POKEMON.filter((p) => have.has(p.id))

  // Une image à la fois : le jeu garde la priorité sur le réseau.
  for (const p of [...next, ...won]) {
    if (isReady(p)) continue
    let complete = true
    for (const url of urls(p)) {
      if (kept.has(url)) continue
      const res = await fetch(url, { priority: 'low' })
      if (res.ok) await cache.put(url, res)
      else complete = false
    }
    if (complete) readyImages.add(p.id)
  }
}
