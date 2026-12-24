import { THEMES } from '../games/index.js'
import { store } from '../lib/store.js'
import { say } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import { backButton, starsBadge, worldCard } from '../components/ui.js'

// « Je manipule » : les jeux des méthodes (Montessori, Singapour, Kumon…), rangés par ce qu'on y fait.
// Le nom des méthodes reste dans l'espace parents.

export function renderMethodes(app) {
  app.innerHTML = `
    <div class="screen">
      <header class="topbar">
        ${backButton('#/', 'Accueil')}
        <h1 class="world-heading"><span class="world-pill world-methods">🧮</span> Je manipule</h1>
        ${starsBadge(store.state.stars)}
      </header>
      <main class="worlds themes-grid">
        ${Object.values(THEMES).map(worldCard).join('')}
      </main>
    </div>`

  app.querySelectorAll('[data-world]').forEach((a) => a.addEventListener('click', () => sfx.tap()))
  say('Choisis un jeu.')
}
