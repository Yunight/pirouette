import { GAMES, WORLDS } from '../games/index.js'
import { scoped } from '../lib/profiles.js'
import { mission, shortcuts } from '../lib/shortcuts.js'
import { gameIcon } from '../data/vignettes.js'
import { STICKERS } from '../data/stickers.js'
import { POKEMON } from '../data/pokemon.js'
import { store } from '../lib/store.js'
import { say } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import { pick, escapeHtml, typo } from '../lib/utils.js'
import { bindMascot, mascotSvg } from '../components/mascot.js'
import { starsBadge, worldCard } from '../components/ui.js'
import { icon } from '../components/icon.js'
import { bindFavorites, favoriteButton } from '../components/favorite.js'
import { land, pop } from '../lib/motion.js'

const FUN = [
  'Je suis Pirouette, la petite chouette !',
  'Hou hou ! Tu veux jouer avec les lettres, ou avec les nombres ?',
  "À l'atelier, tu peux colorier, faire des puzzles et dessiner !",
  'Tu sais dire bonjour en chinois ? Va voir le monde du chinois !',
  'Chaque partie terminée te donne un autocollant !',
  "J'adore apprendre avec toi !",
  'Touche un grand bouton pour commencer !',
]

// Une carte pour les jeux des méthodes : elle ouvre le premier de leurs quatre onglets.
const METHODES = {
  id: 'methodes',
  href: '#/monde/je-compte',
  title: 'Je manipule',
  subtitle: 'compter, comparer…',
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

// Les émojis de l'accueil, dont les dessins sont chargés les premiers (src/main.js).
export const HOME_EMOJI = [...HOME_WORLDS.flatMap((w) => w.cubes), '⭐', '🏆', '🎉', '✅', '📒', '🏡', '🗺️', '💜']

/** Un des trois jeux de la mission : une pastille. Celui à faire maintenant est entouré. */
const missionGame = ({ game, done }, next) => `
  <a href="#/jeu/${game.id}" class="mission-game ${game.tile} ${done ? 'is-done' : ''} ${next ? 'is-next' : ''}" aria-label="${game.title}${done ? ', terminé' : ''}">
    ${gameIcon(game)}
    ${done ? '<span class="mission-check" aria-hidden="true">✅</span>' : ''}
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
  const next = tasks.findIndex((t) => !t.done)
  const collected = stickers.length + pokemon.length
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
          <button type="button" class="parents-btn" data-parents aria-label="Espace parents">
            ${icon('gear')}
          </button>
        </div>
        <section class="mascot-row">
          <button type="button" class="mascot-wrap" data-mascot aria-label="Parler avec Pirouette">${mascotSvg()}</button>
          <div class="bubble" data-bubble>À quoi on joue aujourd'hui\u00a0?</div>
        </section>
      </header>

      <main class="worlds home-worlds">${HOME_WORLDS.map(worldCard).join('')}</main>

      <nav class="home-dock" aria-label="Mes affaires">
        <div class="mission" role="group" aria-label="Ma mission : ${tasks.filter((t) => t.done).length} sur 3">
          <span class="mission-head"><span aria-hidden="true">${next < 0 ? '🎉' : '🏆'}</span> Ma mission</span>
          ${tasks.map((t, i) => missionGame(t, i === next)).join('')}
        </div>
        <a class="dock-btn" href="#/album" aria-label="Mon album : ${collected} sur ${STICKERS.length + POKEMON.length}"><span aria-hidden="true">📒</span> Mon album</a>
        <a class="dock-btn" href="#/maison"><span aria-hidden="true">🏡</span> Ma maison</a>
        <a class="dock-btn" href="#/aventure"><span aria-hidden="true">🗺️</span> Aventure</a>
        <button type="button" class="dock-btn" data-library><span aria-hidden="true">💜</span> Mes jeux</button>
      </nav>
      <dialog class="modal" data-shelf><form method="dialog" class="modal-box">
        <button class="btn float-right">Fermer</button><h2 class="card-title">Mes favoris</h2>
        ${favorites.map((g) => `<div class="liked-game">${shortcut(g, 'Jouer', gameIcon(g))}${favoriteButton(g)}</div>`).join('') || '<p>Touche le cœur à la fin d’un jeu pour le retrouver ici.</p>'}
        <h2 class="card-title mt-4">Mes derniers jeux</h2>${history.map((g) => shortcut(g, 'Rejouer', gameIcon(g))).join('') || '<p>Tes jeux arriveront ici.</p>'}
      </form></dialog>
    </div>`

  bindFavorites(app)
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

  app.querySelectorAll('.world-card, .mission-game, .dock-btn').forEach((a) => a.addEventListener('click', () => sfx.tap()))

  app.querySelector('[data-parents]').addEventListener('click', () => {
    sfx.tap()
    location.hash = '#/parents'
  })

  // Pirouette ne pose la question qu'une fois toutes les 30 minutes : sinon elle la répète
  // à chaque retour au menu. La bulle, elle, reste affichée.
  const now = Date.now()
  if (shouldGreet(now, lastGreet())) {
    rememberGreet(now)
    const question = "À quoi on joue aujourd'hui ?"
    // La voix enregistrée ne connaît pas les prénoms.
    say(name && !store.state.settings.recordedVoice ? `Coucou ${name} ! ${question}` : `Coucou ! ${question}`)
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
