import { artworkUrl, spriteUrl } from '../data/pokemon.js'

/**
 * L'image d'un Pokémon. big : la grande image officielle, sinon la petite de l'album.
 * Sans internet (et pas encore gardée), on montre son numéro à la place.
 * crossorigin : l'image est rangée dans la copie hors ligne sans prendre une place démesurée.
 */
export function pokemonImage(p, cls = '', big = false, hidden = false) {
  const src = big ? artworkUrl(p.id) : spriteUrl(p.id)
  return `<span class="poke-img ${cls} ${hidden ? 'poke-hidden' : ''}" data-n="${p.id}">
    <img src="${src}" alt="${hidden ? '' : p.name}" crossorigin="anonymous" loading="${big ? 'eager' : 'lazy'}" decoding="async" draggable="false"
      onerror="this.parentNode.classList.add('poke-missing')">
  </span>`
}
