// Découvrir le monde, la suite : la planisphère, l'origine des aliments, les métiers et les durées
// (programme de grande section de 2026).
import { CONTINENT_PATHS, MAP_BOX } from '../../data/continents.js'
import { mountSequence, slots } from '../sequence.js'
import { game, named, topic } from './kit.js'
import { pick, pickAvoiding, rand, sample, shuffle } from '../../lib/utils.js'

// ——— Le tour du monde ———
// le nom, « en Afrique », la couleur sur la carte, la place du dessin sur la carte
export const CONTINENTS = {
  afrique: ['l’Afrique', '#ffb02e', [520, 215]],
  oceanie: ['l’Océanie', '#ff7eb0', [818, 335]],
  europe: ['l’Europe', '#6fa8ff', [543, 100]],
  sud: ['l’Amérique du Sud', '#5fc26b', [325, 285]],
  asie: ['l’Asie', '#f4695c', [700, 125]],
  nord: ['l’Amérique du Nord', '#a07bf0', [240, 120]],
  antarctique: ['l’Antarctique', '#7fd8e0', [560, 482]],
}
// Ce qu'on ne trouve (dans la nature) que là, et que l'enfant connaît.
export const TREASURES = [
  ['🦁', 'le lion', 'afrique'], ['🦘', 'le kangourou', 'oceanie'], ['🗼', 'la tour Eiffel', 'europe'], ['🦙', 'le lama', 'sud'], ['🐼', 'le panda', 'asie'],
  ['🗽', 'la statue de la Liberté', 'nord'], ['🐧', 'le manchot empereur', 'antarctique'], ['🦒', 'la girafe', 'afrique'], ['🐨', 'le koala', 'oceanie'],
  ['🥐', 'la France', 'europe'], ['🦥', 'le paresseux', 'sud'], ['🐯', 'le tigre', 'asie'], ['🦬', 'le bison des plaines', 'nord'], ['🦓', 'le zèbre', 'afrique'],
]
/** La carte : seuls les continents proposés sont en couleur ; tags = des dessins posés dessus. */
export const worldMap = (open, tags = {}) => `<div class="stage"><div class="world-map">
  <svg viewBox="${MAP_BOX}">${Object.entries(CONTINENT_PATHS)
    .map(([id, d]) => `<path d="${d}" ${open.includes(id) ? `class="is-open" data-land="${id}" role="button" aria-label="${CONTINENTS[id][0]}" style="--c:${CONTINENTS[id][1]}"` : ''}/>`)
    .join('')}</svg>
  ${Object.entries(tags).map(([id, tag]) => `<span style="left:${CONTINENTS[id][2][0] / 10}%;top:${CONTINENTS[id][2][1] / 5.04}%">${tag}</span>`).join('')}</div></div>`

function tour(l, ctx) {
  // 1 et 2 : le dessin est déjà sur la carte. 3 à 5 : le nom du continent. Ensuite : où trouve-t-on… ?
  const search = l >= 6 && (l < 9 || rand(0, 2) > 0)
  const known = Object.keys(CONTINENTS).slice(0, l < 3 ? 5 : l < 5 ? 6 : 7)
  const pool = TREASURES.filter(([, , c]) => known.includes(c))
  const [icon, name, land] = pickAvoiding(search || l < 3 ? pool : pool.slice(0, 7), ctx.recent, (t) => (search || l < 3 ? t[1] : t[2]))
  const open = [land, ...sample(known.filter((c) => c !== land), [1, 2, 2, 3, 4, 2, 3, 4, 5, 6][l - 1])]
  const where = CONTINENTS[land][0]
  const asked = `Touche ${where}.`
  const speech = search ? `Sur quel continent trouve-t-on | ${name} ?` : l < 3 ? `Regarde | ${name}. | ${asked}` : asked
  return {
    key: search || l < 3 ? name : land,
    type: 'custom',
    prompt: search ? `${icon} Sur quel continent trouve-t-on <b>${name}</b> ?` : l < 3 ? `${icon} ${asked}` : asked,
    speech,
    concept: land,
    success: `${name}, | c’est ici | ${where}.`,
    names: Object.values(CONTINENTS).map((c) => c[0]),
    hint: `Cherche | ${where}.`,
    mount({ visual }, api) {
      let misses = 0
      visual.innerHTML = worldMap(open, l < 3 ? { [land]: icon } : {})
      visual.querySelectorAll('[data-land]').forEach((path) => {
        path.addEventListener('click', () => {
          if (api.locked()) return
          const id = path.dataset.land
          if (id === land) return api.correct(path)
          api.wrong(null, `Ici, c’est | ${CONTINENTS[id][0]}. | Cherche | ${search ? name : where}.`)
          if (++misses > 1) visual.querySelector(`[data-land="${land}"]`).classList.add('is-hint')
        })
      })
    },
  }
}

// ——— D'où ça vient ? ———
const ORIGINS = {
  animal: {
    prompt: 'Quel animal nous donne cela ?',
    answers: [['🐄', 'la vache'], ['🐔', 'la poule'], ['🐝', 'l’abeille'], ['🐑', 'le mouton']],
    items: [
      ['🥛', 'le lait', 0], ['🥚', 'l’œuf', 1], ['🍯', 'le miel', 2], ['🧶', 'la pelote de laine', 3], ['🧀', 'le fromage au lait de vache', 0], ['🍳', 'l’œuf au plat', 1],
      ['🕯️', 'la cire de la bougie', 2], ['🧣', 'l’écharpe en laine', 3], ['🍦', 'la crème de la glace', 0],
    ],
  },
  plant: {
    prompt: 'Avec quoi est-ce fabriqué ?',
    answers: [['🌾', 'avec du blé'], ['🍊', 'avec des oranges'], ['🥔', 'avec des pommes de terre'], ['🍅', 'avec des tomates'], ['🫒', 'avec des olives'], ['🍎', 'avec des pommes']],
    items: [
      ['🥖', 'le pain', 0], ['🧃', 'le jus de pomme', 5], ['🍟', 'les frites', 2], ['🍝', 'la sauce rouge des pâtes', 3], ['🥗', 'l’huile d’olive de la salade', 4], ['🥧', 'la tarte aux pommes', 5],
      ['🥐', 'le croissant', 0], ['🍲', 'la soupe à la tomate', 3], ['🥣', 'la purée', 2], ['🍪', 'la farine des biscuits', 0],
    ],
  },
  grows: {
    prompt: 'Où est-ce que cela pousse ?',
    answers: [['🌳', 'sur un arbre'], ['🪱', 'sous la terre'], ['🌱', 'au ras du sol']],
    items: [
      ['🍎', 'la pomme', 0], ['🥕', 'la carotte', 1], ['🍓', 'la fraise', 2], ['🍒', 'la cerise', 0], ['🥔', 'la pomme de terre', 1], ['🥬', 'la salade', 2],
      ['🍐', 'la poire', 0], ['🧅', 'l’oignon', 1], ['🎃', 'la citrouille', 2], ['🍊', 'l’orange', 0], ['🍉', 'la pastèque', 2], ['🍑', 'la pêche', 0],
    ],
  },
}

// ——— Les métiers ———
const JOBS = [['🧑‍🚒', 'le pompier'], ['👨‍🍳', 'le cuisinier'], ['👷', 'le maçon'], ['👩‍🌾', 'la fermière'], ['👩‍🚀', 'l’astronaute'], ['👨‍⚕️', 'le médecin'], ['👩‍🏫', 'la maîtresse'], ['👩‍🔧', 'la mécanicienne'], ['👮', 'le policier'], ['👨‍🎨', 'le peintre']]
const WORK = {
  who: {
    prompt: 'Qui fait ce travail ?',
    answers: JOBS,
    items: [
      ['🔥', 'éteindre un feu', 0], ['🥘', 'préparer les plats du restaurant', 1], ['🧱', 'construire un mur', 2], ['🚜', 'cultiver les champs', 3], ['🚀', 'voyager dans l’espace', 4],
      ['🤒', 'soigner les malades', 5], ['🏫', 'faire la classe aux enfants', 6], ['🚗', 'réparer une voiture en panne', 7], ['🚦', 'faire respecter le code de la route', 8], ['🖼️', 'peindre des tableaux', 9],
    ],
  },
  tool: {
    prompt: 'De quoi se sert-on dans ce métier ?',
    answers: [['🧯', 'un extincteur'], ['🍳', 'une poêle'], ['🩺', 'un stéthoscope'], ['🖌️', 'un pinceau'], ['🔧', 'une clé à molette'], ['🚜', 'un tracteur'], ['🪣‍🧱', 'un seau de ciment'], ['🚀', 'une fusée']],
    items: [[...JOBS[0], 0], [...JOBS[1], 1], [...JOBS[5], 2], [...JOBS[9], 3], [...JOBS[7], 4], [...JOBS[3], 5], [...JOBS[2], 6], [...JOBS[4], 7]],
  },
}

// ——— Vite ou longtemps ? ———
// Du plus court au plus long ; le nombre est l'ordre de grandeur (secondes, minutes, heures, semaines, années).
export const DURATIONS = [
  ['👏', 'frapper une fois dans ses mains', 0], ['🤧', 'éternuer', 0], ['⚡', 'un éclair dans le ciel', 0],
  ['🪥', 'se brosser les dents', 1], ['🧼', 'se laver les mains', 1], ['🥛', 'boire un verre de lait', 1],
  ['🎬', 'regarder un grand film', 2], ['🏫', 'une journée d’école', 2], ['😴', 'dormir toute la nuit', 2],
  ['🏖️', 'les grandes vacances', 3], ['⛄', 'tout un hiver', 3], ['🌻', 'faire pousser un tournesol', 3],
  ['🌳', 'devenir un grand arbre', 4], ['👵', 'devenir une grand-mère', 4],
]
function durations(l) {
  const count = l <= 4 ? 2 : l <= 7 || l === 9 ? 3 : 4
  let ranks
  do ranks = sample([0, 1, 2, 3, 4], count).sort()
  while (l <= 2 && ranks[1] - ranks[0] < 2)
  const row = ranks.map((r) => pick(DURATIONS.filter((d) => d[2] === r)))
  if (l >= 9) {
    const prompt = 'Range du plus court au plus long.'
    const cards = shuffle(row).map(([id, name]) => ({ id, html: `${id}<small>${name}</small>`, aria: name }))
    return {
      key: row.map((d) => d[0]).join(''),
      type: 'custom',
      prompt,
      speech: `Range du plus court au plus long. | ${cards.map((c) => c.aria).join(' | ')}`,
      order: row.map((d) => d[0]),
      visual: `<div class="gs-board" style="--n:${count}"><div class="gs-picture">⏳</div><div class="gs-row gs-slots">${slots(count, { cls: 'gs-slot', label: () => '?' })}</div></div>`,
      success: `${row[0][1]}, | c’est le plus court.`,
      mount(zones, api) {
        mountSequence({ zones, api, cards, order: row.map((d) => d[0]), cls: 'gs-cards', placed: (c) => c.id, said: (c) => c.aria, wrong: () => 'Cherche ce qui finit le plus vite.' })
      },
    }
  }
  const longest = l <= 6
  const target = longest ? row.at(-1) : row[0]
  return named({
    key: row.map((d) => d[0]).join('') + longest,
    prompt: `Qu’est-ce qui dure le ${longest ? 'plus' : 'moins'} longtemps ?`,
    image: longest ? '⏳' : '⏱️',
    good: target.slice(0, 2),
    bads: row.map((d) => d.slice(0, 2)).filter((d) => d[1] !== target[1]),
    count,
  })
}

const LEVELS = (...x) => x
export default [
  game('monde', 'tour-du-monde', 'Le tour du monde', '🌍', 'sky', 'Se repérer sur une planisphère : nommer les continents et situer des animaux et des monuments.',
    LEVELS('Un dessin aide, deux continents', 'Un dessin aide, trois continents', 'Le nom du continent, trois choix', 'Le nom, quatre choix', 'Le nom, cinq choix', 'Où trouve-t-on le lion ? Trois choix', 'Où trouve-t-on… ? Quatre choix', 'Où trouve-t-on… ? Cinq choix', 'Tout mélangé, six choix', 'Tout mélangé, les sept continents'), tour),
  game('monde', 'origines', 'D’où ça vient ?', '🥛', 'sun', 'Savoir d’où viennent les aliments et les objets du quotidien : animaux, plantes, sous la terre ou sur un arbre.',
    LEVELS('Quel animal ? Deux réponses', 'Quel animal ? Trois réponses', 'Quel animal ? Quatre réponses', 'Fabriqué avec quoi ? Deux réponses', 'Fabriqué avec quoi ? Trois réponses', 'Fabriqué avec quoi ? Quatre réponses', 'Où cela pousse-t-il ? Deux réponses', 'Où cela pousse-t-il ? Trois réponses', 'Animaux et plantes', 'Tout mélangé'),
    topic(ORIGINS, [[['animal'], 2], [['animal'], 3], [['animal'], 4], [['plant'], 2], [['plant'], 3], [['plant'], 4], [['grows'], 2], [['grows'], 3], [['animal', 'plant'], 4], [['animal', 'plant', 'grows'], 5]])),
  game('monde', 'metiers', 'Les métiers', '👷', 'coral', 'Reconnaître un métier à ce qu’on y fait et à ses outils.',
    LEVELS('Qui fait ce travail ? Deux réponses', 'Plus de métiers', 'Trois réponses', 'Trois réponses, plus de métiers', 'Les outils, deux réponses', 'Les outils, trois réponses', 'Les outils, quatre réponses', 'Tous les métiers, quatre réponses', 'Métiers et outils, trois réponses', 'Métiers et outils, cinq réponses'),
    topic(WORK, [[['who'], 2], [['who'], 2], [['who'], 3], [['who'], 3], [['tool'], 2], [['tool'], 3], [['tool'], 4], [['who'], 4], [['who', 'tool'], 3], [['who', 'tool'], 5]])),
  game('monde', 'durees', 'Vite ou longtemps ?', '⏳', 'violet', 'Comparer et ranger des durées : ce qui finit tout de suite, ce qui dure des heures ou des années.',
    LEVELS('Deux durées très différentes', 'Deux durées très différentes, encore', 'Deux durées plus proches', 'Deux durées plus proches, encore', 'La plus longue des trois', 'La plus longue des trois, encore', 'La plus courte des trois', 'La plus courte des quatre', 'Ranger trois durées', 'Ranger quatre durées'), durations),
]
