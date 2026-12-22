import { numberChoices, pickAvoiding, range, sample, shuffle } from '../../lib/utils.js'

// Le tableau des nombres de Kumon : les nombres rangés par lignes de dix.
// On retrouve un nombre caché grâce à ses voisins, puis grâce à sa colonne (13, 23, 33…).

/**
 * Le tableau : values (les nombres, dans l'ordre d'affichage), cols (par ligne),
 * q (le nombre caché), blanks (d'autres cases vides).
 */
export function board(values, { cols = 10, q, blanks = [] }) {
  const rows = Math.ceil(values.length / cols)
  return `<div class="k-board k-rows-${rows}" style="--cols:${cols}" role="img" aria-label="Le tableau des nombres">${values
    .map((v) => {
      if (v === q) return '<span class="k-box is-q">?</span>'
      if (blanks.includes(v)) return '<span class="k-box is-blank"></span>'
      return `<span class="k-box">${v}</span>`
    })
    .join('')}</div>`
}

// Pour chaque niveau : les nombres du tableau, le plus petit et le plus grand nombre à trouver (q),
// et combien d'autres cases sont vides (blanks).
const LEVELS = [
  { values: range(1, 10), q: [2, 10] },
  { values: range(1, 10), q: [2, 9], blanks: 2, near: true },
  { values: range(1, 20), q: [2, 20] },
  { values: range(1, 30), q: [2, 30] },
  { values: range(1, 10).reverse(), q: [1, 9], back: true },
  { values: range(1, 10).map((v) => 2 * v), q: [4, 20], by2: true },
  { values: range(1, 30), q: [2, 30], blanks: 5 },
  { values: range(1, 50), q: [2, 50], blanks: 8 },
  { values: range(1, 50), q: [12, 49], column: true },
  { values: range(1, 100), q: [12, 99], column: true, blanks: 10 },
]

export default {
  id: 'tableau-nombres',
  world: 'kumon',
  title: 'Le tableau des nombres',
  icon: '🔢',
  tile: 'tile-mint',
  levels: 10,
  skill: 'Dire la suite des nombres jusqu’à 30 (puis 100), à rebours depuis 10, de 2 en 2 jusqu’à 20, et se repérer dans le tableau des nombres.',
  levelInfo: [
    'La bande de 1 à 10 : un nombre caché',
    'De 1 à 10 : d’autres cases sont vides autour',
    'Le tableau jusqu’à 20',
    'Le tableau jusqu’à 30',
    'À rebours, de 10 à 1',
    'De 2 en 2, jusqu’à 20',
    'Jusqu’à 30, avec des cases vides',
    'Le tableau jusqu’à 50',
    'Les colonnes : juste en dessous, 10 de plus',
    'Le tableau jusqu’à 100',
  ],
  intro: 'Voici le tableau des nombres. Un nombre se cache !',

  makeQuestion(level, ctx) {
    const cfg = LEVELS[level - 1]
    const pool = cfg.values.filter((v) => v >= cfg.q[0] && v <= cfg.q[1] && (!cfg.column || v % 10 !== 0))
    const q = pickAvoiding(pool, ctx.recent)
    const idx = cfg.values.indexOf(q)
    let blanks = []
    if (cfg.column) {
      // Les voisins sont cachés : il faut regarder au-dessus ou en dessous.
      blanks = [q - 1, q + 1, ...sample(cfg.values.filter((v) => Math.abs(v - q) > 1 && v % 10 !== q % 10), cfg.blanks ?? 0)]
    } else if (cfg.blanks) {
      const far = cfg.values.filter((v, i) => Math.abs(i - idx) > (cfg.near ? 1 : 0) && v !== q)
      // Au niveau 2, une case vide juste à côté : il faut compter depuis plus loin.
      blanks = cfg.near ? [cfg.values[idx + (Math.random() < 0.5 ? -1 : 1)], ...sample(far, cfg.blanks - 1)] : sample(far, cfg.blanks)
    }
    const max = Math.max(...cfg.values)
    // Les pièges : un de plus ou de moins, 10 de plus ou de moins (la colonne), 2 de plus ou de moins (de 2 en 2).
    const near = cfg.column ? [q + 10, q - 10, q + 1, q - 1] : cfg.by2 ? [q - 4, q - 2, q + 2, q + 4] : null
    const choices = near
      ? [q, ...sample(near.filter((v) => v >= 1 && v <= max), 3)]
      : numberChoices(q, level >= 3 ? 4 : 3, 1, max, 2)
    const before = cfg.values[idx - 1]
    const after = cfg.values[idx + 1]
    return {
      key: q,
      kind: 'number',
      prompt: cfg.values.length > 10 ? 'Quel nombre se cache dans la case <b>?</b>' : 'Quel nombre manque dans la bande ?',
      speech: cfg.back
        ? 'On compte à rebours : 10, 9, 8… | Quel nombre manque ?'
        : cfg.by2
          ? 'On compte de 2 en 2 : 2, 4, 6… | Quel nombre manque ?'
          : cfg.column
            ? 'Regarde la colonne : au-dessus et en dessous. | Quel nombre se cache ?'
            : cfg.values.length > 10
              ? 'Quel nombre se cache dans la case jaune ?'
              : 'Quel nombre manque dans la bande ?',
      again: 'Quel nombre se cache ?',
      visual: board(cfg.values, { q, blanks }),
      afterHtml: board(cfg.values, { blanks }),
      choices: shuffle(choices).map((v) => ({ value: v, label: String(v) })),
      answer: q,
      success: cfg.column
        ? `Oui ! ${q}, c'est 10 de plus que ${q - 10}.`
        : before !== undefined && after !== undefined
          ? cfg.back
            ? `${before}, ${q}, ${after} : on compte à rebours !`
            : `${before}, ${q}, ${after} !`
          : `Oui, c'est ${q} !`,
    }
  },
}
