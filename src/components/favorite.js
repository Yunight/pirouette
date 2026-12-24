// « J'aime ce jeu » : le cœur de la fin d'une partie, et celui de « Mes jeux » pour l'enlever.
import { store } from '../lib/store.js'
import { sfx } from '../lib/sound.js'

const favorites = () => store.state.settings.favorites ?? []

export const favoriteButton = (game) =>
  `<button type="button" class="btn btn-xl btn-circle favorite-btn" data-favorite="${game.id}" aria-label="J'aime ce jeu : ${game.title}" aria-pressed="${favorites().includes(game.id)}">♥</button>`

export function bindFavorites(root) {
  root.querySelectorAll('[data-favorite]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.favorite
      const liked = !favorites().includes(id)
      store.updateSettings({ favorites: liked ? [...favorites(), id] : favorites().filter((x) => x !== id) })
      b.setAttribute('aria-pressed', String(liked))
      sfx.pop()
    }),
  )
}
