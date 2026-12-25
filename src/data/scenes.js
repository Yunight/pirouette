// Les grandes images de Pirouette (src/scenes) : les chapitres de « Mes histoires » (lune-1, lili-1…) et les
// vignettes de « Écoute l'histoire » (le nom de l'histoire).
// Sans Vite (scripts/voix, lancé par Node seul), il n'y a pas d'image à montrer.
const files = import.meta.env ? import.meta.glob('../scenes/*.webp', { eager: true, query: '?url', import: 'default' }) : {}

export const sceneUrl = (name) => files[`../scenes/${name}.webp`]

/** Les adresses de toutes les scènes. */
export const sceneUrls = Object.values(files)

/** L'image d'une scène. Elle illustre un texte lu à voix haute : le lecteur d'écran l'ignore. */
export const sceneImage = (name) => `<img class="scene" src="${sceneUrl(name)}" alt="" draggable="false">`
