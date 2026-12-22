import { capitalize, de, nb, noun, numberChoices, pick, rand } from '../../lib/utils.js'

const PEOPLE = [
  { n: 'Léo', f: false, e: '👦' }, { n: 'Noah', f: false, e: '👦' }, { n: 'Tom', f: false, e: '👦' },
  { n: 'Adam', f: false, e: '👦' }, { n: 'Hugo', f: false, e: '👦' }, { n: 'Malo', f: false, e: '👦' },
  { n: 'Inès', f: true, e: '👧' }, { n: 'Jade', f: true, e: '👧' }, { n: 'Lina', f: true, e: '👧' },
  { n: 'Emma', f: true, e: '👧' }, { n: 'Zoé', f: true, e: '👧' }, { n: 'Nina', f: true, e: '👧' },
]

// add / rem : petites phrases pour ajouter ou enlever. pr = « Il » ou « Elle » (avec sa majuscule).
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
  levels: 10,
  skill: "Résoudre de petits problèmes d'ajout et de retrait : composer et décomposer les nombres jusqu'à 10.",
  levelInfo: [
    'On ajoute 1 ou 2 (total jusqu’à 5)',
    'On ajoute (total jusqu’à 8)',
    'On ajoute ou on enlève (jusqu’à 10)',
    'On ajoute ou on enlève (jusqu’à 15)',
    'Dans la tête : on voit les nombres, pas les objets',
    'Dans la tête, jusqu’à 20',
    'On écoute seulement : rien n’est écrit',
    '« Jade en a 3 de plus » : combien en a-t-elle ?',
    'Combien lui en a-t-on donné ?',
    'Deux étapes : on ajoute, puis on enlève',
  ],
  intro: 'Écoute bien la petite histoire !',

  makeQuestion(level) {
    if (level >= 8) return trickyStory(level)
    const person = pick(PEOPLE)
    const item = level >= 3 ? pick(ITEMS) : pick(ITEMS.filter((x) => x.add))
    const remove = level >= 3 && item.rem && Math.random() < 0.5
    const inHead = level === 5 || level === 6
    const earOnly = level === 7
    let a
    let b
    if (level === 6) {
      a = rand(remove ? 10 : 8, remove ? 20 : 14)
      b = rand(2, remove ? Math.min(9, a - 1) : 6)
    } else if (remove && level === 4) {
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
      ? `Combien ${de(item.p)} lui reste-t-il ?`
      : `Combien ${de(item.p)} a-t-${pr.toLowerCase()} maintenant ?`

    const objs = (k, cls = '', delay = 0) =>
      Array.from({ length: k }, (_, i) => `<span class="obj-static ${cls}" style="--d:${delay + i * 0.15}s">${item.e}</span>`).join('')
    // Niveaux 5 et 6 : on écrit les nombres, il faut calculer dans sa tête.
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
      prompt: earOnly ? `Écoute bien l'histoire ${de(person.n)} !` : `${capitalize(story)} ${question}`,
      reveal: earOnly ? `${capitalize(story)} ${question}` : undefined,
      listen: earOnly,
      speech: `${story} | ${question}`,
      // Rien n'est écrit : on redit toute l'histoire.
      again: earOnly ? `${story} | ${question}` : question,
      visual: earOnly ? undefined : visual,
      choices: numberChoices(answer, level >= 4 ? 4 : 3, 1, level === 4 || level === 6 ? 20 : 10, 2).map((v) => ({ value: v, label: String(v) })),
      answer,
      success: remove
        ? `${a}, j'en enlève ${nb(b, item.f)}, il en reste ${nb(answer, item.f)} !`
        : `${a}, et encore ${b}, ça fait ${answer} !`,
    }
  },
}

const card = (k, e, cls = '') => `<div class="story-box story-num ${cls}"><b>${k}</b><span>${e}</span></div>`
const who = (p) => `<div class="story-person">${p.e}<span>${p.n}</span></div>`

// Niveaux 8 à 10 : des histoires où il faut bien réfléchir avant de compter.
function trickyStory(level) {
  const person = pick(PEOPLE)
  const pr = person.f ? 'Elle' : 'Il'
  const item = pick(level === 10 ? ITEMS.filter((x) => x.rem) : ITEMS)
  const things = (k) => `${nb(k, item.f)} ${noun(k, item.s, item.p)}`

  if (level === 8) {
    // Comparer : l'autre enfant en a quelques-uns de plus.
    const other = pick(PEOPLE.filter((x) => x.n !== person.n))
    const a = rand(3, 9)
    const b = rand(2, 5)
    const answer = a + b
    const question = `Combien ${de(item.p)} a ${other.n} ?`
    const story = `${person.n} a ${things(a)}. ${other.n} en a ${nb(b, item.f)} de plus.`
    return {
      key: `${a}+${b}`,
      kind: 'number',
      prompt: `${story} ${question}`,
      speech: `${story} | ${question}`,
      again: question,
      visual: `<div class="story">${who(person)}${card(a, item.e)}<span class="story-op">→</span>${who(other)}${card(`${a} + ${b}`, item.e, 'story-new')}</div>`,
      choices: numberChoices(answer, 4, 1, 20, 2).map((v) => ({ value: v, label: String(v) })),
      answer,
      success: `${a}, et ${b} de plus, ça fait ${answer} ! ${other.n} a ${things(answer)}.`,
    }
  }

  if (level === 9) {
    // On connaît le début et la fin : combien en a-t-on ajouté ?
    const a = rand(2, 8)
    const b = rand(2, 6)
    const total = a + b
    const story = `${person.n} a ${things(a)}. On lui en donne d'autres. Maintenant, ${pr.toLowerCase()} en a ${nb(total, item.f)}.`
    const ask = `Combien ${de(item.p)} lui a-t-on ${item.f ? 'données' : 'donnés'} ?`
    return {
      key: `${a}+${b}`,
      kind: 'number',
      prompt: `${story} ${ask}`,
      speech: `${story} | ${ask}`,
      again: ask,
      visual: `<div class="story">${who(person)}${card(a, item.e)}<span class="story-op">+</span>${card('?', item.e, 'story-new')}<span class="story-op">=</span>${card(total, item.e)}</div>`,
      choices: numberChoices(b, 4, 1, 10, 2).map((v) => ({ value: v, label: String(v) })),
      answer: b,
      success: `${a}, et encore ${b}, ça fait ${total} ! On lui en a donné ${nb(b, item.f)}.`,
    }
  }

  // Niveau 10 : deux étapes, on ajoute puis on enlève.
  const a = rand(3, 8)
  const b = rand(2, 5)
  const c = rand(1, Math.min(6, a + b - 1))
  const answer = a + b - c
  const question = `Combien ${de(item.p)} lui reste-t-il ?`
  const story = `${person.n} a ${things(a)}. ${item.add(b, pr)} Puis, ${item.rem(c, pr.toLowerCase()).replace(/^Oh non ! /, '').replace(/^./, (x) => x.toLowerCase())}`
  return {
    key: `${a}+${b}-${c}`,
    kind: 'number',
    prompt: `${capitalize(story)} ${question}`,
    speech: `${story} | ${question}`,
    again: question,
    visual: `<div class="story">${who(person)}${card(a, item.e)}<span class="story-op">+</span>${card(b, item.e, 'story-new')}<span class="story-op">−</span>${card(c, item.e, 'story-gone')}</div>`,
    choices: numberChoices(answer, 4, 0, 15, 2).map((v) => ({ value: v, label: String(v) })),
    answer,
    success: `${a} plus ${b}, ça fait ${a + b}. Moins ${c}, il en reste ${nb(answer, item.f)} !`,
  }
}
