import { pick, rand, sample, shuffle } from '../../lib/utils.js'

const SETS = [
  ['🔴', '🔵', '🟡', '🟢'],
  ['🍎', '🍌', '🍇', '🍊'],
  ['🐶', '🐱', '🐰', '🐻'],
  ['⭐', '🌙', '☀️', '☁️'],
  ['🟥', '🟦', '🟨', '🟩'],
  ['🚗', '🚲', '🚂', '✈️'],
  ['🌸', '🍀', '🍄', '🌻'],
]

export const PATTERNS = { 1: ['AB'], 2: ['AAB', 'ABB', 'ABC'], 3: ['AABB', 'ABCC', 'AABC', 'ABAC'] }

export default {
  id: 'suites',
  world: 'nombres',
  title: 'Les suites logiques',
  icon: '🎨',
  tile: 'tile-sun',
  levels: 3,
  skill: 'Repérer la règle d’une suite (un algorithme) et la continuer.',
  levelInfo: ['Rythme à 2 (rouge, bleu, rouge…)', 'Rythme à 3', 'Rythme à 4'],
  intro: 'Trouve ce qui vient après dans la suite !',

  makeQuestion(level) {
    const set = shuffle(pick(SETS))
    const pat = pick(PATTERNS[level])
    const p = pat.length
    const len = level === 1 ? rand(5, 6) : level === 2 ? rand(6, 8) : rand(8, 9)
    const seq = Array.from({ length: len + 1 }, (_, i) => set['ABCD'.indexOf(pat[i % p])])
    const shown = seq.slice(0, len)
    const answer = seq[len]
    const row = (filled) =>
      `<div class="pattern">${shown.map((x) => `<span class="cell">${x}</span>`).join('')}${
        filled ? `<span class="cell cell-found pop-in">${answer}</span>` : '<span class="cell cell-missing">?</span>'
      }</div>`
    return {
      key: pat + set[0],
      kind: 'emoji',
      prompt: 'Qu’est-ce qui vient après ?',
      speech: 'Regarde bien la suite. Qu’est-ce qui vient après ?',
      visual: row(false),
      afterHtml: row(true),
      choices: shuffle([answer, ...sample(set.filter((x) => x !== answer), 2)]).map((v) => ({ value: v, label: v })),
      answer,
      success: 'Tu as trouvé la suite !',
    }
  },
}
