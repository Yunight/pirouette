import { ALPHABET, LETTER_NAMES, SAME_SHAPE, confusableWith } from '../../data/letters.js'
import { otherWords } from '../../data/syllables.js'
import { READ_WORDS } from '../../data/words.js'
import { pickAvoiding, sample, shuffle } from '../../lib/utils.js'

const CHOICES = [3, 4, 4, 5, 6, 6]
const LOOKALIKES = [0, 1, 3, 3, 4, 5]
// Mots en capitales → minuscules (et l'inverse) : niveaux 7 à 10.
const SHORT = READ_WORDS.filter((x) => x.w.length <= 3)
const LONG = READ_WORDS.filter((x) => x.w.length >= 4)

export default {
  id: 'jumelles',
  world: 'lettres',
  title: 'Les jumelles',
  icon: 'Aa',
  iconIsText: true,
  tile: 'tile-violet',
  levels: 10,
  skill: 'Associer une lettre capitale et sa minuscule en écriture script, puis un mot entier.',
  levelInfo: [
    'Lettres qui se ressemblent (C/c, O/o…)',
    'Toutes les lettres',
    'Minuscule → majuscule, avec b, d, p, q…',
    'Minuscule → majuscule, 5 lettres',
    'Dans les deux sens, 6 lettres pièges',
    'Dans les deux sens, encore plus de pièges',
    'Des petits mots : SAC → sac',
    'Des mots plus longs : TOMATE → tomate',
    'Mot en minuscules → en MAJUSCULES',
    'Dans les deux sens, des mots qui se ressemblent',
  ],
  intro: 'Chaque lettre a une jumelle. Trouve-la !',

  makeQuestion(level, ctx) {
    if (level >= 7) return wordTwins(level, ctx)
    const target = pickAvoiding(level === 1 ? SAME_SHAPE : ALPHABET, ctx.recent)
    const reverse = level === 3 || level === 4 || (level >= 5 && Math.random() < 0.5)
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

function wordTwins(level, ctx) {
  const pool = level === 7 ? SHORT : level === 8 ? LONG : READ_WORDS
  const word = pickAvoiding(pool, ctx.recent, (x) => x.w)
  const reverse = level === 9 || (level === 10 && Math.random() < 0.5)
  const others = level === 10 ? otherWords(word, READ_WORDS, 5, true) : otherWords(word, pool, level === 9 ? 5 : 4, true)
  const up = (w) => w.toUpperCase()
  const shown = reverse ? word.w : up(word.w)
  const fmt = (w) => (reverse ? up(w) : w)
  return {
    key: word.w,
    kind: 'word',
    prompt: reverse ? 'Trouve le même mot en MAJUSCULES' : 'Trouve le même mot en minuscules',
    speech: reverse
      ? `Voici un mot en minuscules. | Trouve le même mot, en majuscules !`
      : `Voici un mot en majuscules. | Trouve le même mot, en minuscules !`,
    again: reverse ? 'Trouve le même mot, en majuscules.' : 'Trouve le même mot, en minuscules.',
    visual: `<div class="big-letter big-word">${shown}</div>`,
    afterHtml: `<div class="picture"><span class="emoji-xl">${word.e}</span><span class="word pop-in">${up(word.w)} · ${word.w}</span></div>`,
    choices: shuffle([word, ...others]).map((x) => ({ value: x.w, label: fmt(x.w), aria: x.w })),
    answer: word.w,
    success: `C'est le mot ${word.w} !`,
  }
}
