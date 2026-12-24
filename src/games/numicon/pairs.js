import { numberChoices, pick, pickAvoiding, range, sample, shuffle } from '../../lib/utils.js'
import { captioned } from '../gs/kit.js'
import { plate, plateChoice } from './kit.js'

// Pair ou impair : sur une plaque, les trous vont deux par deux. S'il en reste un tout seul, le nombre est impair.

const isEven = (n) => n % 2 === 0
const told = (n) => (isEven(n) ? `${n} | est un nombre pair.` : `${n} | est un nombre impair.`)
const big = (n) => `<div class="np-zone">${plate(n, { cls: 'np-big' })}</div>`

export default {
  id: 'pair-impair',
  world: 'numicon',
  title: 'Deux par deux',
  icon: '👯',
  tile: 'tile-pink',
  levels: 10,
  skill: 'Ranger par deux et découvrir les nombres pairs et impairs, d’abord avec les plaques, puis avec les chiffres.',
  levelInfo: [
    'Un trou tout seul ? (plaques de 1 à 6)',
    'Un trou tout seul ? (plaques de 1 à 10)',
    'Trouver la plaque où tout va par deux',
    'Trouver la plaque qui a un trou tout seul',
    'Pair ou impair ? Avec la plaque',
    'Pair ou impair ? Des objets par deux',
    'Trouver le nombre pair, jusqu’à 10',
    'Trouver le nombre impair, jusqu’à 10',
    'Le nombre pair qui vient après',
    'Pair ou impair, jusqu’à 30',
  ],
  intro: 'Sur les plaques, les trous vont deux par deux. Parfois, il y en a un tout seul !',
  makeQuestion(level, ctx) {
    if (level <= 2) {
      const n = pickAvoiding(range(1, level === 1 ? 6 : 10), ctx.recent)
      return {
        key: n,
        kind: 'gs',
        prompt: 'Est-ce que chaque trou a un copain ?',
        speech: 'Est-ce que chaque trou a un copain ? | Oui, ils vont tous par deux ? | Ou non, il y en a un tout seul ?',
        again: 'Cherche s’il y a un trou tout seul.',
        visual: big(n),
        choices: [{ value: 'oui', label: captioned('👯', 'tous par deux'), aria: 'tous par deux' }, { value: 'non', label: captioned('🧍', 'un tout seul'), aria: 'un tout seul' }],
        answer: isEven(n) ? 'oui' : 'non',
        success: told(n),
      }
    }
    if (level === 5 || level === 6) {
      const n = pickAvoiding(range(level === 5 ? 1 : 3, level === 5 ? 10 : 12), ctx.recent)
      const thing = pick(['🧦', '🍒', '🧤', '🐥'])
      return {
        key: n,
        kind: 'gs',
        prompt: `<b>${n}</b> : pair ou impair ?`,
        speech: `${n}, | c’est un nombre pair ? | Ou un nombre impair ?`,
        again: 'Pair, c’est quand tout va par deux.',
        visual: level === 5 ? big(n) : `<div class="stage"><div class="two-by-two" style="--n:${Math.ceil(n / 2)}">${`<span>${thing}</span>`.repeat(n)}</div></div>`,
        choices: [{ value: 'pair', label: captioned('👯', 'pair'), aria: 'pair' }, { value: 'impair', label: captioned('🧍', 'impair'), aria: 'impair' }],
        answer: isEven(n) ? 'pair' : 'impair',
        success: told(n),
      }
    }
    if (level === 9) {
      const n = pickAvoiding(range(0, 9).map((k) => 2 * k + 2).filter((k) => k <= 18), ctx.recent)
      return {
        key: n,
        kind: 'number',
        prompt: `Quel nombre pair vient après <b>${n}</b> ?`,
        speech: `De deux en deux ! | Quel nombre pair vient après | ${n} ?`,
        again: 'On avance de deux.',
        visual: `<div class="np-zone np-zone-row">${n > 10 ? plate(10) + plate(n - 10) : plate(n)}</div>`,
        choices: numberChoices(n + 2, 4, Math.max(1, n - 1), n + 5, 3).map((v) => ({ value: v, label: String(v) })),
        answer: n + 2,
        success: `${n}, | ${n + 2} !`,
      }
    }
    // Un seul des nombres proposés convient.
    const even = level === 3 || level === 7 || (level === 10 && Math.random() < 0.5)
    const max = level === 10 ? 30 : 10
    const good = range(1, max).filter((n) => isEven(n) === even)
    const answer = pickAvoiding(good, ctx.recent.map(Number))
    const others = sample(range(1, max).filter((n) => isEven(n) !== even), level === 3 || level === 4 ? 2 : 3)
    const plates = level < 5
    const prompt = plates
      ? even ? 'Sur quelle plaque tous les trous vont-ils par deux ?' : 'Quelle plaque a un trou tout seul ?'
      : even ? 'Touche le nombre pair.' : 'Touche le nombre impair.'
    return {
      key: answer,
      kind: plates ? 'np' : 'number',
      prompt,
      speech: prompt,
      again: even ? 'Pair, c’est quand tout va par deux.' : 'Impair, c’est quand il y en a un tout seul.',
      // Un rappel de ce que veut dire le mot, pour l'enfant qui ne lit pas.
      visual: plates ? '' : `<div class="gs-picture gs-large">${even ? '👯' : '🧍'}</div>`,
      choices: shuffle([answer, ...others]).map((n) => (plates ? plateChoice(n) : { value: n, label: String(n) })),
      answer,
      success: told(answer),
    }
  },
}
