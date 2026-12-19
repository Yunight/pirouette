import { capitalize, nb, noun, numberChoices, pick, rand } from '../../lib/utils.js'

const PEOPLE = [
  { n: 'Léo', f: false, e: '👦' }, { n: 'Noah', f: false, e: '👦' }, { n: 'Tom', f: false, e: '👦' },
  { n: 'Adam', f: false, e: '👦' }, { n: 'Hugo', f: false, e: '👦' }, { n: 'Malo', f: false, e: '👦' },
  { n: 'Inès', f: true, e: '👧' }, { n: 'Jade', f: true, e: '👧' }, { n: 'Lina', f: true, e: '👧' },
  { n: 'Emma', f: true, e: '👧' }, { n: 'Zoé', f: true, e: '👧' }, { n: 'Nina', f: true, e: '👧' },
]

// add / rem : petites phrases pour ajouter ou enlever. pr = « il » ou « elle ».
const ITEMS = [
  {
    e: '🎈', s: 'ballon', p: 'ballons', f: false,
    add: (b) => `On lui en donne ${nb(b)} de plus.`,
    rem: (b) => (b === 1 ? 'Oh non ! Un ballon s’envole.' : `Oh non ! ${b} ballons s’envolent.`),
  },
  {
    e: '🍬', s: 'bonbon', p: 'bonbons', f: false,
    add: (b) => `Mamie lui en donne ${nb(b)} de plus.`,
    rem: (b, pr) => `${pr} en mange ${nb(b)}.`,
  },
  {
    e: '🍎', s: 'pomme', p: 'pommes', f: true,
    add: (b, pr) => `${pr} en cueille encore ${nb(b, true)}.`,
    rem: (b, pr) => `${pr} en mange ${nb(b, true)}.`,
  },
  {
    e: '🌸', s: 'fleur', p: 'fleurs', f: true,
    add: (b, pr) => `${pr} en cueille encore ${nb(b, true)}.`,
    rem: (b, pr) => `${pr} en donne ${nb(b, true)} à sa maman.`,
  },
  {
    e: '🍪', s: 'biscuit', p: 'biscuits', f: false,
    add: (b) => `Papi lui en donne ${nb(b)} de plus.`,
    rem: (b, pr) => `${pr} en mange ${nb(b)}.`,
  },
  {
    e: '🐟', s: 'poisson', p: 'poissons', f: false,
    add: (b) => `On en met encore ${nb(b)} dans l’aquarium.`,
    rem: null,
  },
  {
    e: '🧸', s: 'nounours', p: 'nounours', f: false,
    add: (b) => `On lui en offre ${nb(b)} de plus.`,
    rem: (b, pr) => `${pr} en prête ${nb(b)} à son copain.`,
  },
]

export default {
  id: 'problemes',
  world: 'nombres',
  title: 'Petits problèmes',
  icon: '🎈',
  tile: 'tile-pink',
  levels: 5,
  skill: "Résoudre de petits problèmes d'ajout et de retrait : composer et décomposer les nombres jusqu'à 10.",
  levelInfo: [
    'On ajoute 1 ou 2 (total jusqu’à 5)',
    'On ajoute (total jusqu’à 8)',
    'On ajoute ou on enlève (jusqu’à 10)',
    'On ajoute ou on enlève (jusqu’à 15)',
    'Dans la tête : on voit les nombres, pas les objets',
  ],
  intro: 'Écoute bien la petite histoire !',

  makeQuestion(level) {
    const person = pick(PEOPLE)
    const item = level >= 3 ? pick(ITEMS) : pick(ITEMS.filter((x) => x.add))
    const remove = level >= 3 && item.rem && Math.random() < 0.5
    const inHead = level === 5
    let a
    let b
    if (remove && level === 4) {
      a = rand(8, 15)
      b = rand(2, Math.min(6, a - 1))
    } else if (remove) {
      a = rand(3, 8)
      b = rand(1, Math.min(4, a - 1))
    } else if (level === 4) {
      a = rand(6, 10)
      b = rand(2, 5)
    } else if (level === 1) {
      a = rand(1, 3)
      b = rand(1, 2)
    } else if (level === 2) {
      a = rand(2, 5)
      b = rand(1, 3)
    } else {
      a = rand(2, 6)
      b = rand(1, 4)
    }
    const answer = remove ? a - b : a + b
    const pr = person.f ? 'Elle' : 'Il'
    const things = (k) => `${nb(k, item.f)} ${noun(k, item.s, item.p)}`
    const story = `${person.n} a ${things(a)}. ${remove ? item.rem(b, pr) : item.add(b, pr)}`
    const question = remove
      ? `Combien de ${item.p} lui reste-t-il ?`
      : `Combien de ${item.p} a-t-${pr.toLowerCase()} maintenant ?`

    const objs = (k, cls = '', delay = 0) =>
      Array.from({ length: k }, (_, i) => `<span class="obj-static ${cls}" style="--d:${delay + i * 0.15}s">${item.e}</span>`).join('')
    // Niveau 5 : on écrit les nombres, il faut calculer dans sa tête.
    const card = (k, cls = '') => `<div class="story-box story-num ${cls}"><b>${k}</b><span>${item.e}</span></div>`
    const visual = inHead
      ? `<div class="story">
          <div class="story-person">${person.e}<span>${person.n}</span></div>
          ${card(a)}<span class="story-op">${remove ? '−' : '+'}</span>${card(b, remove ? 'story-gone' : 'story-new')}
        </div>`
      : remove
      ? `<div class="story">
          <div class="story-person">${person.e}<span>${person.n}</span></div>
          <div class="objs objs-group story-box">${objs(a - b)}${objs(b, 'leaving', 1.4)}</div>
        </div>`
      : `<div class="story">
          <div class="story-person">${person.e}<span>${person.n}</span></div>
          <div class="objs objs-group story-box">${objs(a)}</div>
          <span class="story-op">+</span>
          <div class="objs objs-group story-box story-new">${objs(b, 'arriving', 1.2)}</div>
        </div>`

    return {
      key: `${a}${remove ? '-' : '+'}${b}`,
      kind: 'number',
      prompt: `${capitalize(story)} ${question}`,
      speech: `${story} | ${question}`,
      again: question,
      visual,
      choices: numberChoices(answer, level >= 4 ? 4 : 3, 1, level === 4 ? 20 : 10, 2).map((v) => ({ value: v, label: String(v) })),
      answer,
      success: remove
        ? `${a}, j'en enlève ${nb(b, item.f)}, il en reste ${nb(answer, item.f)} !`
        : `${a}, et encore ${b}, ça fait ${answer} !`,
    }
  },
}
