import { ALPHABET, LETTER_NAMES, SAME_SHAPE, confusableWith } from '../../data/letters.js'
import { pickAvoiding, sample, shuffle } from '../../lib/utils.js'

const CHOICES = [3, 4, 4, 5, 6]
const LOOKALIKES = [0, 1, 3, 3, 4]

export default {
  id: 'jumelles',
  world: 'lettres',
  title: 'Les jumelles',
  icon: 'Aa',
  iconIsText: true,
  tile: 'tile-violet',
  levels: 5,
  skill: 'Associer une lettre capitale et sa minuscule en écriture script.',
  levelInfo: [
    'Lettres qui se ressemblent (C/c, O/o…)',
    'Toutes les lettres',
    'Minuscule → majuscule, avec b, d, p, q…',
    'Minuscule → majuscule, 5 lettres',
    'Dans les deux sens, 6 lettres pièges',
  ],
  intro: 'Chaque lettre a une jumelle. Trouve-la !',

  makeQuestion(level, ctx) {
    const target = pickAvoiding(level === 1 ? SAME_SHAPE : ALPHABET, ctx.recent)
    const reverse = level === 3 || level === 4 || (level === 5 && Math.random() < 0.5)
    const n = CHOICES[level - 1]
    const look = confusableWith(target, true)
    let others
    if (level === 1) {
      others = sample(ALPHABET.filter((l) => l !== target && !look.includes(l)), n - 1)
    } else {
      const near = sample(look, Math.min(LOOKALIKES[level - 1], look.length))
      const rest = sample(ALPHABET.filter((l) => l !== target && !near.includes(l)), n - 1 - near.length)
      others = [...near, ...rest]
    }
    const shown = reverse ? target.toLowerCase() : target
    const fmt = (l) => (reverse ? l : l.toLowerCase())
    const name = LETTER_NAMES[target]
    return {
      key: target,
      kind: 'letter',
      prompt: reverse ? 'Trouve la même lettre en MAJUSCULE' : 'Trouve sa jumelle en minuscule',
      speech: reverse
        ? `Voici la lettre | ${name}, en minuscule. Trouve la même lettre, en majuscule !`
        : `Voici la lettre | ${name}, en majuscule. Trouve sa jumelle, en minuscule !`,
      again: `La lettre | ${name}.`,
      visual: `<div class="big-letter">${shown}</div>`,
      afterHtml: `<div class="twins pop-in"><span class="big-letter">${target}</span><span class="twins-heart">💞</span><span class="big-letter">${target.toLowerCase()}</span></div>`,
      choices: shuffle([target, ...others]).map((l) => ({ value: l, label: fmt(l), aria: `lettre ${l}` })),
      answer: target,
      success: `${name} majuscule et ${name} minuscule : ce sont des jumelles !`,
    }
  },
}
