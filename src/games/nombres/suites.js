import { pick, rand, range, sample, shuffle } from '../../lib/utils.js'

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
  6: ['ABC', 'AABB', 'ABCC', 'ABAC'],
  7: ['ABC', 'AAB', 'ABB', 'AABB'],
  8: ['AB', 'ABC', 'AABB', 'ABB'],
  10: ['AABBCC', 'ABCDD', 'AABBCD', 'ABCCBA', 'ABCD'],
}

// Longueur de la suite affichée, pour chaque niveau.
const LENGTHS = [[5, 6], [6, 8], [8, 9], [9, 10], [10, 11], [8, 9], [6, 8], [6, 8], [3, 4], [10, 11]]

// f : le mot est féminin (« une étoile de plus »).
const GROW = [
  { e: '⭐', f: true },
  { e: '🍎', f: true },
  { e: '🔵', f: false },
  { e: '🌸', f: true },
  { e: '🐟', f: false },
]

export default {
  id: 'suites',
  world: 'nombres',
  title: 'Les suites logiques',
  icon: '🎨',
  tile: 'tile-sun',
  levels: 10,
  skill: 'Repérer la règle d’une suite (un algorithme), la continuer et la compléter.',
  levelInfo: [
    'Rythme à 2 (rouge, bleu, rouge…)',
    'Rythme à 3',
    'Rythme à 4',
    'Rythme à 4 ou 5, 4 choix',
    'Rythme à 5 ou 6, 4 choix',
    'Une case manque au milieu',
    'Les deux suivants',
    'Des nombres en rythme : 1, 2, 3, 1, 2, 3…',
    'Une suite qui grandit : ⭐, ⭐⭐, ⭐⭐⭐…',
    'Rythme à 4, 5 ou 6, une case manque au milieu',
  ],
  intro: 'Trouve ce qui vient après dans la suite !',

  makeQuestion(level) {
    if (level === 9) return growing()
    const numbers = level === 8
    const set = numbers ? sample(range(1, 9), 4) : shuffle(pick(SETS))
    const pat = pick(PATTERNS[level])
    const p = pat.length
    const [lo, hi] = LENGTHS[level - 1]
    const len = rand(lo, hi)
    const two = level === 7
    const seq = Array.from({ length: len + 2 }, (_, i) => set['ABCD'.indexOf(pat[i % p])])
    // Niveaux 6 et 10 : la case vide est au milieu, après au moins une fois la règle en entier.
    const middle = level === 6 || level === 10
    const miss = middle ? rand(p, len - 2) : len
    const shown = seq.slice(0, len)
    const answer = two ? `${seq[len]}${seq[len + 1]}` : seq[miss]
    const cells = (filled) => {
      const out = shown.map((x, i) =>
        i === miss && middle
          ? filled
            ? `<span class="cell cell-found pop-in">${x}</span>`
            : '<span class="cell cell-missing">?</span>'
          : `<span class="cell">${x}</span>`,
      )
      if (!middle) {
        const next = two ? [seq[len], seq[len + 1]] : [seq[len]]
        out.push(...next.map((x) => (filled ? `<span class="cell cell-found pop-in">${x}</span>` : '<span class="cell cell-missing">?</span>')))
      }
      return `<div class="pattern ${out.length > 9 ? 'pattern-long' : ''}">${out.join('')}</div>`
    }

    let values
    if (two) {
      // Le piège : les deux bons, mais dans le mauvais ordre.
      const pairs = set.flatMap((a) => set.map((b) => `${a}${b}`)).filter((x) => x !== answer)
      const flipped = `${seq[len + 1]}${seq[len]}`
      const traps = flipped !== answer ? [flipped, ...sample(pairs.filter((x) => x !== flipped), 2)] : sample(pairs, 3)
      values = shuffle([answer, ...traps])
    } else {
      values = shuffle([answer, ...sample(set.filter((x) => x !== answer), level >= 4 ? 3 : 2)])
    }

    return {
      key: pat + set[0],
      kind: numbers ? 'number' : 'emoji',
      prompt: middle ? 'Qu’est-ce qui manque dans la suite ?' : two ? 'Quels sont les deux suivants ?' : 'Qu’est-ce qui vient après ?',
      speech: middle
        ? 'Regarde bien la suite. | Qu’est-ce qui manque ?'
        : two
          ? 'Regarde bien la suite. | Quels sont les deux suivants ?'
          : numbers
            ? `Écoute la suite : | ${shown.join(', ')}. | Qu’est-ce qui vient après ?`
            : 'Regarde bien la suite. Qu’est-ce qui vient après ?',
      visual: cells(false),
      afterHtml: cells(true),
      // Les deux suivants se lisent de gauche à droite, comme la suite.
      choices: values.map((v) => ({ value: v, label: two ? `<span class="emoji-pair">${v}</span>` : String(v) })),
      answer,
      success: 'Tu as trouvé la suite !',
    }
  },
}

// Niveau 9 : chaque case a un objet de plus que la précédente.
function growing() {
  const { e, f } = pick(GROW)
  const step = pick([1, 1, 2])
  const start = step === 2 ? 1 : rand(1, 2)
  const count = 3
  const terms = Array.from({ length: count }, (_, i) => start + i * step)
  const answer = start + count * step
  const pile = (k) => `<span class="objs objs-group objs-sm cell-grow">${Array(k).fill(`<span class="obj-static">${e}</span>`).join('')}</span>`
  const row = (filled) =>
    `<div class="pattern pattern-grow">${terms.map((k) => `<span class="cell">${pile(k)}</span>`).join('')}${
      filled ? `<span class="cell cell-found pop-in">${pile(answer)}</span>` : '<span class="cell cell-missing">?</span>'
    }</div>`
  const values = [answer, answer - 1, answer + 1, answer + step + 1].filter((v, i, all) => v > 0 && all.indexOf(v) === i)
  return {
    key: `grow${start}-${step}`,
    kind: 'group',
    prompt: 'La suite grandit ! Qu’est-ce qui vient après ?',
    speech: `Regarde : à chaque fois, il y en a ${step === 1 ? (f ? 'une' : 'un') : 'deux'} de plus. | Qu’est-ce qui vient après ?`,
    visual: row(false),
    afterHtml: row(true),
    choices: shuffle(values).map((v) => ({ value: v, label: pile(v), aria: String(v) })),
    answer,
    success: `${[...terms, answer].join(', ')} ! La suite grandit de ${step} à chaque fois.`,
  }
}
