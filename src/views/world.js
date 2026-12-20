import { WORLDS, gamesOf } from '../games/index.js'
import { store } from '../lib/store.js'
import { say } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import { backButton, levelStars, starsBadge } from '../components/ui.js'
import { sayZh } from '../lib/zh.js'
import { approxNote } from './studio/zh-decouverte.js'

export function renderWorld(app, worldId) {
  const world = WORLDS[worldId]
  if (!world) {
    location.hash = '#/'
    return
  }
  const games = gamesOf(worldId)

  app.innerHTML = `
    <div class="screen">
      <header class="topbar">
        ${world.method ? backButton('#/methodes', 'Les méthodes') : backButton('#/', 'Accueil')}
        <h1 class="world-heading"><span class="world-pill ${world.css}">${world.big}</span> ${world.title}</h1>
        ${starsBadge(store.state.stars)}
      </header>
      ${worldId === 'chinois' ? approxNote() : ''}
      <main class="games-grid">
        ${games
          .map(
            (g, i) => `
          <a href="#/jeu/${g.id}" class="game-tile ${g.tile}" style="--i:${i}" data-title="${g.title}">
            <span class="icon ${g.iconIsText ? 'icon-text' : ''}" aria-hidden="true">${g.icon}</span>
            <span class="tile-title">${g.title}</span>
            ${
              g.explore
                ? '<span class="tile-badge">Découvrir</span>'
                : g.studio && !g.levels
                  ? '<span class="tile-badge">Créer</span>'
                  : `<span class="tile-badge">${levelStars(store.game(g.id).level, g.levels)}</span>`
            }
          </a>`,
          )
          .join('')}
      </main>
    </div>`

  app.querySelectorAll('.game-tile').forEach((a) => a.addEventListener('click', () => sfx.tap()))
  say(world.speech).then((ended) => ended && world.speechZh && sayZh(world.speechZh, { interrupt: false }))
}
