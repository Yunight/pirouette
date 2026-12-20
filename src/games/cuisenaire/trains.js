import { capitalize, numberChoices, rand, shuffle } from '../../lib/utils.js'
import { CZ, cz, czRow, czSlot, listOf, rodChoice, theRod } from './kit.js'

// Les trains de réglettes : deux ou trois réglettes collées, aussi longues qu'une autre.
// C'est composer et décomposer les nombres : la jaune, c'est la rouge et la vert clair (5 = 2 + 3).

/** Des réponses réglettes proches de la bonne longueur. */
const rodChoices = (answer, count, max = 10) => numberChoices(answer, count, 1, max, 2).map((v) => rodChoice(v))

/** Le modèle en haut, le train en dessous (avec la place vide). */
const zone = (model, train) => `<div class="cz-zone">${czRow(model, 'cz-model')}${czRow(train)}</div>`

const and = (ns) => listOf(ns.map(theRod))

export default {
  id: 'trains-reglettes',
  world: 'cuisenaire',
  title: 'Les trains de réglettes',
  icon: '🚃',
  tile: 'tile-coral',
  levels: 10,
  skill: 'Composer et décomposer les nombres jusqu’à 10 avec des trains de réglettes, voir les doubles et les amis de 10.',
  levelInfo: [
    'Faire la jaune (5) avec deux réglettes',
    'Faire 6 ou 7 (vert foncé, noire)',
    'Faire 8, 9 ou 10',
    'Les doubles : deux réglettes pareilles',
    'Des trains de trois wagons',
    'Sans la place : on ne voit plus la longueur qui manque',
    'Quelle réglette est aussi longue que le train ?',
    'Le train fait combien ?',
    'Les amis de 10 : faire l’orange',
    'Trois wagons, sans la place',
  ],
  intro: 'Un train de réglettes peut être aussi long qu’une seule réglette !',

  makeQuestion(level, ctx) {
    // Niveaux 7 et 8 : deux réglettes, et on cherche le total.
    if (level === 7 || level === 8) {
      let a
      let b
      let guard = 0
      do {
        a = rand(1, 8)
        b = rand(1, 10 - a)
      } while (guard++ < 30 && ctx.recent.includes(`${a}+${b}`))
      const total = a + b
      const asNumber = level === 8
      return {
        key: `${a}+${b}`,
        kind: asNumber ? 'number' : 'cz',
        prompt: asNumber ? 'Ce train fait combien ?' : 'Touche la réglette <b>aussi longue que le train</b>',
        speech: asNumber
          ? `Voici ${and([a, b])}. | Le train fait combien ?`
          : `Voici un train : ${and([a, b])}. | Quelle réglette est aussi longue ?`,
        again: asNumber ? 'Le train fait combien ?' : 'Aussi longue que le train.',
        visual: `<div class="cz-zone">${czRow(cz(a) + cz(b))}</div>`,
        afterHtml: zone(cz(total), cz(a) + cz(b)),
        choices: asNumber ? numberChoices(total, 4, 2, 10, 2).map((v) => ({ value: v, label: String(v) })) : rodChoices(total, 3),
        answer: total,
        success: `${capitalize(and([a, b]))}, ça fait ${theRod(total)} : ${a} et ${b}, ça fait ${total} !`,
      }
    }

    // Niveau 4 : les doubles.
    if (level === 4) {
      const half = rand(1, 5)
      const whole = 2 * half
      return {
        key: `d${whole}`,
        kind: 'cz',
        prompt: `Quelle réglette, <b>deux fois</b>, fait ${theRod(whole)} ?`,
        speech: `Voici ${theRod(whole)}. | Quelle réglette faut-il mettre deux fois, pour faire la même longueur ?`,
        again: 'La même réglette, deux fois.',
        visual: zone(cz(whole), czSlot(half) + czSlot(half)),
        afterHtml: zone(cz(whole), cz(half) + cz(half)),
        choices: rodChoices(half, 3, 9),
        answer: half,
        success: `Deux ${CZ[half].p}, ça fait ${theRod(whole)} : ${half} et ${half}, ça fait ${whole} !`,
      }
    }

    // Les autres niveaux : un modèle, un train incomplet, la réglette qui manque.
    const three = level === 5 || level === 10
    const wholes = { 1: [5, 5], 2: [6, 7], 3: [8, 10], 5: [4, 10], 6: [4, 10], 9: [10, 10], 10: [5, 10] }[level]
    let whole
    let parts
    let guard = 0
    do {
      whole = rand(wholes[0], wholes[1])
      if (three) {
        const a = rand(1, whole - 2)
        const b = rand(1, whole - a - 1)
        parts = [a, b, whole - a - b]
      } else {
        const a = rand(1, whole - 1)
        parts = [a, whole - a]
      }
    } while (guard++ < 30 && ctx.recent.includes(`${whole}:${parts.join('-')}`))
    const missing = parts.at(-1)
    const shown = parts.slice(0, -1)
    const sized = level <= 5
    return {
      key: `${whole}:${parts.join('-')}`,
      kind: 'cz',
      prompt: `${capitalize(shown.map(theRod).join(', '))} et quelle réglette font ${theRod(whole)} ?`,
      speech: sized
        ? `Voici ${theRod(whole)}. | Quelle réglette faut-il ajouter au train, pour qu'il soit aussi long ?`
        : `${capitalize(shown.map(theRod).join(', '))}, | et quelle réglette, | font ${theRod(whole)} ?`,
      again: `Il faut faire ${theRod(whole)}.`,
      visual: zone(cz(whole), shown.map((n) => cz(n)).join('') + czSlot(missing, sized)),
      afterHtml: zone(cz(whole), parts.map((n) => cz(n)).join('')),
      choices: shuffle(rodChoices(missing, level >= 3 ? 4 : 3, whole - 1)),
      answer: missing,
      success: `${capitalize(and(parts))}, ça fait ${theRod(whole)} : ${listOf(parts)}, ça fait ${whole} !`,
    }
  },
}

