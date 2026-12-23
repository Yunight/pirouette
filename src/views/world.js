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
      <main class="games-grid" data-size="${games.length <= 4 ? 's' : games.length <= 6 ? 'm' : games.length <= 12 ? 'l' : 'xl'}" style="--n:${games.length}">
        ${games
          .map(
            (g) => `
          <a href="#/jeu/${g.id}" class="game-tile ${g.tile}" data-title="${g.title}">
            <span class="tile-pic" aria-hidden="true"><span class="cube ${g.iconIsText ? 'cube-text' : ''}">${g.icon}</span></span>
            <span class="tile-label">
              <span class="tile-title">${g.title}</span>
              ${
                g.explore
                  ? '<span class="tile-badge">Découvrir</span>'
                  : g.studio && !g.levels
                    ? '<span class="tile-badge">Créer</span>'
                    : levelStars(store.game(g.id).level, g.levels)
              }
            </span>
          </a>`,
          )
          .join('')}
      </main>
    </div>`

  app.querySelectorAll('.game-tile').forEach((a) => a.addEventListener('click', () => sfx.tap()))
  say(world.speech).then((ended) => ended && world.speechZh && sayZh(world.speechZh, { interrupt: false }))
}
