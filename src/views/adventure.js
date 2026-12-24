import { bounce, travel } from '../lib/animation.js'
import { GAMES_BY_ID } from '../games/index.js'
import { store } from '../lib/store.js'
import { backButton, starsBadge } from '../components/ui.js'
import { say } from '../lib/speech.js'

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
  const garden = islands.filter((t) => t[4].every(won)).map((t) => t[3])
  app.innerHTML = `<main class="screen">
    <header class="topbar">${backButton('#/', 'Accueil')}<h1 class="text-xl font-bold">Mon aventure</h1>${starsBadge(stars)}</header>
    <div class="text-center text-xl font-bold">Mon jardin · ${garden.length}/5</div>
    <div class="gs-row"><a class="btn btn-secondary rounded-full" href="#/histoires">📖 Mes histoires</a>
    <button class="btn rounded-full" data-break>🌿 Sans écran</button></div>
    <div hidden class="card bg-white p-4 text-center" data-outside><p></p><button class="btn" data-next>Une autre idée</button></div>
    <div class="island-map">
    ${islands.map(([emoji, title, , , ids], i) => `<button data-stop="${i}" style="top:${SPOTS[i][1]}%;left:${SPOTS[i][0]}%" aria-label="${title}">${emoji}${ids.every(won) ? '✓' : ''}</button>`).join('')}
    <span data-owl>🦉</span></div>
    <div class="gs-picture">🏡 ${garden.map((x) => `<span class="inline-block">${x}</span>`).join(' ')} 🌳</div>
    <div class="trail">${islands
      .map(
        ([icon, name, line, prize, ids], i) => `
      <section class="card bg-white shadow-pop p-4 gap-3">
        <h2 class="text-xl font-bold">${icon} ${name} <button class="btn btn-circle btn-secondary" aria-label="Écouter" data-story="${i}">🔊</button></h2>
        <p>${line}</p>
        ${ids.map((id) => `<a href="#/jeu/${id}" class="btn h-auto min-h-14 rounded-2xl ${won(id) ? 'bg-green-100' : 'bg-orange-100'}">${GAMES_BY_ID[id].icon} ${GAMES_BY_ID[id].title} ${won(id) ? '✅' : ''}</a>`).join('')}
        <strong>${ids.filter(won).length}/3 · ${prize}</strong>
      </section>`,
      )
      .join('')}</div></main>`
  app.querySelectorAll('.gs-picture span').forEach((piece, i) => bounce(piece, 0.14 * i))
  app.querySelectorAll('[data-story]').forEach((b) => (b.onclick = () => say(islands[b.dataset.story][2])))
  const owl = app.querySelector('[data-owl]')
  const stops = app.querySelectorAll('[data-stop]')
  let last = 0
  stops.forEach(
    (b, i) =>
      (b.onclick = () => {
        owl.style.left = b.style.left
        owl.style.top = b.style.top
        travel(stops[last], owl, 0.55)
        last = i
        app.querySelectorAll('.trail section').forEach((el, j) => (el.hidden = j !== i))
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
