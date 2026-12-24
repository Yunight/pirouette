import { capitalize, numberChoices, pickAvoiding, range } from '../../lib/utils.js'
import { cz, czRow, czSlot, rodChoice, theRod } from './kit.js'

// Combien de fois ? On recouvre une grande réglette avec des petites, toutes pareilles :
// trois rouges font une vert foncé. C'est mesurer avec une unité, et compter des paquets.

/** Toutes les façons de recouvrir une réglette : [la petite, combien de fois]. */
const COVERS = range(2, 10).flatMap((whole) => range(1, 5).filter((small) => small < whole && whole % small === 0).map((small) => [small, whole / small]))
const key = ([small, times]) => `${times}x${small}`
const zone = (model, train) => `<div class="cz-zone">${czRow(model, 'cz-model')}${czRow(train)}</div>`

export default {
  id: 'combien-de-fois',
  world: 'cuisenaire',
  title: 'Combien de fois ?',
  icon: '🔁',
  tile: 'tile-violet',
  levels: 10,
  skill: 'Mesurer une réglette avec des réglettes plus petites, toutes pareilles : premiers pas vers la multiplication et le partage.',
  levelInfo: [
    'Des cubes blancs, jusqu’à 5',
    'Des cubes blancs, jusqu’à 10',
    'Des rouges (2), on voit les places',
    'Des rouges ou des vert clair, on voit les places',
    'Toutes les réglettes, on voit les places',
    'Des rouges, sans les places',
    'Toutes les réglettes, sans les places',
    'Quelle réglette, trois fois ou quatre fois ?',
    'Il reste un petit bout : quelle réglette ?',
    'Quelle grande réglette font les petites ?',
  ],
  intro: 'Avec des petites réglettes toutes pareilles, on peut en faire une grande !',
  makeQuestion(level, ctx) {
    if (level === 9) {
      // 7, c'est trois rouges et encore une blanche.
      const all = range(5, 10).flatMap((whole) => range(2, 4).filter((s) => whole % s && whole > 2 * s).map((s) => [whole, s]))
      const [whole, small] = pickAvoiding(all, ctx.recent, (p) => p.join('r'))
      const times = Math.floor(whole / small)
      const rest = whole % small
      const row = cz(small).repeat(times)
      return {
        key: `${whole}r${small}`,
        kind: 'cz',
        prompt: 'Quelle réglette remplit le <b>petit trou</b> ?',
        speech: 'Il reste un petit trou. | Quelle réglette faut-il pour le remplir ?',
        again: 'Regarde la taille du trou.',
        visual: zone(cz(whole), row + czSlot(rest)),
        afterHtml: zone(cz(whole), row + cz(rest)),
        choices: numberChoices(rest, 3, 1, 4, 2).map((v) => rodChoice(v)),
        answer: rest,
        success: `C’était | ${theRod(rest)}.`,
      }
    }
    const pool = COVERS.filter(([small, times]) => {
      const whole = small * times
      if (level === 1) return small === 1 && whole <= 5
      if (level === 2) return small === 1 && whole >= 4
      if (level === 3 || level === 6) return small === 2
      if (level === 4) return small === 2 || small === 3
      return small > 1
    })
    const cover = pickAvoiding(pool, ctx.recent, key)
    const [small, times] = cover
    const whole = small * times
    const base = { key: key(cover), afterHtml: zone(cz(whole), cz(small).repeat(times)), success: `${times} fois | ${theRod(small)}, | ça fait | ${theRod(whole)} !` }
    if (level === 8) {
      return {
        ...base,
        kind: 'cz',
        prompt: `Quelle réglette, <b>${times} fois</b>, fait ${theRod(whole)} ?`,
        speech: `Quelle réglette faut-il prendre | ${times} fois, | pour faire | ${theRod(whole)} ?`,
        again: 'Toutes les petites réglettes sont pareilles.',
        visual: zone(cz(whole), czSlot(small).repeat(times)),
        choices: numberChoices(small, 3, 1, 6, 2).map((v) => rodChoice(v)),
        answer: small,
      }
    }
    if (level === 10) {
      return {
        ...base,
        kind: 'cz',
        prompt: `<b>${times} fois</b> ${theRod(small)} : quelle réglette est aussi longue ?`,
        speech: `${times} fois | ${theRod(small)}. | Quelle réglette est aussi longue ?`,
        again: 'Imagine-les bout à bout.',
        visual: `<div class="cz-zone">${czRow(cz(small))}<b class="times">× ${times}</b></div>`,
        choices: numberChoices(whole, 4, 2, 10, 2).map((v) => rodChoice(v)),
        answer: whole,
      }
    }
    const sized = level <= 5
    return {
      ...base,
      kind: 'number',
      prompt: `${capitalize(theRod(small))} : combien de fois pour faire ${theRod(whole)} ?`,
      speech: `Combien de fois faut-il prendre | ${theRod(small)}, | pour faire | ${theRod(whole)} ?`,
      again: 'Mets-les bout à bout dans ta tête.',
      visual: zone(cz(whole), sized ? cz(small) + czSlot(small).repeat(times - 1) : cz(small)),
      choices: numberChoices(times, level < 3 ? 3 : 4, level < 3 ? 1 : 2, 10, 2).map((v) => ({ value: v, label: String(v) })),
      answer: times,
    }
  },
}
