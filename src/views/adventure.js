import { mascotSvg } from '../components/mascot.js'
import { bounce, travel } from '../lib/animation.js'
import { GAMES_BY_ID } from '../games/index.js'
import { store } from '../lib/store.js'
import { backButton, starsBadge } from '../components/ui.js'
import { say } from '../lib/speech.js'
import { gameIcon } from '../data/vignettes.js'
import { icon } from '../components/icon.js'

// Le milieu de chaque île sur l'image src/scenes/carte.webp, en % : [gauche, haut].
const SPOTS = [
  [10, 64],
  [29, 33],
  [49, 66],
  [69, 32],
  [89, 66],
]
const islands = [
  ['🏡', 'Le village', 'Pirouette prépare un goûter pour ses amis.', '🍎', ['compter', 'restaurant', 'marchande']],
  [
    '🌳',
    'La forêt des sons',
    'Les oiseaux cherchent des mots pour leur chanson.',
    '🐦',
    ['rimes', 'detective', 'train-sons'],
  ],
  ['🏝️', 'L’île aux nombres', 'Construis un pont pour rejoindre la plage.', '🐢', ['panier', 'comparer', 'additions']],
  ['🌋', 'Le volcan', 'Retrouve le chemin du jardin secret.', '🌻', ['position', 'robot', 'miroir']],
  ['🏰', 'Le château', 'Raconte aux amis de Pirouette ce que tu as découvert.', '👑', ['cycle', 'phrase', 'musique']],
]
export function renderAdventure(app) {
  const { games, stars } = store.state

  const won = (id) => games[id]?.rounds > 0
  const done = islands.map((t) => t[4].every(won))
  // On arrive sur la première île qui n'est pas finie.
  const here = Math.max(0, done.indexOf(false))
  app.innerHTML = `<main class="screen adventure">
    <header class="topbar">${backButton('#/', 'Accueil')}<h1 class="world-heading">🗺️ Mon aventure</h1>${starsBadge(stars)}</header>
    <div class="adventure-bar">
      <div class="garden" role="img" aria-label="Mon jardin : ${done.filter(Boolean).length} sur 5">
        ${islands.map((t, i) => `<span class="${done[i] ? 'is-won' : ''}">${t[3]}</span>`).join('')}
      </div>
      <a class="btn btn-secondary btn-lg rounded-full shadow-pop" href="#/histoires">📖 Mes histoires</a>
      <button class="btn btn-lg rounded-full bg-white shadow-pop" data-break>🌿 Sans écran</button>
    </div>
    <div hidden class="card bg-white p-4 text-center" data-outside><p></p><button class="btn" data-next>Une autre idée</button></div>
    <div class="island-map">
    ${islands.map(([emoji, title, , , ids], i) => `<button data-stop="${i}" style="top:${SPOTS[i][1]}%;left:${SPOTS[i][0]}%" aria-label="${title}" aria-pressed="${i === here}">${emoji}${ids.every(won) ? '<i>✅</i>' : ''}</button>`).join('')}
    <span data-owl style="top:${SPOTS[here][1]}%;left:${SPOTS[here][0]}%">${mascotSvg()}</span></div>
    <div class="trail">${islands
      .map(
        ([, name, line, prize, ids], i) => `
      <section class="island-card" ${i === here ? '' : 'hidden'}>
        <div class="island-about">
          <button class="btn btn-circle btn-secondary btn-lg text-xl" aria-label="Écouter" data-story="${i}">${icon('sound')}</button>
          <div><h2>${name}</h2><p>${line}</p></div>
          <span class="island-prize ${done[i] ? 'is-won' : ''}" role="img" aria-label="À gagner">${prize}</span>
        </div>
        <div class="island-games">
        ${ids.map((id) => `<a href="#/jeu/${id}" class="island-game ${won(id) ? 'is-won' : ''}">${gameIcon(GAMES_BY_ID[id])}<span>${GAMES_BY_ID[id].title}</span>${won(id) ? '<i>✅</i>' : ''}</a>`).join('')}
        </div>
      </section>`,
      )
      .join('')}</div></main>`
  app.querySelectorAll('.garden .is-won').forEach((piece, i) => bounce(piece, 0.14 * i))
  app.querySelectorAll('[data-story]').forEach((b) => (b.onclick = () => say(islands[b.dataset.story][2])))
  const owl = app.querySelector('[data-owl]')
  const stops = app.querySelectorAll('[data-stop]')
  let last = here
  stops.forEach(
    (b, i) =>
      (b.onclick = () => {
        owl.style.left = b.style.left
        owl.style.top = b.style.top
        travel(stops[last], owl, 0.55)
        last = i
        app.querySelectorAll('.trail section').forEach((el, j) => (el.hidden = j !== i))
        stops.forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
        say(islands[i][1] + '. ' + islands[i][2])
      }),
  )
  const breaks = [
    'Avec un adulte, trouve trois objets ronds et range-les du plus petit au plus grand.',
    'Trace la première lettre de ton prénom dans les airs, puis sur une feuille.',
    'Tape dans tes mains pour chaque syllabe du prénom de ton choix.',
    'Demande à un adulte de cacher un jouet. Cherche-le en suivant ses indications.',
    'Avec des chaussettes, forme des paires et compte-les.',
    'Invente un rythme avec tes mains. Un adulte peut-il le reproduire ?',
  ]
  let index = 0
  const panel = app.querySelector('[data-outside]')
  function next() {
    panel.querySelector('p').textContent = breaks[index]
    say(breaks[index])
    index = (index + 1) % breaks.length
  }
  app.querySelector('[data-break]').onclick = () => {
    panel.hidden = !panel.hidden
    if (!panel.hidden) next()
  }
  app.querySelector('[data-next]').onclick = next
  say(
    'Bienvenue dans ton aventure ! Termine trois jeux dans un lieu pour décorer ton jardin. Choisis où tu veux aller.',
  )
}
