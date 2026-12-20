import { numberChoices, pick, pickAvoiding, range, sample, shuffle } from '../../lib/utils.js'
import { CZ, cz, czRow, czSlot, rodChoice, theRod } from './kit.js'

// L'escalier des réglettes : chaque marche a un cube de plus que la précédente (la suite des nombres).
// Puis le rang : la 3e réglette d'un train, en partant de la locomotive.

export const ORDINALS = ['première', 'deuxième', 'troisième', 'quatrième', 'cinquième']

/** Un escalier : une réglette par marche ; q : la marche qui manque ; blank : une autre marche vide. */
function stairs(ns, { q, blank, grey = false }) {
  return `<div class="cz-zone cz-stairs ${grey ? 'cz-grey' : ''}">${ns
    .map((n) => czRow(n === q ? czSlot(n) : n === blank ? '<span class="cz-slot cz-slot-blank" style="--n:' + n + '"></span>' : cz(n)))
    .join('')}</div>`
}

/** Un train de réglettes derrière la locomotive : on y cherche une place (1re, 2e…). */
const train = (ns) => `<div class="cz-zone"><div class="cz-row cz-train"><span class="cz-loco" aria-hidden="true">🚂</span>${ns.map((n) => cz(n)).join('')}</div></div>`

export default {
  id: 'escalier',
  world: 'cuisenaire',
  title: "L'escalier",
  icon: '🪜',
  tile: 'tile-violet',
  levels: 10,
  skill: 'Comprendre la suite des nombres (un de plus à chaque marche), à l’endroit, à rebours et de 2 en 2, et repérer un rang (la 3e réglette).',
  levelInfo: [
    'L’escalier de 1 à 5 : quelle marche manque ?',
    'L’escalier de 1 à 10 : quelle marche manque ?',
    'La réglette qui a un cube de plus',
    'La réglette qui a un cube de moins',
    'Touche la 3e réglette du train',
    'L’escalier à l’envers, de 10 à 1',
    'À quelle place est la réglette bleue ?',
    'L’escalier de 2 en 2 : 2, 4, 6, 8, 10',
    'Deux marches vides : laquelle va dans le « ? »',
    'L’escalier tout gris : seulement les longueurs',
  ],
  intro: 'Voici l’escalier : chaque marche a un cube de plus.',

  makeQuestion(level, ctx) {
    // Niveaux 3 et 4 : un cube de plus, un cube de moins.
    if (level === 3 || level === 4) {
      const more = level === 3
      const n = pickAvoiding(more ? range(1, 9) : range(2, 10), ctx.recent)
      const answer = more ? n + 1 : n - 1
      return {
        key: n,
        kind: 'cz',
        prompt: `Quelle réglette a <b>un cube ${more ? 'de plus' : 'de moins'}</b> que ${theRod(n)} ?`,
        speech: `Voici ${theRod(n)}. | Quelle réglette a un cube ${more ? 'de plus' : 'de moins'} ?`,
        again: `Un cube ${more ? 'de plus' : 'de moins'}.`,
        visual: `<div class="cz-zone">${czRow(cz(n) + (more ? '<span class="cz-cube-plus" aria-hidden="true">+</span>' : ''))}</div>`,
        afterHtml: `<div class="cz-zone">${czRow(cz(n))}${czRow(cz(answer))}</div>`,
        choices: shuffle([answer, ...sample([n, more ? n + 2 : n - 2, more ? n - 1 : n + 1].filter((v) => v >= 1 && v <= 10), 2)]).map((v) => rodChoice(v)),
        answer,
        success: more ? `${theRod(n)} et un cube : c'est ${theRod(answer)}, la réglette de ${answer} !` : `Un cube de moins que ${n}, c'est ${answer} : ${theRod(answer)} !`,
      }
    }

    // Niveaux 5 et 7 : le rang dans un train.
    if (level === 5 || level === 7) {
      const ns = sample(range(1, 6), 5)
      if (level === 5) {
        const pos = rand1to(5)
        return {
          key: `r${pos}-${ns.join('')}`,
          kind: 'cz-place',
          prompt: `Touche la <b>${ORDINALS[pos - 1]}</b> réglette après la locomotive`,
          speech: `Touche la | ${ORDINALS[pos - 1]} | réglette, en partant de la locomotive.`,
          again: `La ${ORDINALS[pos - 1]} réglette.`,
          visual: '',
          choices: ns.map((n, i) => ({ value: i + 1, label: cz(n), aria: `La réglette ${CZ[n].n}` })),
          // La locomotive ouvre le train de réponses : on compte les réglettes à partir d'elle.
          onMount: (zones) =>
            zones.choices.querySelector('.choices')?.insertAdjacentHTML('afterbegin', '<span class="cz-loco-start" aria-hidden="true">🚂</span>'),
          answer: pos,
          success: `Oui, ${theRod(ns[pos - 1])} est la ${ORDINALS[pos - 1]} !`,
        }
      }
      const pos = rand1to(5)
      const n = ns[pos - 1]
      return {
        key: `p${pos}-${ns.join('')}`,
        kind: 'number',
        prompt: `À quelle place est ${theRod(n)} ?`,
        speech: `Dans ce train, | à quelle place est ${theRod(n)} ? | Compte à partir de la locomotive.`,
        again: `La place de ${theRod(n)}.`,
        visual: train(ns),
        choices: numberChoices(pos, 4, 1, 5, 2).map((v) => ({ value: v, label: String(v) })),
        answer: pos,
        success: `${theRod(n)} est la ${ORDINALS[pos - 1]} réglette du train !`,
      }
    }

    // Les escaliers.
    const ns = level === 1 ? range(1, 5) : level === 6 ? range(1, 10).reverse() : level === 8 ? [2, 4, 6, 8, 10] : range(1, 10)
    const q = pickAvoiding(ns.slice(level === 8 ? 0 : 1), ctx.recent)
    const blank = level === 9 ? pick(ns.filter((v) => Math.abs(v - q) > 1)) : undefined
    const step = level === 8 ? 2 : 1
    const near = [q - step, q + step, q - 2 * step, q + 2 * step].filter((v) => ns.includes(v) || (v >= 1 && v <= 10 && step === 1))
    return {
      key: q,
      kind: 'cz',
      prompt: level === 9 ? 'Quelle réglette va dans la marche <b>?</b>' : 'Quelle marche manque ?',
      speech:
        level === 6
          ? "L'escalier descend : 10, 9, 8… | Quelle marche manque ?"
          : level === 8
            ? "L'escalier monte de 2 en 2. | Quelle marche manque ?"
            : level === 10
              ? 'Toutes les réglettes sont grises ! | Quelle marche manque ?'
              : level === 9
                ? 'Deux marches sont vides. | Quelle réglette va dans la marche du point d’interrogation ?'
                : "Regarde l'escalier. | Quelle marche manque ?",
      again: 'Quelle marche manque ?',
      visual: stairs(ns, { q, blank, grey: level === 10 }),
      afterHtml: stairs(ns, { blank, grey: level === 10 }),
      choices: shuffle([q, ...sample([...new Set(near)], level >= 2 ? 3 : 2)]).map((v) => rodChoice(v, level === 10 ? 'cz-grey' : '')),
      answer: q,
      success: level === 8 ? `C'est ${theRod(q)}, la réglette de ${q} : de 2 en 2 !` : `C'est ${theRod(q)}, la marche de ${q} !`,
    }
  },
}

const rand1to = (n) => 1 + Math.floor(Math.random() * n)
