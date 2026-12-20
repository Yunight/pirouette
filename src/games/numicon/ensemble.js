import { numberChoices, rand } from '../../lib/utils.js'
import { outline, plate, plateChoice } from './kit.js'

// Deux plaques ensemble : on les colle pour faire un plus grand nombre (composer),
// on cherche celle qui complète une forme (décomposer), on voit les doubles et les amis de 10.

const numbers = (answer, count, min, max) => numberChoices(answer, count, min, max, 2).map((v) => ({ value: v, label: String(v) }))
const row = (...plates) => `<div class="np-zone np-zone-row">${plates.join('<span class="np-plus" aria-hidden="true">+</span>')}</div>`

/** Deux (ou trois) nombres dont le total va de min à max, pas joués juste avant. */
function terms(ctx, count, min, max, key) {
  let ts
  let guard = 0
  do {
    const total = rand(min, max)
    const a = rand(1, total - count + 1)
    ts = count === 2 ? [a, total - a] : (() => {
      const b = rand(1, total - a - 1)
      return [a, b, total - a - b]
    })()
  } while (guard++ < 30 && ctx.recent.includes(key(ts)))
  return ts
}

export default {
  id: 'plaques-ensemble',
  world: 'numicon',
  title: 'Deux plaques ensemble',
  icon: '🧩',
  tile: 'tile-teal',
  levels: 10,
  skill: 'Composer et décomposer les nombres jusqu’à 10 en assemblant des plaques, les doubles, les amis de 10, puis de 11 à 20.',
  levelInfo: [
    'Deux plaques : combien en tout ? (jusqu’à 5)',
    'Deux plaques : combien en tout ? (jusqu’à 10)',
    'Quelle plaque complète la forme ?',
    'Les doubles : deux plaques pareilles',
    'Faire 10 : quelle plaque complète ?',
    'Deux plaques : laquelle fait pareil à elle toute seule ?',
    'Trois plaques : combien en tout ?',
    'Sans la forme : 6 et combien font 9 ?',
    'La plaque de 10 et une autre : de 11 à 20',
    'Les grands doubles : 6 + 6, 7 + 7…',
  ],
  intro: 'On peut coller les plaques pour faire des nombres plus grands !',

  makeQuestion(level, ctx) {
    // Compléter une forme (niveaux 3 et 5), ou sans la forme (niveau 8).
    if (level === 3 || level === 5 || level === 8) {
      const total = level === 5 ? 10 : rand(level === 8 ? 5 : 3, 10)
      let a
      let guard = 0
      do a = rand(1, total - 1)
      while (guard++ < 30 && ctx.recent.includes(`${total}-${a}`))
      const b = total - a
      const shape = level !== 8
      return {
        key: `${total}-${a}`,
        kind: shape ? 'np' : 'number',
        prompt: shape ? `Quelle plaque complète la forme de <b>${total}</b> ?` : `<b>${a}</b> et combien font <b>${total}</b> ?`,
        speech: shape
          ? `Voici la forme de ${total}, et la plaque de ${a}. | Quelle plaque faut-il ajouter ?`
          : `${a}, et combien, | font ${total} ?`,
        again: shape ? 'Quelle plaque complète la forme ?' : `${a} et combien font ${total} ?`,
        visual: shape ? `<div class="np-zone">${outline(total, [a])}</div>` : row(plate(a), '<span class="np-q">?</span>'),
        afterHtml: `<div class="np-zone">${plate([a, b], { cls: 'np-big' })}</div>`,
        choices: shape ? numberChoices(b, 3, 1, 9, 2).map((v) => plateChoice(v)) : numbers(b, 4, 1, 9),
        answer: b,
        success: total === 10 ? `${a} et ${b} sont des amis : ensemble, ils font 10 !` : `${a} et ${b}, ça fait ${total} !`,
      }
    }

    // Les doubles.
    if (level === 4 || level === 10) {
      const n = level === 4 ? rand(1, 5) : rand(6, 10)
      return {
        key: `d${n}`,
        kind: 'number',
        prompt: `<b>${n} + ${n}</b> : combien de trous ?`,
        speech: `Deux plaques de ${n}. | C'est un double ! | Combien de trous en tout ?`,
        again: `${n} et ${n}.`,
        visual: row(plate(n), plate(n)),
        afterHtml: `<div class="np-zone">${plate([n, n], { cls: 'np-big' })}</div>`,
        choices: numbers(2 * n, 4, 2, 20),
        answer: 2 * n,
        success: `${n} et ${n}, ça fait ${2 * n} : c'est le double de ${n} !`,
      }
    }

    if (level === 9) {
      const n = rand(1, 9)
      return {
        key: `t${n}`,
        kind: 'number',
        prompt: '<b>10 + ?</b> : combien de trous en tout ?',
        speech: 'La plaque de 10, et une autre. | Combien de trous en tout ?',
        again: '10, et encore…',
        visual: row(plate(10), plate(n)),
        choices: numbers(10 + n, 4, 11, 19),
        answer: 10 + n,
        success: `10 et ${n}, ça fait ${10 + n} !`,
      }
    }

    const three = level === 7
    const ts = terms(ctx, three ? 3 : 2, three ? 4 : 2, level === 1 ? 5 : 10, (t) => t.join('+'))
    const total = ts.reduce((a, b) => a + b, 0)

    if (level === 6) {
      return {
        key: ts.join('+'),
        kind: 'np',
        prompt: 'Quelle plaque, <b>toute seule</b>, a autant de trous ?',
        speech: 'Voici deux plaques. | Quelle plaque, toute seule, a autant de trous ?',
        again: 'Une seule plaque, autant de trous.',
        visual: row(...ts.map((n) => plate(n))),
        afterHtml: `<div class="np-zone">${plate(ts, { cls: 'np-big' })}${plate(total, { cls: 'np-big' })}</div>`,
        choices: numberChoices(total, 3, 2, 10, 2).map((v) => plateChoice(v)),
        answer: total,
        success: `${ts.join(' et ')}, ça fait ${total} : la plaque de ${total} !`,
      }
    }

    return {
      key: ts.join('+'),
      kind: 'number',
      prompt: 'Combien de trous en tout ?',
      speech: three ? 'Trois plaques. | Combien de trous en tout ?' : 'Deux plaques. | Combien de trous en tout ?',
      again: 'Combien de trous en tout ?',
      visual: row(...ts.map((n) => plate(n))),
      afterHtml: `<div class="np-zone">${plate(ts, { cls: 'np-big' })}</div>`,
      choices: numbers(total, level === 1 ? 3 : 4, 2, 10),
      answer: total,
      success: `${ts.join(' et ')}, ça fait ${total} !`,
    }
  },
}
