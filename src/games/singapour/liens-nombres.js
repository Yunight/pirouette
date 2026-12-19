import { OBJECTS } from '../../data/objects.js'
import { numberChoices, pick, rand } from '../../lib/utils.js'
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
  levels: 5,
  skill: 'Composer et décomposer les nombres (le « lien des nombres » de la méthode de Singapour) : 7, c’est 4 et 3.',
  levelInfo: [
    'Trouver le tout, avec des objets (jusqu’à 5)',
    'Trouver une partie, avec des objets (jusqu’à 5)',
    'Avec les nombres (jusqu’à 10)',
    'Les amis de 10 : 10, c’est 7 et… ?',
    'Trois parties (jusqu’à 10)',
  ],
  intro: 'En haut, le tout. En bas, ses parties.',

  makeQuestion(level, ctx) {
    const three = level === 5
    let whole
    let parts
    let missing
    let guard = 0
    do {
      whole = level <= 2 ? rand(2, 5) : level === 4 ? 10 : rand(three ? 4 : 3, 10)
      parts = split(whole, three ? 3 : 2)
      missing = level === 1 ? 'whole' : level === 3 && Math.random() < 0.3 ? 'whole' : rand(0, parts.length - 1)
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
      choices: numberChoices(answer, level >= 3 ? 4 : 3, 1, 10, 2).map((v) => ({ value: v, label: String(v) })),
      answer,
      success: `${whole}, c'est ${parts.join(' et ')} !`,
    }
  },
}
