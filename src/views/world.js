import { WORLDS, gamesOf } from '../games/index.js'
import { store } from '../lib/store.js'
import { say } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import { gameIcon } from '../data/vignettes.js'
import { backButton, levelBar, starsBadge } from '../components/ui.js'
import { sayZh } from '../lib/zh.js'
import { approxNote } from './studio/zh-decouverte.js'

export function renderWorld(app, worldId) {
  const world = WORLDS[worldId]
  if (!world) {
    location.hash = '#/'
    return
  }
  const games = gamesOf(worldId)
  const favorites = new Set(store.state.settings.favorites ?? [])

  app.innerHTML = `
    <div class="screen">
      <header class="topbar">
        ${world.method ? backButton('#/methodes', 'Les méthodes') : backButton('#/', 'Accueil')}
        <h1 class="world-heading"><span class="world-pill ${world.css}">${world.big}</span> ${world.title}</h1>
        ${starsBadge(store.state.stars)}
      </header>
      ${worldId === 'chinois' ? approxNote() : ''}
      <main class="games-grid ${games.length > 21 ? 'is-full' : ''}" data-size="${games.length <= 4 ? 's' : games.length <= 6 ? 'm' : games.length <= 12 ? 'l' : games.length <= 15 ? 'xl' : 'xxl'}" style="--n:${games.length}">
        ${games
          .map(
            (g) => `
          <div class="game-entry"><a href="#/jeu/${g.id}" class="game-tile ${g.tile}" data-title="${g.title}">
            <span class="tile-pic" aria-hidden="true">${gameIcon(g)}</span>
            <span class="tile-label">
              <span class="tile-title">${g.title}</span>
              ${
                g.explore
                  ? '<span class="tile-badge">Découvrir</span>'
                  : g.studio && !g.levels
                    ? '<span class="tile-badge">Créer</span>'
                    : levelBar(store.game(g.id).level, g.levels)
              }
            </span>
          </a><button type="button" class="favorite-btn" data-favorite="${g.id}" aria-label="Favori · ${g.title}" aria-pressed="${favorites.has(g.id)}">♥</button></div>`,
          )
          .join('')}
      </main>
    </div>`

  app.querySelectorAll('.game-tile').forEach((a) => a.addEventListener('click', () => sfx.tap()))
  app.querySelectorAll('[data-favorite]').forEach(
    (b) =>
      (b.onclick = () => {
        const id = b.dataset.favorite
        if (favorites.has(id)) favorites.delete(id)
        else favorites.add(id)
        b.setAttribute('aria-pressed', String(favorites.has(id)))
        store.updateSettings({ favorites: [...favorites] })
        sfx.pop()
      }),
  )
  say(world.speech).then((ended) => ended && world.speechZh && sayZh(world.speechZh, { interrupt: false }))
}
