import { store } from '../lib/store.js'
import { backButton } from '../components/ui.js'
import { GAMES_BY_ID } from '../games/index.js'
import { say } from '../lib/speech.js'
import { bounce } from '../lib/animation.js'

const stories = [
  [
    '🚀 La lune muette',
    [
      [
        '🦉 🔭 🌙',
        'La lune a perdu sa voix. Pirouette décide de lui porter une chanson. Compte les étoiles avant le départ.',
        'compter',
      ],
      ['🌍 🚀 🪐', 'La fusée décolle ! Guide le petit robot entre les planètes.', 'robot'],
      [
        '🌑 ⭐ 🌕',
        'Deux nuages cachent la lune. Trouve celui qui a le plus d’étoiles pour éclairer le ciel.',
        'comparer',
      ],
      ['🐦 🎵 🦉', 'Un oiseau connaît les paroles. Aide-le à trouver les rimes.', 'rimes'],
      ['🎶 🌙 🎶', 'La lune tend l’oreille. Joue la mélodie pour réveiller sa voix.', 'musique'],
      ['🌟 🌝 💤', 'La lune fredonne enfin. Sur Terre, les petits s’endorment en écoutant sa berceuse.'],
    ],
  ],
  [
    '🐢 Le pique-nique de Lili',
    [
      ['🐢 🧺 🌊', 'Lili la tortue invite ses amis sur la plage. Remplis son panier.', 'panier'],
      ['🦀 🪙 🍓', 'Le crabe a oublié les fraises ! Aide-le à payer au marché.', 'marchande'],
      ['🐢 🌴 🐚', 'Où installer la nappe ? Écoute les indications pour trouver la bonne place.', 'position'],
      ['🐙 🍕 🐟', 'Le poulpe propose de cuisiner avec ses huit bras. Prépare les pizzas avec lui.', 'restaurant'],
      ['🦀 💌 🐬', 'Il manque le dauphin. Prépare une phrase pour lui envoyer un message.', 'phrase'],
      ['🌅 🐬 🐢', 'Un grand plouf ! Le dauphin est arrivé. Tous les amis partagent le goûter au soleil couchant.'],
    ],
  ],
]
export function finishChapter(game) {
  const { mission, chapters = {} } = store.state.settings
  if (mission?.game !== game) return false
  const { book, step } = mission
  if ((chapters[book] ?? 0) !== step || stories[book]?.[1][step]?.[2] !== game) return false
  store.updateSettings({ chapters: { ...chapters, [book]: step + 1 }, mission: null })
  return true
}
export function renderStories(app) {
  const st = store.state.settings
  let book = st.book ?? 0
  function paint() {
    const step = st.chapters?.[book] ?? 0
    const [scene, line, id] = stories[book][1][step]
    app.innerHTML = `<main class="screen text-center"><header class="topbar">${backButton('#/aventure', 'Aventure')}<h1 class="font-bold text-xl">Mes histoires</h1></header>
 <nav class="gs-row">${stories.map(([title], i) => `<button class="btn ${book === i ? 'btn-secondary' : ''}" data-book="${i}">${title}</button>`).join('')}</nav>
 <section class="card bg-white shadow-pop p-5 gap-4 mx-auto max-w-xl items-center"><b>${id ? `Chapitre ${step + 1} sur 5` : 'Fin de l’histoire'}</b>
 <div class="gs-picture">${scene}</div><p class="text-xl">${line}</p>
 <button class="btn rounded-full" data-read>🔊 Écouter</button>
 ${id ? `<a class="btn btn-primary btn-lg" data-mission href="#/jeu/${id}">${GAMES_BY_ID[id].icon} ${GAMES_BY_ID[id].title}</a>` : '<button class="btn btn-primary" data-reset>Relire</button>'}</section></main>`
    app.querySelectorAll('[data-book]').forEach(
      (b) =>
        (b.onclick = () => {
          book = +b.dataset.book
          store.updateSettings({ book, mission: null })
          paint()
        }),
    )
    if (id)
      app.querySelector('[data-mission]').onclick = () => store.updateSettings({ mission: { game: id, book, step } })
    else
      app.querySelector('[data-reset]').onclick = () => {
        store.updateSettings({ chapters: { ...st.chapters, [book]: 0 } })
        paint()
      }
    app.querySelector('[data-read]').onclick = () => say(line)
    bounce(app.querySelector('.gs-picture'))
    say(line)
  }
  paint()
}
