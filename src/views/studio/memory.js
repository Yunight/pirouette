// Mémory : on retourne deux cartes ; si ce sont les mêmes images, la paire reste visible.
// Chaque partie prend un thème : animaux, fruits et légumes, véhicules, animaux de la mer.
import { store } from '../../lib/store.js'
import { say } from '../../lib/speech.js'
import { sfx } from '../../lib/sound.js'
import { burst } from '../../lib/fx.js'
import { pickAvoiding, sample, shuffle } from '../../lib/utils.js'
import { levelStars } from '../../components/ui.js'
import { lifecycle, showDone, studioTop } from './common.js'
import { icon } from '../../components/icon.js'

export const ANIMALS = [
  ['🐱', 'le chat'],
  ['🐶', 'le chien'],
  ['🐰', 'le lapin'],
  ['🦁', 'le lion'],
  ['🐸', 'la grenouille'],
  ['🐷', 'le cochon'],
  ['🐮', 'la vache'],
  ['🐵', 'le singe'],
  ['🐘', "l'éléphant"],
  ['🦊', 'le renard'],
  ['🐼', 'le panda'],
  ['🐢', 'la tortue'],
  ['🦒', 'la girafe'],
  ['🐧', 'le pingouin'],
  ['🐴', 'le cheval'],
  ['🐑', 'le mouton'],
  ['🐔', 'la poule'],
  ['🦉', 'le hibou'],
  ['🐨', 'le koala'],
  ['🦓', 'le zèbre'],
]

export const FOOD = [
  ['🍎', 'la pomme'],
  ['🍌', 'la banane'],
  ['🍓', 'la fraise'],
  ['🍇', 'le raisin'],
  ['🍊', 'la mandarine'],
  ['🍐', 'la poire'],
  ['🍒', 'les cerises'],
  ['🍉', 'la pastèque'],
  ['🍍', "l'ananas"],
  ['🥝', 'le kiwi'],
  ['🍋', 'le citron'],
  ['🥕', 'la carotte'],
  ['🥦', 'le brocoli'],
  ['🌽', 'le maïs'],
  ['🥑', "l'avocat"],
  ['🍅', 'la tomate'],
  ['🥔', 'la pomme de terre'],
  ['🍑', 'la pêche'],
  ['🥥', 'la noix de coco'],
  ['🍄', 'le champignon'],
]

export const VEHICLES = [
  ['🚗', 'la voiture'],
  ['🚌', 'le bus'],
  ['🚒', 'le camion de pompiers'],
  ['🚑', "l'ambulance"],
  ['🚓', 'la voiture de police'],
  ['🚜', 'le tracteur'],
  ['🚲', 'le vélo'],
  ['🚂', 'le train'],
  ['✈️', "l'avion"],
  ['🚀', 'la fusée'],
  ['⛵', 'le bateau'],
  ['🚁', "l'hélicoptère"],
  ['🏍️', 'la moto'],
  ['🛴', 'la trottinette'],
  ['🚕', 'le taxi'],
  ['🛵', 'le scooter'],
  ['🚛', 'le camion'],
  ['🛶', 'le canoë'],
  ['🚠', 'le téléphérique'],
  ['🛸', 'la soucoupe volante'],
]

export const SEA = [
  ['🐟', 'le poisson'],
  ['🐠', 'le poisson-clown'],
  ['🐡', 'le poisson-globe'],
  ['🐙', 'la pieuvre'],
  ['🦀', 'le crabe'],
  ['🐳', 'la baleine'],
  ['🐬', 'le dauphin'],
  ['🦈', 'le requin'],
  ['🦑', 'le calmar'],
  ['🦞', 'le homard'],
  ['🐚', 'le coquillage'],
  ['🦭', 'le phoque'],
  ['🐢', 'la tortue'],
  ['🦐', 'la crevette'],
  ['🦦', 'la loutre'],
  ['🐧', 'le manchot'],
  ['⚓', "l'ancre"],
  ['🌊', 'la vague'],
  ['🏝️', "l'île"],
  ['🦪', "l'huître"],
]

export const MEMORY_THEMES = [
  { id: 'animaux', cards: ANIMALS, of: "d'animaux" },
  { id: 'fruits', cards: FOOD, of: 'de fruits et de légumes' },
  { id: 'vehicules', cards: VEHICLES, of: 'de véhicules' },
  { id: 'mer', cards: SEA, of: 'de la mer' },
]

/** Nombre de paires et disposition (colonnes × rangées) selon le niveau. */
// [paires, colonnes, rangées] pour chaque niveau.
export const MEMORY_LEVELS = {
  1: [3, 3, 2],
  2: [4, 4, 2],
  3: [6, 4, 3],
  4: [8, 4, 4],
  5: [10, 5, 4],
  6: [12, 6, 4],
  7: [14, 7, 4],
  8: [15, 6, 5],
  9: [18, 6, 6],
  10: [20, 8, 5],
}

let lastTheme = null

export function renderMemory(app, game) {
  const life = lifecycle()

  function start() {
    const level = store.practice ?? store.game(game.id).level
    const [pairs, cols, rows] = MEMORY_LEVELS[level] ?? MEMORY_LEVELS[1]
    const theme = pickAvoiding(MEMORY_THEMES, [lastTheme], (t) => t.id)
    lastTheme = theme.id
    const picked = sample(theme.cards, pairs)
    const cards = shuffle([...picked, ...picked])
    let first = null
    let busy = false
    let found = 0

    app.innerHTML = `
      <div class="screen studio memory-screen">
        ${studioTop(game, { right: `<button type="button" aria-label="Choisir le niveau" class="level-chip">${levelStars(level, game.levels)}</button>` })}
        <main class="mem-grid" style="--cols:${cols};--rows:${rows}">
          ${cards
            .map(
              ([e, name], i) => `
            <button type="button" class="mem-card" data-c="${i}" style="--i:${i}" aria-label="carte ${i + 1}">
              <span class="mem-inner">
                <span class="mem-face mem-back" aria-hidden="true"></span>
                <span class="mem-face mem-front" aria-hidden="true">${e}</span>
              </span>
            </button>`,
            )
            .join('')}
        </main>
      </div>`

    const els = [...app.querySelectorAll('.mem-card')]

    function flip(el, up) {
      el.classList.toggle('is-up', up)
      const [, name] = cards[Number(el.dataset.c)]
      el.setAttribute('aria-label', up ? name : `carte ${Number(el.dataset.c) + 1}`)
    }

    els.forEach((el) =>
      el.addEventListener('click', () => {
        if (busy || el.classList.contains('is-up')) return
        const [emoji, name] = cards[Number(el.dataset.c)]
        flip(el, true)
        sfx.tap()
        say(name, { rate: 1 })
        if (!first) {
          first = el
          return
        }
        const a = first
        first = null
        if (cards[Number(a.dataset.c)][0] === emoji) {
          found++
          life.later(() => {
            a.classList.add('is-matched')
            el.classList.add('is-matched')
            sfx.correct()
            burst(el)
            if (found === pairs) {
              life.later(
                () =>
                  showDone(app, game, life, {
                    stars: 2,
                    title: 'Bravo !',
                    text: 'Tu as trouvé toutes les paires !',
                    speech: 'Bravo ! Tu as trouvé toutes les paires !',
                    again: start,
                    againLabel: `${icon('replay')} On rejoue`,
                  }),
                900,
              )
            } else say(found === 1 ? 'Une paire ! Bravo !' : 'Encore une paire !')
          }, 450)
        } else {
          busy = true
          life.later(() => {
            sfx.unpop()
            flip(a, false)
            flip(el, false)
            busy = false
          }, 1300)
        }
      }),
    )

    say(`Retourne deux cartes. Trouve les ${pairs} paires ${theme.of} !`)
  }

  start()
  return () => life.end()
}
