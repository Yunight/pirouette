import { OBJECTS } from '../../data/objects.js'
import { nb, noun, numberChoices, pick, pickAvoiding, rand } from '../../lib/utils.js'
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
  tile: 'tile-sky',
  levels: 5,
  skill: 'Ajouter deux petites quantités, puis lire et calculer une addition écrite (2 + 3).',
  levelInfo: [
    'Jusqu’à 5, avec les objets',
    'Jusqu’à 7, avec les objets',
    'Jusqu’à 10, avec les objets',
    'Compter à partir du premier nombre (5 + 3)',
    'Dans la tête, jusqu’à 15',
  ],
  intro: 'On ajoute ! Compte tout ce qu’il y a.',

  makeQuestion(level, ctx) {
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
    const left = level >= 4 ? numCard(a, obj.e) : group(obj.e, a)
    const right = level >= 5 ? numCard(b, obj.e, 'story-new') : group(obj.e, b, 'story-new')

    return {
      key: `${a}+${b}`,
      kind: 'number',
      prompt: `Combien font <b>${a} + ${b}</b> ?`,
      speech:
        level >= 4
          ? `Combien font | ${a} plus ${b} ?`
          : `${things(a)}, plus ${things(b)}. | Combien de ${obj.p} en tout ?`,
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
