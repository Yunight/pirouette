// Les mains de Pirouette (src/mains) : 0.webp à 5.webp, le nombre de doigts levés ; ami-0.webp… pour un deuxième enfant.
// Découpées, et leurs doigts comptés, par scripts/dessins/mains.py.
// Sans Vite (scripts/voix, lancé par Node seul), il n'y a pas d'image à montrer.
const files = import.meta.env ? import.meta.glob('../mains/*.webp', { eager: true, query: '?url', import: 'default' }) : {}

export const handUrl = (name) => files[`../mains/${name}.webp`]

/** Les adresses de toutes les mains. */
export const handUrls = Object.values(files)
