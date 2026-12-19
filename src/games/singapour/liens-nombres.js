import { OBJECTS } from '../../data/objects.js'
import { numberChoices, pick, rand, sample, shuffle } from '../../lib/utils.js'
import { numberBond } from './visuels.js'

/** Coupe un nombre en k parties d'au moins 1. */
function split(whole, k) {
  const parts = []
  let left = whole
  for (let i = k; i > 1; i--) {
    const p = rand(1, left - (i - 1))
    parts.push(p)
    left -= p
  }
  parts.push(left)
  return parts
}

export default {
  id: 'liens-nombres',
  world: 'singapour',
  title: 'Le tout et les parties',
  icon: '🔗',
  tile: 'tile-violet',
  levels: 10,
  skill: 'Composer et décomposer les nombres (le « lien des nombres » de la méthode de Singapour) : 7, c’est 4 et 3.',
  levelInfo: [
    'Trouver le tout, avec des objets (jusqu’à 5)',
    'Trouver une partie, avec des objets (jusqu’à 5)',
    'Avec les nombres (jusqu’à 10)',
    'Les amis de 10 : 10, c’est 7 et… ?',
    'Trois parties (jusqu’à 10)',
    'Jusqu’à 20',
    'Dix et encore : 14, c’est 10 et… ?',
    'Trois parties (jusqu’à 15)',
    'Les amis de 20 : 20, c’est 13 et… ?',
    'Quelles parties font le tout ? (jusqu’à 20)',
  ],
  intro: 'En haut, le tout. En bas, ses parties.',

  makeQuestion(level, ctx) {
    if (level === 10) return pickParts(ctx)
    const three = level === 5 || level === 8
    let whole
    let parts
    let missing
    let guard = 0
    do {
      whole =
        level <= 2 ? rand(2, 5) : level === 4 ? 10 : level === 9 ? 20 : level === 6 || level === 7 ? rand(11, 19) : rand(three ? 4 : 3, level === 8 ? 15 : 10)
      parts = level === 7 ? [10, whole - 10] : split(whole, three ? 3 : 2)
      missing =
        level === 1 ? 'whole' : (level === 3 || level === 6) && Math.random() < 0.3 ? 'whole' : level === 7 ? 1 : rand(0, parts.length - 1)
    } while (guard++ < 50 && ctx.recent.includes(`${whole}:${parts.join('-')}:${missing}`))
    const answer = missing === 'whole' ? whole : parts[missing]
    const obj = level <= 2 ? pick(OBJECTS) : null
    const known = parts.filter((_, i) => i !== missing)

    return {
      key: `${whole}:${parts.join('-')}:${missing}`,
      kind: 'number',
      prompt: missing === 'whole' ? 'Combien fait le tout ?' : 'Combien vaut la partie cachée ?',
      speech:
        missing === 'whole'
          ? `Une partie, c'est ${parts[0]}. L'autre partie, c'est ${parts[1]}. | Combien fait le tout ?`
          : `Le tout, c'est ${whole}. ${known.length === 1 ? `Une partie, c'est ${known[0]}.` : `Il y a ${known[0]} et ${known[1]}.`} | Combien vaut la partie cachée ?`,
      again: missing === 'whole' ? 'Combien en tout ?' : 'Combien dans la partie cachée ?',
      visual: `<div class="bond-zone">${numberBond({ whole, parts, missing, e: obj?.e })}</div>`,
      afterHtml: `<div class="bond-zone">${numberBond({ whole, parts, missing: null })}</div>`,
      choices: numberChoices(answer, level >= 3 ? 4 : 3, 1, level >= 6 ? 20 : 10, 2).map((v) => ({ value: v, label: String(v) })),
      answer,
      success: `${whole}, c'est ${parts.join(' et ')} !`,
    }
  },
}

// Niveau 10 : on voit le tout, on choisit les deux parties qui vont avec.
function pickParts(ctx) {
  let whole
  let guard = 0
  do whole = rand(8, 20)
  while (guard++ < 20 && ctx.recent.includes(`paires${whole}`))
  const [a, b] = split(whole, 2)
  // Les pièges : des parties qui font un de plus, ou un de moins.
  const wrong = []
  for (let i = 0; i < 20 && wrong.length < 3; i++) {
    const total = whole + pick([-2, -1, 1, 2])
    if (total < 2) continue
    const [x, y] = split(total, 2)
    if (!wrong.some(([p, q]) => p === x && q === y)) wrong.push([x, y])
  }
  const pairs = shuffle([[a, b], ...sample(wrong, 3)])
  return {
    key: `paires${whole}`,
    kind: 'word',
    prompt: `Quelles parties font <b>${whole}</b> ?`,
    speech: `Le tout, c'est ${whole}. | Quelles parties vont avec ?`,
    again: `Quelles parties font ${whole} ?`,
    visual: `<div class="bond-zone">${numberBond({ whole, parts: [a, b], missing: 'parts' })}</div>`,
    afterHtml: `<div class="bond-zone">${numberBond({ whole, parts: [a, b], missing: null })}</div>`,
    choices: pairs.map(([x, y]) => ({ value: `${x}+${y}`, label: `${x} et ${y}` })),
    answer: `${a}+${b}`,
    success: `${whole}, c'est ${a} et ${b} !`,
  }
}
