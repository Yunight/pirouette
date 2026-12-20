import { capitalize, numberChoices, pickAvoiding, range, sample, shuffle } from '../../lib/utils.js'
import { mountSequence, slots } from '../sequence.js'
import { CZ, cubes, cz, czRow, rodChoice, swatch, theRod } from './kit.js'

// Les réglettes de couleur : associer une couleur, une longueur et un nombre ;
// mesurer avec des cubes blancs ; comparer et ranger des longueurs.

/** Ranger des réglettes de la plus courte à la plus longue (ou l'inverse). */
function arrange(level, ctx, count, longFirst) {
  const ns = sample(range(1, 10), count)
  const order = [...ns].sort((a, b) => (longFirst ? b - a : a - b))
  const which = longFirst ? 'la plus longue' : 'la plus courte'
  return {
    type: 'custom',
    key: order.join('-'),
    answer: order.join('-'),
    prompt: longFirst ? 'Range les réglettes, <b>de la plus longue à la plus courte</b>' : 'Range les réglettes, <b>de la plus courte à la plus longue</b>',
    speech: `Range les réglettes. | Commence par ${which}.`,
    again: `Commence par ${which}.`,
    success: longFirst ? 'Bravo, les réglettes descendent comme un escalier !' : 'Bravo, les réglettes montent comme un escalier !',
    mount(zones, api) {
      zones.visual.innerHTML = `<div class="cz-zone cz-stairs">${slots(count, { cls: 'cz-step-slot', label: (i) => i + 1 })}</div>`
      mountSequence({
        zones,
        api,
        cls: 'seq-rods',
        cards: shuffle(ns).map((n) => ({ id: n, html: cz(n), aria: `La réglette ${CZ[n].n}` })),
        order,
        placed: (c) => cz(c.id),
        wrong: () => `Pas encore celle-là ! Cherche ${which} de celles qui restent.`,
      })
    },
  }
}

export default {
  id: 'reglettes',
  world: 'cuisenaire',
  title: 'Les réglettes de couleur',
  icon: '🟨',
  tile: 'tile-sun',
  levels: 10,
  skill: 'Associer une couleur, une longueur et un nombre (réglettes Cuisenaire), mesurer avec une unité, comparer et ranger jusqu’à 5 longueurs.',
  levelInfo: [
    'Les réglettes de 1 à 3, on dit la couleur',
    'Les réglettes de 1 à 5, on dit la couleur',
    'Combien de cubes blancs ?',
    'La plus longue, ou la plus courte ?',
    'Range 3 réglettes, de la plus courte à la plus longue',
    'Les réglettes de 1 à 10, sans dire la couleur',
    'Quel nombre pour cette réglette ? (sans les cubes)',
    'De quelle couleur est la réglette de 7 ?',
    'Range 5 réglettes',
    'Range 5 réglettes, de la plus longue à la plus courte',
  ],
  intro: 'Voici les réglettes : chaque couleur a sa longueur.',

  makeQuestion(level, ctx) {
    if (level === 5) return arrange(level, ctx, 3, false)
    if (level === 9) return arrange(level, ctx, 5, false)
    if (level === 10) return arrange(level, ctx, 5, true)

    if (level === 4) {
      const ns = sample(range(1, 10), 3)
      const longest = Math.random() < 0.5
      const answer = longest ? Math.max(...ns) : Math.min(...ns)
      return {
        key: ns.join('-'),
        kind: 'cz',
        prompt: longest ? 'Touche la réglette <b>la plus longue</b>' : 'Touche la réglette <b>la plus courte</b>',
        speech: longest ? 'Touche la réglette | la plus longue.' : 'Touche la réglette | la plus courte.',
        visual: '',
        choices: ns.map((n) => rodChoice(n)),
        answer,
        success: `C'est ${theRod(answer)} : elle est ${longest ? 'la plus longue' : 'la plus courte'} !`,
      }
    }

    const max = [3, 5, 10, 0, 0, 10, 10, 10][level - 1]
    const n = pickAvoiding(range(level === 3 ? 2 : 1, max), ctx.recent)

    if (level === 3) {
      return {
        key: n,
        kind: 'number',
        prompt: 'Combien de cubes blancs pour faire cette réglette ?',
        speech: 'On mesure la réglette avec des cubes blancs. | Combien de cubes ?',
        again: 'Combien de cubes blancs ?',
        visual: `<div class="cz-zone">${czRow(cz(n))}${czRow(cubes(n))}</div>`,
        choices: numberChoices(n, 4, 1, 10, 2).map((v) => ({ value: v, label: String(v) })),
        answer: n,
        success: `${capitalize(theRod(n))} est longue comme ${n} cubes blancs : c'est la réglette de ${n} !`,
      }
    }

    if (level === 7) {
      return {
        key: n,
        kind: 'number',
        prompt: 'Quel nombre pour cette réglette ?',
        speech: 'Regarde bien sa couleur et sa longueur. | Quel nombre est-ce ?',
        again: 'Quel nombre pour cette réglette ?',
        visual: `<div class="cz-zone">${czRow(cz(n))}</div>`,
        afterHtml: `<div class="cz-zone">${czRow(cz(n))}${czRow(cubes(n))}</div>`,
        choices: numberChoices(n, 4, 1, 10, 2).map((v) => ({ value: v, label: String(v) })),
        answer: n,
        success: `C'est ${theRod(n)}, la réglette de ${n} !`,
      }
    }

    if (level === 8) {
      return {
        key: n,
        kind: 'swatch',
        prompt: `De quelle couleur est la réglette de <b>${n}</b> ?`,
        speech: `De quelle couleur est la réglette de | ${n} ?`,
        again: `La réglette de ${n}.`,
        visual: '',
        afterHtml: `<div class="cz-zone">${czRow(cz(n))}</div>`,
        choices: shuffle([n, ...sample(range(1, 10).filter((v) => v !== n), 3)]).map(swatch),
        answer: n,
        success: `La réglette de ${n} est ${CZ[n].n} !`,
      }
    }

    // Niveaux 1, 2 et 6 : touche la réglette de n.
    const sayColor = level <= 2
    const others = level === 6 ? numberChoices(n, 4, 1, 10, 2) : shuffle(range(1, max)).filter((v) => v !== n).slice(0, 2).concat(n)
    return {
      key: n,
      kind: 'cz',
      prompt: `Touche la réglette de <b class="text-primary">${n}</b>`,
      speech: sayColor ? `Touche la réglette de | ${n}. | C'est ${theRod(n)}.` : `Touche la réglette de | ${n}.`,
      again: `La réglette de | ${n}.`,
      visual: '',
      choices: shuffle(others).map((v) => rodChoice(v)),
      answer: n,
      success: sayColor ? `Oui ! La réglette de ${n}, c'est ${theRod(n)}.` : `Oui ! ${capitalize(theRod(n))}, c'est la réglette de ${n}.`,
    }
  },
}
