import { METHODS, gamesOf } from '../games/index.js'
import { store } from '../lib/store.js'
import { say } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import { backButton, starsBadge } from '../components/ui.js'

// Les méthodes : Singapour, Montessori, Kumon, Cuisenaire, Numicon, Freinet et MHM,
// rangées derrière une seule carte de l'accueil pour qu'il reste simple.

/** Une carte de monde, comme sur l'accueil. */
export const methodCard = (w) => `
  <a href="#/monde/${w.id}" class="world-card ${w.css}" data-world="${w.id}">
    <span class="deco" aria-hidden="true">${w.deco ?? ''}</span>
    <span class="big ${w.bigHtml ? 'big-html' : 'big-emoji'}">${w.big}</span>
    <span class="world-title">${w.title}</span>
    <span class="world-sub">${w.subtitle}</span>
  </a>`

export function renderMethodes(app) {
  app.innerHTML = `
    <div class="screen">
      <header class="topbar">
        ${backButton('#/', 'Accueil')}
        <h1 class="world-heading"><span class="world-pill world-methods">🧭</span> Les méthodes</h1>
        ${starsBadge(store.state.stars)}
      </header>
      <main class="worlds methods-grid">
        ${METHODS.filter((w) => gamesOf(w.id).length).map(methodCard).join('')}
      </main>
    </div>`

  app.querySelectorAll('[data-world]').forEach((a) => a.addEventListener('click', () => sfx.tap()))
  say('Les méthodes ! Chacune a sa façon d’apprendre. Choisis-en une !')
}
