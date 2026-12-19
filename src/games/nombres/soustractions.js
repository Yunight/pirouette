import { OBJECTS } from '../../data/objects.js'
import { nb, noun, numberChoices, pick, rand } from '../../lib/utils.js'
import { numCard, objs, writtenEq } from './calcul.js'

// [plus petit nombre de départ, plus grand, combien on enlève au plus]
const LEVELS = [
  [2, 5, 2],
  [3, 7, 3],
  [4, 10, 5],
  [5, 10, 5],
  [6, 15, 6],
]

export default {
  id: 'soustractions',
  world: 'nombres',
  title: 'Les soustractions',
  icon: '➖',
  tile: 'tile-violet',
  levels: 5,
  skill: 'Enlever une petite quantité et trouver ce qui reste, puis lire une soustraction écrite (5 − 2).',
  levelInfo: [
    'Jusqu’à 5, les objets enlevés sont barrés',
    'Jusqu’à 7, les objets enlevés sont barrés',
    'Jusqu’à 10, les objets enlevés sont barrés',
    'Jusqu’à 10 : on enlève dans sa tête',
    'Dans la tête, jusqu’à 15',
  ],
  intro: 'On enlève ! Combien en reste-t-il ?',

  makeQuestion(level, ctx) {
    const [min, max, most] = LEVELS[level - 1]
    let a
    let b
    let guard = 0
    do {
      a = rand(min, max)
      b = rand(1, Math.min(most, a - 1))
    } while (guard++ < 50 && (ctx.recent.includes(`${a}-${b}`)))
    const answer = a - b
    const obj = pick(OBJECTS)
    const things = (k) => `${nb(k, obj.f)} ${noun(k, obj.s, obj.p)}`
    // Jusqu'au niveau 3, ceux qu'on enlève sont barrés ; au niveau 4, il faut les enlever en pensée.
    const box =
      level >= 5
        ? `<div class="story">${numCard(a, obj.e)}<span class="story-op">−</span>${numCard(b, obj.e, 'story-gone')}</div>`
        : `<div class="objs objs-group story-box ${a > 6 ? 'objs-sm' : ''}">${objs(obj.e, a - b)}${objs(obj.e, b, level <= 3 ? 'obj-crossed' : '')}</div>`

    return {
      key: `${a}-${b}`,
      kind: 'number',
      prompt: `Combien font <b>${a} − ${b}</b> ?`,
      speech:
        level >= 5
          ? `Combien font | ${a} moins ${b} ?`
          : `Il y a ${things(a)}. On en enlève ${nb(b, obj.f)}. | Combien en reste-t-il ?`,
      again: `${a} moins ${b}.`,
      visual: `<div class="calc">${box}${writtenEq(a, '−', b, '=', '?')}</div>`,
      choices: numberChoices(answer, level >= 3 ? 4 : 3, 0, max, 2).map((v) => ({ value: v, label: String(v) })),
      answer,
      success: `${a} moins ${b}, il en reste ${nb(answer, obj.f)} !`,
    }
  },
}
