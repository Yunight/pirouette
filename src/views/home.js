import { GAMES, WORLDS } from '../games/index.js'
import { scoped } from '../lib/profiles.js'
import { shortcuts, mission } from '../lib/shortcuts.js'
import { STICKERS } from '../data/stickers.js'
import { POKEMON } from '../data/pokemon.js'
import { store } from '../lib/store.js'
import { say } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import { pick, escapeHtml, typo } from '../lib/utils.js'
import { bindHold, unlockParents } from '../lib/gate.js'
import { bindMascot, mascotSvg } from '../components/mascot.js'
import { starsBadge, worldCard } from '../components/ui.js'
import { icon } from '../components/icon.js'
import { land, pop } from '../lib/motion.js'

const FUN = [
  'Je suis Pirouette, la petite chouette !',
  'Hou hou ! Tu veux jouer avec les lettres, ou avec les nombres ?',
  "À l'atelier, tu peux colorier, faire des puzzles et dessiner !",
  'Dans les méthodes, il y a des réglettes de couleur, une balance et une imprimerie !',
  'Tu sais dire bonjour en chinois ? Va voir le monde du chinois !',
  'Chaque partie terminée te donne un autocollant !',
  "J'adore apprendre avec toi !",
  'Touche un grand bouton pour commencer !',
]

// Les méthodes ont leur propre écran : sur l'accueil, une seule carte les range toutes.
const METHODES = {
  id: 'methodes',
  href: '#/methodes',
  title: 'Les méthodes',
  subtitle: 'Montessori, Kumon…',
  cubes: ['🧮', '✋', '💡'],
  css: 'world-methods',
}
const HOME_WORLDS = [
  WORLDS.lettres,
  WORLDS.nombres,
  METHODES,
  WORLDS.atelier,
  WORLDS.anglais,
  WORLDS.chinois,
  WORLDS.logique,
  WORLDS.monde,
]

/** Un des deux albums : son image, son nom, et une barre qui se remplit (l'enfant ne lit pas « 12 / 40 »). */
const album = (href, picture, title, n, total) => `
  <a href="${href}" class="treasure" aria-label="${title} : ${n} sur ${total}">
    <span class="treasure-pic" aria-hidden="true">${picture}</span>
    <span class="treasure-info">
      <span class="treasure-title">${title}</span>
      <span class="treasure-line">
        <span class="treasure-bar" style="--p:${n ? Math.max(4, Math.round((n / total) * 100)) : 0}%"></span>
        <span class="treasure-count">${n} / ${total}</span>
      </span>
    </span>
  </a>`

let opened = false // l'accueil a-t-il déjà été montré depuis l'ouverture de l'appli ?

export function renderHome(app) {
  const { profile, stars, stickers, pokemon } = store.state
  const name = profile.name.trim()
  const { recent } = shortcuts(store.state.games)
  const contextual = recent && store.state.games[recent.id]?.rounds ?
    `Tu as déjà joué à « ${recent.title} ». On essaie encore ensemble ?` : null
  const favorites=GAMES.filter(g=>store.state.settings.favorites?.includes(g.id))
  const history=GAMES.filter(g=>store.state.games[g.id]?.last).sort((a,b)=>store.state.games[b.id].last-store.state.games[a.id].last).slice(0,3)
  const tasks = mission(store.state.games)
  const shortcut = (game, label, symbol) => `
    <a class="quick-game" href="#/jeu/${game.id}">
      <span aria-hidden="true">${symbol}</span>
      <span><strong>${label}</strong><br>${escapeHtml(game.title)}</span>
    </a>`

  app.innerHTML = `
    <div class="screen home">
      <header class="home-top">
        <div class="home-tools">
          <div class="home-child">
            <span class="avatar-bubble" aria-hidden="true">${profile.avatar}</span>
            ${name ? `<span class="name">${escapeHtml(name)}</span>` : ''}
          </div>
          ${starsBadge(stars)}
          <button type="button" class="parents-btn" data-parents aria-label="Espace parents : rester appuyé 2 secondes">
            ${icon('gear')}
            <span class="radial-progress hold-ring text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style="--value:0; --size:4.1rem; --thickness:5px" role="progressbar" aria-hidden="true"></span>
          </button>
        </div>
        <section class="mascot-row">
          <button type="button" class="mascot-wrap" data-mascot aria-label="Parler avec Pirouette">${mascotSvg()}</button>
          <div class="bubble" data-bubble>À quoi on joue aujourd'hui\u00a0?</div>
        </section>
      </header>

      <nav class="quick-games" aria-label="Accès rapide">
        ${recent ? shortcut(recent, 'Dernier jeu', '▶️') : ''}
        <details class="daily-plan"><summary>🏆 Ma mission · ${tasks.filter((t) => t.done).length}/3</summary>
          <div class="daily-list">
          ${tasks.map(({ game, done }) => shortcut(game, done ? 'Terminé' : 'Jouer', done ? '✅' : game.icon)).join('')}
          </div>
        </details>
        <div class="home-dock">
          <a class="dock-btn" href="#/jeu/ecriture"><span aria-hidden="true">✍️</span> Écrire</a>
          <a class="dock-btn" href="#/maison"><span aria-hidden="true">🏡</span> Ma maison</a>
          <a class="dock-btn" href="#/aventure"><span aria-hidden="true">🗺️</span> Aventure</a>
          <button type="button" class="dock-btn" data-library><span aria-hidden="true">💜</span> Mes jeux</button>
        </div>
      </nav>

      <main class="worlds home-worlds">
        ${HOME_WORLDS.map(worldCard).join('')}
        <nav class="treasures" aria-label="Mes albums">
          ${album('#/album', '📒', 'Mes autocollants', stickers.length, STICKERS.length)}
          ${album('#/album/pokemon', '⚡', 'Mes Pokémon', pokemon.length, POKEMON.length)}
        </nav>
      </main>
      <dialog class="modal" data-shelf><form method="dialog" class="modal-box">
        <button class="btn float-right">Fermer</button><h2 class="card-title">Mes favoris</h2>
        ${favorites.map((g) => shortcut(g, '♥', g.icon)).join('') || '<p>Touche le cœur d’un jeu pour le retrouver ici.</p>'}
        <h2 class="card-title mt-4">Mes derniers jeux</h2>${history.map((g) => shortcut(g, 'Rejouer', g.icon)).join('')}
      </form></dialog>
    </div>`

  app.querySelector('[data-library]').onclick=()=>app.querySelector('[data-shelf]').showModal()
  const mascotEl = app.querySelector('[data-mascot]')
  const mascot = bindMascot(mascotEl)
  const bubble = app.querySelector('[data-bubble]')

  /** Pirouette dit une phrase, et sa bulle la montre (ou une version plus courte). */
  const tell = (line, shown = line) => {
    bubble.textContent = typo(shown)
    pop(bubble, 0.94)
    say(line)
  }

  mascotEl.addEventListener('click', () => {
    sfx.tap()
    mascot.mood('love')
    tell(pick(contextual ? [contextual, ...FUN] : FUN))
  })

  app.querySelectorAll('.world-card, .treasure').forEach((a) => a.addEventListener('click', () => sfx.tap()))

  bindHold(
    app.querySelector('[data-parents]'),
    2000,
    () => {
      sfx.magic()
      unlockParents()
      location.hash = '#/parents'
    },
    () => {
      const line = 'Cet espace est pour les grands. Demande à un adulte de rester appuyé dessus !'
      tell(line, 'Cet espace est pour les grands 😉')
    },
  )

  // Pirouette ne pose la question qu'une fois toutes les 30 minutes : sinon elle la répète
  // à chaque retour au menu. La bulle, elle, reste affichée.
  const now = Date.now()
  if (shouldGreet(now, lastGreet())) {
    rememberGreet(now)
    const question = contextual ?? "À quoi on joue aujourd'hui ? Choisis un monde !"
    say(name ? `Coucou ${name} ! ${question}` : `Coucou ! ${question}`)
  }

  if (!opened) land(app)
  opened = true

  return () => mascot.destroy()
}

const GREET_KEY = scoped('pirouette:greeted')
export const GREET_EVERY = 30 * 60 * 1000

/** Faut-il dire bonjour ? Oui la première fois, puis seulement après 30 minutes. */
export const shouldGreet = (now, last) => !last || now - last >= GREET_EVERY

function lastGreet() {
  try {
    return Number(globalThis.localStorage?.getItem(GREET_KEY)) || 0
  } catch {
    return 0
  }
}

function rememberGreet(now) {
  try {
    globalThis.localStorage?.setItem(GREET_KEY, String(now))
  } catch {
    /* navigation privée : Pirouette redira bonjour, ce n'est pas grave */
  }
}
