import { bounce } from '../lib/animation.js'
import { GAMES_BY_ID } from '../games/index.js'
import { store } from '../lib/store.js'
import { backButton, starsBadge } from '../components/ui.js'
import { say } from '../lib/speech.js'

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
    <div class="gs-picture">🏡 ${garden.map(x => `<span class="inline-block">${x}</span>`).join(' ')} 🌳</div>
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
  app.querySelectorAll('.gs-picture span').forEach((piece,i)=>bounce(piece,.14*i))
  app.querySelectorAll('[data-story]').forEach((b) => (b.onclick = () => say(islands[b.dataset.story][2])))
  say(
    'Bienvenue dans ton aventure ! Termine trois jeux dans un lieu pour décorer ton jardin. Choisis où tu veux aller.',
  )
}
