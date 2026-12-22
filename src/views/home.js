import { GAMES } from '../games/index.js'
import {scoped} from '../lib/profiles.js'
import { shortcuts, mission } from '../lib/shortcuts.js'
import { STICKERS } from '../data/stickers.js'
import { POKEMON } from '../data/pokemon.js'
import { store } from '../lib/store.js'
import { say } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import { pick, escapeHtml } from '../lib/utils.js'
import { bindHold, unlockParents } from '../lib/gate.js'
import { bindMascot, mascotSvg } from '../components/mascot.js'
import { starsBadge } from '../components/ui.js'
import { icon } from '../components/icon.js'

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
      <header class="topbar">
        <div class="flex items-center gap-3">
          <div class="avatar-bubble" aria-hidden="true">${profile.avatar}</div>
          <div>
            <p class="hello">Coucou</p>
            <p class="name">${name ? escapeHtml(name) : 'toi !'}</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          ${starsBadge(stars)}
          <button type="button" class="parents-btn" data-parents aria-label="Espace parents : rester appuyé 2 secondes">
            ${icon('gear')}
            <span class="radial-progress hold-ring text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style="--value:0; --size:4.1rem; --thickness:5px" role="progressbar" aria-hidden="true"></span>
          </button>
        </div>
      </header>

      <section class="chat chat-start mascot-row">
        <div class="chat-image">
          <button type="button" class="mascot-wrap" data-mascot aria-label="Parler avec Pirouette">${mascotSvg()}</button>
        </div>
        <div class="chat-bubble bubble bg-white" data-bubble>À quoi on joue aujourd'hui ?</div>
      </section>

      <nav class="quick-games" aria-label="Accès rapide">
        ${recent ? shortcut(recent, 'Dernier jeu', '▶️') : ''}
        <details class="daily-plan"><summary>🏆 Ma mission · ${tasks.filter(t=>t.done).length}/3</summary>
          ${tasks.map(({game,done})=>shortcut(game,done ? 'Terminé' : 'Jouer',done ? '✅' : game.icon)).join('')}
        </details>
      </nav>

      <nav class="gs-row home-tools">
        <a class="btn bg-white rounded-full" href="#/jeu/ecriture">✍️ Écrire</a>
        <a class="btn bg-white rounded-full" href="#/maison">🏡 Ma maison</a>
        <a class="btn bg-white rounded-full" href="#/aventure">🗺️ Aventure</a>
        <button class="btn bg-white rounded-full" data-library>♥ Mes jeux</button>
      </nav>
      <dialog class="modal" data-shelf><form method="dialog" class="modal-box">
        <button class="btn float-right">Fermer</button><h2 class="card-title">Mes favoris</h2>
        ${favorites.map(g=>shortcut(g,'♥',g.icon)).join('') || '<p>Touche le cœur d’un jeu pour le retrouver ici.</p>'}
        <h2 class="card-title mt-4">Mes derniers jeux</h2>${history.map(g=>shortcut(g,'Rejouer',g.icon)).join('')}
      </form></dialog>
      <main class="worlds home-worlds">
        <a href="#/monde/lettres" class="world-card world-letters" data-world="lettres">
          <span class="deco" aria-hidden="true">✏️</span>
          <span class="big">ABC</span>
          <span class="world-title">Les lettres</span>
          <span class="world-sub">et les sons</span>
        </a>
        <a href="#/monde/nombres" class="world-card world-numbers" data-world="nombres">
          <span class="deco" aria-hidden="true">🎲</span>
          <span class="big">123</span>
          <span class="world-title">Les nombres</span>
          <span class="world-sub">et les formes</span>
        </a>
        <a href="#/methodes" class="world-card world-methods" data-world="methodes">
          <span class="deco" aria-hidden="true">🧮</span>
          <span class="big big-emoji">🧭</span>
          <span class="world-title">Les méthodes</span>
          <span class="world-sub">Singapour, Montessori, Kumon…</span>
        </a>
        <a href="#/monde/atelier" class="world-card world-atelier" data-world="atelier">
          <span class="deco" aria-hidden="true">🧩</span>
          <span class="big big-emoji">🎨</span>
          <span class="world-title">L'atelier</span>
          <span class="world-sub">coloriage, puzzle…</span>
        </a>
        <a href="#/monde/anglais" class="world-card tile-sky" data-world="anglais">
          <span class="deco" aria-hidden="true">💬</span>
          <span class="big big-emoji">💂</span>
          <span class="world-title">L’anglais</span>
          <span class="world-sub">mes premiers mots</span>
        </a>
        <a href="#/monde/chinois" class="world-card world-chinese" data-world="chinois">
          <span class="deco" aria-hidden="true">🏮</span>
          <span class="big big-zh" lang="zh-CN">你好</span>
          <span class="world-title">Le chinois</span>
          <span class="world-sub">mots, couleurs et nombres</span>
        </a>
        <a href="#/monde/logique" class="world-card tile-violet" data-world="logique">
          <span class="deco" aria-hidden="true">🤖</span>
          <span class="big big-emoji">🧠</span>
          <span class="world-title">La logique</span>
          <span class="world-sub">et la mémoire</span>
        </a>
        <a href="#/monde/monde" class="world-card tile-mint" data-world="monde">
          <span class="deco" aria-hidden="true">🌱</span>
          <span class="big big-emoji">🌍</span>
          <span class="world-title">Le monde</span>
          <span class="world-sub">nature et vie quotidienne</span>
        </a>
      </main>

      <nav class="flex flex-wrap justify-center gap-3 pb-2">

        <a href="#/album" class="extra-card shadow-pop">
          <span class="text-3xl" aria-hidden="true">📒</span>
          <span>Mes autocollants</span>
          <span class="badge badge-lg badge-primary font-bold">${stickers.length} / ${STICKERS.length}</span>
        </a>
        <a href="#/album/pokemon" class="extra-card shadow-pop">
          <span class="text-3xl" aria-hidden="true">⚡</span>
          <span>Mes Pokémon</span>
          <span class="badge badge-lg badge-primary font-bold">${pokemon.length} / ${POKEMON.length}</span>
        </a>
      </nav>
    </div>`

  app.querySelector('[data-library]').onclick=()=>app.querySelector('[data-shelf]').showModal()
  const mascotEl = app.querySelector('[data-mascot]')
  const mascot = bindMascot(mascotEl)
  const bubble = app.querySelector('[data-bubble]')

  mascotEl.addEventListener('click', () => {
    sfx.tap()
    mascot.mood('love')
    const line = pick(contextual?[contextual,...FUN]:FUN)
    bubble.textContent = line
    say(line)
  })

  app.querySelectorAll('[data-world]').forEach((a) => a.addEventListener('click', () => sfx.tap()))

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
      bubble.textContent = 'Cet espace est pour les grands 😉'
      say(line)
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
