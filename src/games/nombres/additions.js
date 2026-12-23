import { OBJECTS } from '../../data/objects.js'
import { de, nb, noun, numberChoices, pick, pickAvoiding, rand } from '../../lib/utils.js'
import { group, numCard, writtenEq } from './calcul.js'

// [plus petit premier nombre, plus grand, plus petit second, plus grand, total maximum]
const LEVELS = [
  [1, 3, 1, 2, 5],
  [1, 5, 1, 3, 7],
  [2, 6, 1, 4, 10],
  [3, 7, 1, 3, 10],
  [3, 9, 2, 6, 15],
]

export default {
  id: 'additions',
  world: 'nombres',
  title: 'Les additions',
  icon: '➕',
  tile: 'tile-mint',
  levels: 10,
  skill: 'Ajouter deux petites quantités, puis lire et calculer une addition écrite (2 + 3).',
  levelInfo: [
    'Jusqu’à 5, avec les objets',
    'Jusqu’à 7, avec les objets',
    'Jusqu’à 10, avec les objets',
    'Compter à partir du premier nombre (5 + 3)',
    'Dans la tête, jusqu’à 15',
    'Dans la tête, jusqu’à 20',
    'Les doubles : 6 + 6, 7 + 7…',
    'Trois nombres : 3 + 4 + 2',
    'Le nombre qui manque : 5 + ? = 9',
    'Les dizaines : 20 + 30, 40 + 5…',
  ],
  intro: 'On ajoute ! Compte tout ce qu’il y a.',

  makeQuestion(level, ctx) {
    if (level >= 6) return headAddition(level, ctx)
    const [aMin, aMax, bMin, bMax, max] = LEVELS[level - 1]
    let a
    let b
    let guard = 0
    do {
      a = rand(aMin, aMax)
      b = rand(bMin, bMax)
    } while (a + b > max || (guard++ < 50 && ctx.recent.includes(`${a}+${b}`)))
    const answer = a + b
    const obj = pick(OBJECTS)
    const things = (k) => `${nb(k, obj.f)} ${noun(k, obj.s, obj.p)}`
    // Niveau 4 : le premier nombre est écrit, on compte à partir de lui. Niveau 5 : tout est écrit.
    // Les deux boîtes ont des objets de la même taille, même si l'une en a plus de 6.
    const small = Math.max(a, b) > 6
    const left = level >= 4 ? numCard(a, obj.e) : group(obj.e, a, '', small)
    const right = level >= 5 ? numCard(b, obj.e, 'story-new') : group(obj.e, b, 'story-new', small)

    return {
      key: `${a}+${b}`,
      kind: 'number',
      prompt: `Combien font <b>${a} + ${b}</b> ?`,
      speech:
        level >= 4
          ? `Combien font | ${a} plus ${b} ?`
          : `${things(a)}, plus ${things(b)}. | Combien ${de(obj.p)} en tout ?`,
      again: `${a} plus ${b}.`,
      visual: `<div class="calc">
          <div class="story">${left}<span class="story-op">+</span>${right}</div>
          ${writtenEq(a, '+', b, '=', '?')}
        </div>`,
      choices: numberChoices(answer, level >= 3 ? 4 : 3, 1, Math.max(10, max), 2).map((v) => ({ value: v, label: String(v) })),
      answer,
      success: `${a} plus ${b}, ça fait ${answer} !`,
    }
  },
}

// Niveaux 6 à 10 : tout se calcule dans la tête, à partir des nombres écrits.
function headAddition(level, ctx) {
  const obj = pick(OBJECTS)
  let terms
  let guard = 0
  do {
    if (level === 6) terms = [rand(5, 12), rand(3, 9)]
    else if (level === 7) terms = [rand(2, 10)].flatMap((x) => [x, x])
    else if (level === 8) terms = [rand(1, 6), rand(1, 5), rand(1, 4)]
    else if (level === 9) terms = [rand(2, 8), rand(1, 7)]
    else terms = Math.random() < 0.5 ? [10 * rand(1, 5), 10 * rand(1, 4)] : [10 * rand(1, 8), rand(1, 9)]
  } while ((terms.reduce((t, x) => t + x, 0) > (level === 10 ? 99 : 20) || ctx.recent.includes(terms.join('+'))) && guard++ < 50)
  const total = terms.reduce((t, x) => t + x, 0)
  const missing = level === 9
  // Niveau 9 : on connaît le total, il manque le second nombre.
  const answer = missing ? terms[1] : total
  const cards = terms.map((x, i) => (missing && i === 1 ? '<div class="story-box story-num story-new"><b>?</b></div>' : numCard(x, obj.e, i ? 'story-new' : '')))
  const eq = missing ? writtenEq(terms[0], '+', '?', '=', total) : writtenEq(...terms.flatMap((x, i) => (i ? ['+', x] : [x])), '=', '?')
  const said = terms.join(' plus ')
  const tens = terms.every((x) => x % 10 === 0) // 40 + 20 : tous les choix sont des dizaines
  return {
    key: terms.join('+'),
    kind: 'number',
    prompt: missing ? `Combien faut-il ajouter à <b>${terms[0]}</b> pour faire <b>${total}</b> ?` : `Combien font <b>${terms.join(' + ')}</b> ?`,
    speech: missing ? `${terms[0]}, plus combien, ça fait ${total} ?` : level === 7 ? `Un double ! | Combien font | ${said} ?` : `Combien font | ${said} ?`,
    again: missing ? `${terms[0]} plus combien, ça fait ${total} ?` : `${said}.`,
    visual: `<div class="calc"><div class="story">${cards.join('<span class="story-op">+</span>')}</div>${eq}</div>`,
    choices: numberChoices(answer, 4, missing ? 1 : 2, level === 10 ? 99 : 20, level === 10 && !tens ? 10 : 2, tens ? 10 : 1).map((v) => ({ value: v, label: String(v) })),
    answer,
    success: missing ? `${terms[0]} plus ${terms[1]}, ça fait ${total} !` : `${said}, ça fait ${total} !`,
  }
}
