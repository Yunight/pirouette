import { store } from '../lib/store.js'
import { backButton } from '../components/ui.js'
import { GAMES_BY_ID } from '../games/index.js'
import { say } from '../lib/speech.js'
import { bounce } from '../lib/animation.js'
import { sceneImage } from '../data/scenes.js'
import { gameIcon } from '../data/vignettes.js'
import { icon } from '../components/icon.js'

// Chaque chapitre : [image de src/scenes, texte lu, jeu à faire pour continuer].
export const stories = [
  [
    '🚀 La lune muette',
    [
      [
        'lune-1',
        'La lune a perdu sa voix. Pirouette décide de lui porter une chanson. Compte les étoiles avant le départ.',
        'compter',
      ],
      ['lune-2', 'La fusée décolle ! Guide le petit robot entre les planètes.', 'robot'],
      [
        'lune-3',
        'Deux nuages cachent la lune. Trouve celui qui a le plus d’étoiles pour éclairer le ciel.',
        'comparer',
      ],
      ['lune-4', 'Un oiseau connaît les paroles. Aide-le à trouver les rimes.', 'rimes'],
      ['lune-5', 'La lune tend l’oreille. Joue la mélodie pour réveiller sa voix.', 'musique'],
      ['lune-6', 'La lune fredonne enfin. Sur Terre, les petits s’endorment en écoutant sa berceuse.'],
    ],
  ],
  [
    '🐢 Le pique-nique de Lili',
    [
      ['lili-1', 'Lili la tortue invite ses amis sur la plage. Remplis son panier.', 'panier'],
      ['lili-2', 'Le crabe a oublié les fraises ! Aide-le à payer au marché.', 'marchande'],
      ['lili-3', 'Où installer la nappe ? Écoute les indications pour trouver la bonne place.', 'position'],
      ['lili-4', 'Le poulpe propose de cuisiner avec ses huit bras. Prépare les pizzas avec lui.', 'restaurant'],
      ['lili-5', 'Il manque le dauphin. Prépare une phrase pour lui envoyer un message.', 'phrase'],
      ['lili-6', 'Un grand plouf ! Le dauphin est arrivé. Tous les amis partagent le goûter au soleil couchant.'],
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
    app.innerHTML = `<main class="screen text-center"><header class="topbar">${backButton('#/aventure', 'Aventure')}<h1 class="world-heading">📖 Mes histoires</h1><span class="topbar-end"></span></header>
 <nav class="story-books">${stories.map(([title], i) => `<button class="album-tab ${book === i ? 'is-on' : ''}" aria-pressed="${book === i}" data-book="${i}">${title}</button>`).join('')}</nav>
 <section class="card story-page bg-white shadow-pop p-5 gap-4 mx-auto items-center">${sceneImage(scene)}
 <div class="story-text"><div class="dots" role="img" aria-label="${id ? `Chapitre ${step + 1} sur 5` : 'Fin de l’histoire'}">${[0, 1, 2, 3, 4].map((k) => (k < step ? '<span class="dot dot-star">★</span>' : `<span class="dot ${k === step ? 'dot-current' : ''}"></span>`)).join('')}</div>
 <p class="story-line">${line}</p>
 <button class="btn btn-secondary btn-circle btn-xl shadow-pop text-2xl" data-read aria-label="Écouter l’histoire">${icon('sound')}</button>
 ${id ? `<a class="btn btn-primary btn-xl rounded-full shadow-pop story-play" data-mission href="#/jeu/${id}">${gameIcon(GAMES_BY_ID[id])} ${GAMES_BY_ID[id].title}</a>` : '<button class="btn btn-primary btn-xl rounded-full shadow-pop" data-reset>Relire</button>'}</div></section></main>`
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
    bounce(app.querySelector('.scene'))
    say(line)
  }
  paint()
}
