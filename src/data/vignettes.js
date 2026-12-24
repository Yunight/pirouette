// L'image de chaque jeu (src/vignettes/<id du jeu>.webp) : l'enfant ne lit pas, il choisit son jeu à l'image,
// donc deux jeux n'ont jamais la même. Sans Vite (scripts/voix, lancé par Node seul), il n'y a pas d'image.
const files = import.meta.env ? import.meta.glob('../vignettes/*.webp', { eager: true, query: '?url', import: 'default' }) : {}

/** Un dessin de src/vignettes, ou ce qui le remplace s'il n'existe pas. Il double un texte : le lecteur d'écran l'ignore. */
export const vignette = (name, instead = '') => {
  const url = files[`../vignettes/${name}.webp`]
  return url ? `<img class="vignette" src="${url}" alt="" draggable="false" decoding="async">` : instead
}

export const gameIcon = (game) => vignette(game.id, game.icon)
