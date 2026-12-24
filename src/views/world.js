import { THEMES, WORLDS, menuGames } from '../games/index.js'
import { store } from '../lib/store.js'
import { say } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import { gameIcon } from '../data/vignettes.js'
import { backButton, levelBar, starsBadge } from '../components/ui.js'
import { icon } from '../components/icon.js'
import { picks } from '../lib/shortcuts.js'
import { enter } from '../lib/motion.js'
import { sayZh } from '../lib/zh.js'
import { approxNote } from './studio/zh-decouverte.js'

/** Au-delà de ce nombre de jeux, Pirouette en propose trois ; les autres sont derrière « Tous les jeux ». */
const FEW = 9
// Les mondes dont l'enfant a ouvert toute la liste : il la retrouve en sortant d'un jeu, pas en revenant de l'accueil.
const opened = new Set()
export const closeLists = () => opened.clear()

const tile = (g) => `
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
  </a></div>`

const size = (n) => (n <= 4 ? 's' : n <= 6 ? 'm' : n <= 12 ? 'l' : n <= 15 ? 'xl' : 'xxl')

export function renderWorld(app, worldId) {
  const world = THEMES[worldId] ?? WORLDS[worldId]
  if (!world) {
    location.hash = '#/'
    return
  }
  const all = menuGames(worldId)

  function paint() {
    const some = all.length > FEW && !opened.has(worldId)
    const games = some ? picks(all, store.state.games) : all
    app.innerHTML = `
      <div class="screen">
        <header class="topbar">
          ${world.theme || world.method ? backButton('#/methodes', 'Je manipule') : backButton('#/', 'Accueil')}
          <h1 class="world-heading"><span class="world-pill ${world.css}">${world.big}</span> ${world.title}</h1>
          ${starsBadge(store.state.stars)}
        </header>
        ${worldId === 'chinois' ? approxNote() : ''}
        <main class="games-grid ${games.length > 21 ? 'is-full' : ''} ${some ? 'is-picks' : ''}" data-size="${size(games.length)}" style="--n:${games.length}">
          ${games.map(tile).join('')}
        </main>
        ${some ? `<button type="button" class="all-games" data-all>
          <span class="all-games-pics" aria-hidden="true">${all.filter((g) => !games.includes(g)).slice(0, 4).map(gameIcon).join('')}</span>
          <span>${icon('games')} Tous les jeux</span>
        </button>` : ''}
      </div>`
    app.querySelectorAll('.game-tile').forEach((a) => a.addEventListener('click', () => sfx.tap()))
    app.querySelector('[data-all]')?.addEventListener('click', () => {
      opened.add(worldId)
      paint()
      enter(app)
      app.querySelector('.game-tile').focus({ preventScroll: true })
    })
  }

  paint()
  say(world.speech).then((ended) => ended && world.speechZh && sayZh(world.speechZh, { interrupt: false }))
}
