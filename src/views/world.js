import { THEMES, WORLDS, menuGames } from '../games/index.js'
import { store } from '../lib/store.js'
import { advised } from '../lib/shortcuts.js'
import { say } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import { gameIcon } from '../data/vignettes.js'
import { advisedMark, backButton, levelBadge, starsBadge } from '../components/ui.js'
import { swap } from '../lib/router.js'
import { sayZh } from '../lib/zh.js'
import { approxNote } from './studio/zh-decouverte.js'

const tile = (g, isAdvised) => `
  <div class="game-entry"><a href="#/jeu/${g.id}" class="game-tile ${g.tile} ${isAdvised ? 'is-advised' : ''}" data-title="${g.title}">
    <span class="tile-pic" aria-hidden="true">${gameIcon(g)}</span>
    ${isAdvised ? advisedMark() : ''}
    ${g.levels ? levelBadge(store.game(g.id).level, g.levels) : ''}
    <span class="tile-label"><span class="tile-title" style="--len:${Math.max(...g.title.split(' ').map((w) => w.length))}">${g.title}</span></span>
  </a></div>`

const size = (n) => (n <= 4 ? 's' : n <= 6 ? 'm' : n <= 12 ? 'l' : n <= 15 ? 'xl' : 'xxl')

/** Un monde ouvre directement tous ses jeux. « Je manipule » a quatre onglets, et le premier est déjà ouvert. */
export function renderWorld(app, worldId) {
  const world = THEMES[worldId] ?? WORLDS[worldId]
  if (!world) {
    location.hash = '#/'
    return
  }
  const games = menuGames(worldId)
  const picks = advised(worldId, store.state.games)
  const tab = (t) => `<a href="#/monde/${t.id}" class="theme-tab ${t.css} ${t === world ? 'is-on' : ''}" data-tab ${t === world ? 'aria-current="page"' : ''}>
    <span aria-hidden="true">${t.big}</span> ${t.title}</a>`

  app.innerHTML = `
    <div class="screen">
      <header class="topbar">
        ${backButton('#/', 'Accueil')}
        <h1 class="world-heading"><span class="world-pill ${world.css}">${world.big}</span> ${world.title}</h1>
        ${starsBadge(store.state.stars)}
      </header>
      ${world.theme ? `<nav class="theme-tabs" aria-label="Je manipule">${Object.values(THEMES).map(tab).join('')}</nav>` : ''}
      ${worldId === 'chinois' ? approxNote() : ''}
      <main class="games-grid ${games.length > 21 ? 'is-full' : ''}" data-size="${size(games.length)}" style="--n:${games.length}">
        ${games.map((g) => tile(g, picks.includes(g.id))).join('')}
      </main>
    </div>`

  app.querySelectorAll('.game-tile').forEach((a) => a.addEventListener('click', () => sfx.tap()))
  // Changer d'onglet reste sur le même écran : « Retour » ramène toujours à l'accueil.
  app.querySelectorAll('[data-tab]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault()
      e.stopPropagation()
      const hash = a.getAttribute('href')
      if (hash === location.hash) return
      sfx.tap()
      swap(hash)
    }),
  )
  say(world.speech).then((ended) => ended && world.speechZh && sayZh(world.speechZh, { interrupt: false }))
}
