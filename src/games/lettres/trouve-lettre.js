import { ALPHABET, LETTER_NAMES, confusableWith } from '../../data/letters.js'
import { otherSyllables, otherWords, SYLLABLES } from '../../data/syllables.js'
import { READ_WORDS } from '../../data/words.js'
import { pickAvoiding, sample, shuffle } from '../../lib/utils.js'

// Nombre de lettres proposées et de lettres « pièges » qui ressemblent à la bonne, par niveau.
const CHOICES = [3, 4, 4, 5, 6, 6]
const LOOKALIKES = [0, 2, 2, 3, 3, 4]

export default {
  id: 'trouve-lettre',
  world: 'lettres',
  title: 'Trouve la lettre',
  icon: '🔍',
  tile: 'tile-sky',
  levels: 10,
  skill: "Reconnaître une lettre à partir de son nom (capitales, puis script), puis lire des syllabes et de petits mots.",
  levelInfo: [
    '3 capitales bien différentes',
    '4 capitales qui se ressemblent',
    '4 lettres minuscules (script)',
    '5 minuscules qui se ressemblent (b, d, p, q…)',
    '6 lettres, capitales et minuscules mélangées',
    '6 minuscules, beaucoup de pièges',
    'Les syllabes : trouve « ma », « lu »…',
    'Des syllabes qui se ressemblent (ba, da, bo…)',
    'Petits mots à lire : moto, lune…',
    'Des mots qui se ressemblent',
  ],
  intro: 'Écoute bien, et touche la bonne lettre !',

  makeQuestion(level, ctx) {
    if (level >= 9) return wordQuestion(level, ctx)
    if (level >= 7) return syllableQuestion(level, ctx)
    const target = pickAvoiding(ALPHABET, ctx.recent)
    const lower = level >= 3
    const n = CHOICES[level - 1]
    const look = confusableWith(target, lower)
    let others
    if (level === 1) {
      others = sample(ALPHABET.filter((l) => l !== target && !look.includes(l)), n - 1)
    } else {
      const near = sample(look, Math.min(LOOKALIKES[level - 1], look.length))
      const rest = sample(ALPHABET.filter((l) => l !== target && !near.includes(l)), n - 1 - near.length)
      others = [...near, ...rest]
    }
    // Niveau 5 : chaque lettre est écrite au hasard en capitale ou en minuscule.
    const upper = new Set(level === 5 ? [target, ...others].filter(() => Math.random() < 0.5) : lower ? [] : ALPHABET)
    const show = (l) => (upper.has(l) ? l : l.toLowerCase())
    const name = LETTER_NAMES[target]
    return {
      key: target,
      kind: 'letter',
      listen: true,
      prompt: 'Trouve la lettre que tu entends',
      reveal: `Trouve la lettre <b class="font-letter text-3xl">${show(target)}</b>`,
      speech: `Trouve la lettre | ${name}.`,
      again: `La lettre | ${name}.`,
      choices: shuffle([target, ...others]).map((l) => ({ value: l, label: show(l), aria: `lettre ${l}` })),
      answer: target,
      afterHtml: `<div class="big-letter pop-in">${show(target)}</div>`,
      success: `C'est la lettre ${name} !`,
    }
  },
}

// Niveaux 7 et 8 : on entend une syllabe, on la lit parmi d'autres.
function syllableQuestion(level, ctx) {
  const s = pickAvoiding(SYLLABLES, ctx.recent)
  const others = level === 7 ? otherSyllables(s, 4) : otherSyllables(s, 5, 3)
  return {
    key: s,
    kind: 'syllable',
    listen: true,
    prompt: 'Trouve la syllabe que tu entends',
    reveal: `Trouve <b class="font-letter text-3xl">${s}</b>`,
    speech: `Trouve la syllabe | ${s}.`,
    again: `${s}.`,
    choices: shuffle([s, ...others]).map((x) => ({ value: x, label: x, aria: x })),
    answer: s,
    afterHtml: `<div class="big-letter pop-in">${s}</div>`,
    success: `Bravo, c'est la syllabe | ${s} !`,
  }
}

// Niveaux 9 et 10 : on entend un mot, on le lit parmi d'autres.
function wordQuestion(level, ctx) {
  const word = pickAvoiding(READ_WORDS, ctx.recent, (x) => x.w)
  const others = level === 9 ? otherWords(word, READ_WORDS, 4) : otherWords(word, READ_WORDS, 5, true)
  return {
    key: word.w,
    kind: 'word',
    listen: true,
    prompt: 'Trouve le mot que tu entends',
    reveal: `Trouve <b class="font-letter text-3xl">${word.w}</b>`,
    speech: `Trouve le mot | ${word.w}.`,
    again: `${word.w}.`,
    choices: shuffle([word, ...others]).map((x) => ({ value: x.w, label: x.w, aria: x.w })),
    answer: word.w,
    afterHtml: `<div class="picture"><span class="emoji-xl">${word.e}</span><span class="word pop-in">${word.w}</span></div>`,
    success: `Bravo, tu as lu le mot ${word.w} !`,
  }
}
