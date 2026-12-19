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

export const PATTERNS = {
  1: ['AB'],
  2: ['AAB', 'ABB', 'ABC'],
  3: ['AABB', 'ABCC', 'AABC', 'ABAC'],
  4: ['ABCD', 'AABBC', 'ABBCC', 'AABCD'],
  5: ['AABBCC', 'ABCDD', 'AABBCD', 'ABCCBA'],
}

export default {
  id: 'suites',
  world: 'nombres',
  title: 'Les suites logiques',
  icon: '🎨',
  tile: 'tile-sun',
  levels: 5,
  skill: 'Repérer la règle d’une suite (un algorithme) et la continuer.',
  levelInfo: ['Rythme à 2 (rouge, bleu, rouge…)', 'Rythme à 3', 'Rythme à 4', 'Rythme à 4 ou 5, 4 choix', 'Rythme à 5 ou 6, 4 choix'],
  intro: 'Trouve ce qui vient après dans la suite !',

  makeQuestion(level) {
    const set = shuffle(pick(SETS))
    const pat = pick(PATTERNS[level])
    const p = pat.length
    const len = [rand(5, 6), rand(6, 8), rand(8, 9), rand(9, 10), rand(10, 11)][level - 1]
    const seq = Array.from({ length: len + 1 }, (_, i) => set['ABCD'.indexOf(pat[i % p])])
    const shown = seq.slice(0, len)
    const answer = seq[len]
    const row = (filled) =>
      `<div class="pattern ${len > 9 ? 'pattern-long' : ''}">${shown.map((x) => `<span class="cell">${x}</span>`).join('')}${
        filled ? `<span class="cell cell-found pop-in">${answer}</span>` : '<span class="cell cell-missing">?</span>'
      }</div>`
    return {
      key: pat + set[0],
      kind: 'emoji',
      prompt: 'Qu’est-ce qui vient après ?',
      speech: 'Regarde bien la suite. Qu’est-ce qui vient après ?',
      visual: row(false),
      afterHtml: row(true),
      choices: shuffle([answer, ...sample(set.filter((x) => x !== answer), level >= 4 ? 3 : 2)]).map((v) => ({ value: v, label: v })),
      answer,
      success: 'Tu as trouvé la suite !',
    }
  },
}
