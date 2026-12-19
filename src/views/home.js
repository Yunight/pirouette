import { STICKERS } from '../data/stickers.js'
import { store } from '../lib/store.js'
import { say } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import { pick, escapeHtml } from '../lib/utils.js'
import { bindHold, unlockParents } from '../lib/gate.js'
import { bindMascot, mascotSvg } from '../components/mascot.js'
import { starsBadge } from '../components/ui.js'

const FUN = [
  'Je suis Pirouette, la petite chouette !',
  'Hou hou ! Tu veux jouer avec les lettres, ou avec les nombres ?',
  "À l'atelier, tu peux colorier, faire des puzzles et dessiner !",
  'Tu sais dire bonjour en chinois ? Va voir le monde du chinois !',
  'Chaque partie terminée te donne un autocollant !',
  "J'adore apprendre avec toi !",
  'Touche un grand bouton pour commencer !',
]

export function renderHome(app) {
  const { profile, stars, stickers } = store.state
  const name = profile.name.trim()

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
            <span aria-hidden="true">⚙️</span>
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

      <main class="worlds">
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
        <a href="#/monde/atelier" class="world-card world-atelier" data-world="atelier">
          <span class="deco" aria-hidden="true">🧩</span>
          <span class="big big-emoji">🎨</span>
          <span class="world-title">L'atelier</span>
          <span class="world-sub">coloriage, puzzle…</span>
        </a>
        <a href="#/monde/chinois" class="world-card world-chinese" data-world="chinois">
          <span class="deco" aria-hidden="true">🏮</span>
          <span class="big big-zh" lang="zh-CN">你好</span>
          <span class="world-title">Le chinois</span>
          <span class="world-sub">couleurs et nombres</span>
        </a>
      </main>

      <nav class="flex justify-center pb-2">
        <a href="#/album" class="extra-card shadow-pop">
          <span class="text-3xl" aria-hidden="true">📒</span>
          <span>Mes autocollants</span>
          <span class="badge badge-lg badge-primary font-bold">${stickers.length} / ${STICKERS.length}</span>
        </a>
      </nav>
    </div>`

  const mascotEl = app.querySelector('[data-mascot]')
  const mascot = bindMascot(mascotEl)
  const bubble = app.querySelector('[data-bubble]')

  mascotEl.addEventListener('click', () => {
    sfx.tap()
    mascot.mood('happy')
    const line = pick(FUN)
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

  const question = "À quoi on joue aujourd'hui ? Les lettres, les nombres, l'atelier, ou le chinois ?"
  say(name ? `Coucou ${name} ! ${question}` : `Coucou ! ${question}`)

  return () => mascot.destroy()
}
