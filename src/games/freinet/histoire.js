import { pick, pickAvoiding, shuffle } from '../../lib/utils.js'
import { mountSequence, slots } from '../sequence.js'

// Raconte l'histoire : comme pour le journal de la classe Freinet, on remet des images dans l'ordre
// pour raconter ce qui s'est passé. D'abord…, ensuite…, enfin… (se repérer dans le temps).

// Chaque histoire : des étapes dans l'ordre, [image, ce qu'on dit]. Une histoire qui tourne en rond
// (cycle : les saisons, la journée) ne se range que si on en montre le début.
export const STORIES = [
  { id: 'poussin', steps: [['🥚', "l'œuf"], ['🐣', "le poussin sort de l'œuf"], ['🐥', 'le poussin grandit'], ['🐔', "c'est une poule"]] },
  { id: 'fleur', steps: [['🌰', 'on plante une graine'], ['🌱', 'une petite pousse sort'], ['🌿', 'la plante grandit'], ['🌻', 'la fleur s’ouvre']] },
  { id: 'grandir', steps: [['👶', 'un bébé'], ['🧒', 'un enfant'], ['🧑', 'un adulte'], ['🧓', 'une personne âgée']] },
  { id: 'journee', cycle: true, steps: [['🌅', 'le matin, le soleil se lève'], ['☀️', 'à midi, il est tout en haut'], ['🌇', 'le soir, il se couche'], ['🌙', 'la nuit, la lune brille']] },
  { id: 'neige', steps: [['🌨️', 'il neige'], ['⛄', 'on fait un bonhomme de neige'], ['☀️', 'le soleil revient'], ['💧', 'le bonhomme fond']] },
  { id: 'gateau', steps: [['🥚', 'on casse les œufs'], ['🥣', 'on mélange'], ['🎂', 'le gâteau est cuit'], ['🍰', 'on le mange']] },
  { id: 'matin', steps: [['😴', 'je dors'], ['⏰', 'le réveil sonne'], ['🥣', 'je prends mon petit déjeuner'], ['🎒', "je pars à l'école"]] },
  { id: 'lettre', steps: [['✍️', "j'écris une lettre à mes correspondants"], ['✉️', "je la mets dans l'enveloppe"], ['📮', 'je la poste'], ['📬', 'elle arrive chez eux']] },
  { id: 'chateau', steps: [['🪣', 'je remplis mon seau de sable'], ['🏰', 'je fais un château'], ['🌊', 'la vague arrive'], ['🏖️', 'le château a disparu']] },
  { id: 'pomme', steps: [['🌳', 'le pommier'], ['🌸', 'il a des fleurs'], ['🍏', 'les pommes poussent'], ['🍎', 'elles sont mûres']] },
  { id: 'saisons', cycle: true, steps: [['🌷', 'le printemps'], ['⛱️', "l'été"], ['🍂', "l'automne"], ['❄️', "l'hiver"]] },
  { id: 'dents', steps: [['🍫', 'je mange du chocolat'], ['🪥', 'je me brosse les dents'], ['😁', 'mes dents sont toutes propres']] },
  { id: 'papillon', steps: [['🐛', 'la chenille mange les feuilles'], ['🦋', 'elle devient un papillon'], ['🌼', 'le papillon s’envole vers les fleurs']] },
  { id: 'pluie', steps: [['☁️', 'un nuage arrive'], ['🌧️', 'il pleut'], ['🌈', "l'arc-en-ciel apparaît"]] },
]
// Des histoires de cinq images, pour les grands défis.
export const LONG_STORIES = [
  { id: 'lune', steps: [['🌑', 'on ne voit pas la lune'], ['🌒', 'un tout petit bout de lune'], ['🌓', 'une demi-lune'], ['🌔', 'presque toute la lune'], ['🌕', 'la pleine lune']] },
  { id: 'poule5', steps: [['🐔', 'la poule pond un œuf'], ['🥚', "l'œuf"], ['🐣', 'le poussin sort'], ['🐥', 'le poussin grandit'], ['🐓', "c'est un coq"]] },
  { id: 'matin5', steps: [['😴', 'je dors'], ['⏰', 'le réveil sonne'], ['🚿', 'je me lave'], ['🥣', 'je déjeune'], ['🎒', "je pars à l'école"]] },
  { id: 'fleur5', steps: [['🌰', 'on plante une graine'], ['💧', 'on arrose'], ['🌱', 'une pousse sort'], ['🌿', 'la plante grandit'], ['🌻', 'la fleur s’ouvre']] },
  { id: 'lettre5', steps: [['✍️', "j'écris une lettre"], ['✉️', "je la mets dans l'enveloppe"], ['📮', 'je la poste'], ['🚚', 'le facteur la transporte'], ['📬', 'elle arrive']] },
]

const LINK = (i, n) => (i === 0 ? "D'abord" : i === n - 1 ? 'Enfin' : i === 1 ? 'Ensuite' : 'Puis')
const card = (e) => `<span class="st-pic" aria-hidden="true">${e}</span>`

/** L'histoire racontée en entier : « D'abord l'œuf, ensuite… enfin… ». */
export const tell = (steps) => steps.map(([, said], i) => `${LINK(i, steps.length)}, ${said}.`).join(' ')

function ordering(story, { given, extra = null }) {
  const steps = story.steps
  const n = steps.length
  const cards = shuffle([...steps.slice(given).map(([e], i) => ({ id: `s${given + i}`, html: card(e), aria: steps[given + i][1] })), ...(extra ? [{ id: 'intrus', html: card(extra), aria: 'une autre image' }] : [])])
  return {
    type: 'custom',
    key: story.id,
    answer: story.id,
    prompt: given ? "Continue l'histoire : <b>qu'est-ce qui vient ensuite ?</b>" : "Remets l'histoire <b>dans l'ordre</b>",
    speech: given
      ? `Voici le début de l'histoire : ${steps[0][1]}. | Remets la suite dans l'ordre.`
      : extra
        ? "Remets l'histoire dans l'ordre. | Attention, une image n'est pas de cette histoire !"
        : "Remets l'histoire dans l'ordre. | Qu'est-ce qui se passe d'abord ?",
    success: `Bravo ! ${tell(steps)}`,
    mount(zones, api) {
      zones.visual.innerHTML = `<div class="st-zone"><div class="st-strip st-${n}">${slots(n, {
        given,
        cls: 'st-slot',
        fill: (i) => card(steps[i][0]),
        label: (i) => `<small>${i + 1}</small>`,
      })}</div></div>`
      mountSequence({
        zones,
        api,
        cls: `seq-story ${cards.length > 4 ? 'seq-many' : ''}`,
        cards,
        order: steps.map((_, i) => `s${i}`).slice(given),
        given,
        placed: (c) => c.html,
        said: (c, i) => `${LINK(i, n)}, ${steps[i][1]}.`,
        wrong: (c, i) =>
          c.id === 'intrus'
            ? "Cette image n'est pas de l'histoire !"
            : i === 0
              ? "Ce n'est pas le début. Qu'est-ce qui se passe en premier ?"
              : `Pas encore ! Qu'est-ce qui se passe après : ${steps[i - 1][1]} ?`,
      })
    },
  }
}

export default {
  id: 'histoire',
  world: 'freinet',
  title: "Raconte l'histoire",
  icon: '🎞️',
  tile: 'tile-pink',
  levels: 10,
  skill: 'Remettre dans l’ordre les images d’une histoire et la raconter : d’abord, ensuite, enfin (avant, après, se repérer dans le temps).',
  levelInfo: [
    '3 images : la première est déjà posée',
    '3 images, tout dans l’ordre',
    '4 images : la première est déjà posée',
    '4 images, tout dans l’ordre',
    'Qu’est-ce qui vient juste après ?',
    'Qu’est-ce qui s’est passé juste avant ?',
    '5 images : la première est déjà posée',
    'Quelle image est la fin de l’histoire ?',
    '5 images, tout dans l’ordre',
    '5 images, et une image qui n’est pas de l’histoire',
  ],
  intro: 'On va raconter des histoires avec des images.',

  makeQuestion(level, ctx) {
    const short = (len, startShown) =>
      STORIES.filter((s) => (len === 3 ? s.steps.length >= 3 : s.steps.length === 4) && (startShown || !s.cycle))
    // Une histoire de 4 images peut se raconter en 3 : on garde le début, le milieu et la fin.
    const cut = (s, len) => (s.steps.length === len ? s : { ...s, steps: len === 3 ? [s.steps[0], s.steps[Math.floor(s.steps.length / 2)], s.steps.at(-1)] : s.steps })

    if (level <= 4) {
      const len = level <= 2 ? 3 : 4
      const given = level % 2 === 1 ? 1 : 0
      const story = cut(pickAvoiding(short(len, given > 0), ctx.recent, (s) => s.id), len)
      return ordering(story, { given })
    }

    if (level === 7 || level === 9 || level === 10) {
      const story = pickAvoiding(LONG_STORIES, ctx.recent, (s) => s.id)
      const others = [...STORIES, ...LONG_STORIES].filter((s) => s.id !== story.id).flatMap((s) => s.steps.map(([e]) => e))
      const extra = level === 10 ? pick(others.filter((e) => !story.steps.some(([x]) => x === e))) : null
      return ordering(story, { given: level === 7 ? 1 : 0, extra })
    }

    // Niveaux 5, 6 et 8 : une seule image à trouver.
    const story = pickAvoiding(short(4, level !== 8), ctx.recent, (s) => s.id)
    const steps = story.steps
    const n = steps.length
    const end = level === 8
    const at = end ? n - 1 : level === 5 ? 1 + Math.floor(Math.random() * (n - 1)) : Math.floor(Math.random() * (n - 1))
    const shown = level === 5 ? at - 1 : at + 1
    const question = end
      ? { prompt: "Quelle image est <b>la fin</b> de l'histoire ?", speech: "Voici les images d'une histoire, toutes mélangées. | Laquelle est la fin de l'histoire ?" }
      : level === 5
        ? { prompt: "Qu'est-ce qui vient <b>juste après</b> ?", speech: `${steps[shown][1]}. | Qu'est-ce qui vient juste après ?` }
        : { prompt: "Qu'est-ce qui s'est passé <b>juste avant</b> ?", speech: `${steps[shown][1]}. | Qu'est-ce qui s'est passé juste avant ?` }
    return {
      key: story.id,
      kind: 'emoji',
      ...question,
      again: question.prompt.replace(/<\/?b>/g, ''),
      visual: end ? '' : `<div class="st-zone"><div class="st-strip st-1"><span class="seq-slot st-slot is-filled">${card(steps[shown][0])}</span></div></div>`,
      afterHtml: `<div class="st-zone"><div class="st-strip st-${n}">${steps.map(([e]) => `<span class="seq-slot st-slot is-filled">${card(e)}</span>`).join('')}</div></div>`,
      choices: shuffle(steps.map(([e], i) => ({ value: i, label: card(e), aria: steps[i][1] })).filter((c) => end || c.value !== shown)),
      answer: at,
      success: end ? `Oui ! Enfin, ${steps[at][1]}.` : level === 5 ? `Oui ! Après, ${steps[at][1]}.` : `Oui ! Avant, ${steps[at][1]}.`,
    }
  },
}
