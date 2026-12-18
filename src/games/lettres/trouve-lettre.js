import { ALPHABET, LETTER_NAMES, confusableWith } from '../../data/letters.js'
import { pickAvoiding, sample, shuffle } from '../../lib/utils.js'

export default {
  id: 'trouve-lettre',
  world: 'lettres',
  title: 'Trouve la lettre',
  icon: '🔍',
  tile: 'tile-sky',
  levels: 3,
  skill: "Reconnaître une lettre à partir de son nom : capitales d'imprimerie, puis écriture script.",
  levelInfo: ['3 capitales bien différentes', '4 capitales qui se ressemblent', '4 lettres minuscules (script)'],
  intro: 'Écoute bien, et touche la bonne lettre !',

  makeQuestion(level, ctx) {
    const target = pickAvoiding(ALPHABET, ctx.recent)
    const lower = level === 3
    const n = level === 1 ? 3 : 4
    const look = confusableWith(target, lower)
    let others
    if (level === 1) {
      others = sample(ALPHABET.filter((l) => l !== target && !look.includes(l)), n - 1)
    } else {
      const near = sample(look, Math.min(2, look.length))
      const rest = sample(ALPHABET.filter((l) => l !== target && !near.includes(l)), n - 1 - near.length)
      others = [...near, ...rest]
    }
    const show = (l) => (lower ? l.toLowerCase() : l)
    const name = LETTER_NAMES[target]
    return {
      key: target,
      kind: 'letter',
      listen: true,
      prompt: 'Trouve la lettre que tu entends',
      reveal: `Trouve la lettre <b class="font-letter text-3xl">${show(target)}</b>`,
      speech: `Trouve la lettre ${name}.`,
      again: `La lettre ${name}.`,
      choices: shuffle([target, ...others]).map((l) => ({ value: l, label: show(l), aria: `lettre ${l}` })),
      answer: target,
      afterHtml: `<div class="big-letter pop-in">${show(target)}</div>`,
      success: `C'est la lettre ${name} !`,
    }
  },
}
