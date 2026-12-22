import { artworkUrl, spriteUrl } from '../data/pokemon.js'

/**
 * L'image d'un Pokémon. big : la grande image officielle, sinon la petite de l'album.
 * Sans internet (et pas encore gardée), on montre la petite à la place de la grande, sinon son numéro.
 * crossorigin : l'image est rangée dans la copie hors ligne sans prendre une place démesurée.
 */
export function pokemonImage(p, cls = '', big = false, hidden = false) {
  const small = spriteUrl(p.id)
  return `<span class="poke-img ${cls} ${hidden ? 'poke-hidden' : ''}" data-n="${p.id}">
    <img src="${big ? artworkUrl(p.id) : small}" ${big ? `data-small="${small}"` : ''} alt="${hidden ? '' : p.name}" crossorigin="anonymous" loading="${big ? 'eager' : 'lazy'}" decoding="async" draggable="false"
      onerror="const small=this.dataset.small;if(small){delete this.dataset.small;this.src=small}else this.parentNode.classList.add('poke-missing')">
  </span>`
}
