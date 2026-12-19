import { ALPHABET, LETTER_NAMES, confusableWith } from '../../data/letters.js'
import { pickAvoiding, sample, shuffle } from '../../lib/utils.js'

// Nombre de lettres proposées et de lettres « pièges » qui ressemblent à la bonne, par niveau.
const CHOICES = [3, 4, 4, 5, 6]
const LOOKALIKES = [0, 2, 2, 3, 3]

export default {
  id: 'trouve-lettre',
  world: 'lettres',
  title: 'Trouve la lettre',
  icon: '🔍',
  tile: 'tile-sky',
  levels: 5,
  skill: "Reconnaître une lettre à partir de son nom : capitales d'imprimerie, puis écriture script.",
  levelInfo: [
    '3 capitales bien différentes',
    '4 capitales qui se ressemblent',
    '4 lettres minuscules (script)',
    '5 minuscules qui se ressemblent (b, d, p, q…)',
    '6 lettres, capitales et minuscules mélangées',
  ],
  intro: 'Écoute bien, et touche la bonne lettre !',

  makeQuestion(level, ctx) {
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
