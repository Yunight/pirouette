// Le nombre mystère : des indices, et un seul nombre qui va avec tous. On raisonne au lieu de compter.
import { pickAvoiding, rand, range, sample, shuffle } from '../../lib/utils.js'

/** La bande des nombres, avec ceux des indices en couleur. */
const band = (from, to, clue) => `<div class="stage"><div class="mystery-band" style="--n:${to - from + 1}">${range(from, to).map((n) => `<span class="${clue(n) ? 'is-clue' : ''}">${n}</span>`).join('')}</div></div>`
const box = '<div class="gs-picture gs-large">🎁</div>'

/** Les indices d'un nombre : [ce qu'on dit, le test qui va avec]. */
const bigger = (k) => [`Je suis plus grand que | ${k}.`, (n) => n > k]
const smaller = (k) => [`Je suis plus petit que | ${k}.`, (n) => n < k]
const twice = (k) => [`Je suis le double de | ${k}.`, (n) => n === 2 * k]
const tens = (k) => [`J’ai | ${k} dizaine${k > 1 ? 's' : ''}.`, (n) => Math.floor(n / 10) === k]
const units = (k) => [`J’ai | ${k} unité${k > 1 ? 's' : ''}.`, (n) => n % 10 === k]
const even = ['On peut me ranger par deux.', (n) => n % 2 === 0]
const odd = ['Par deux, il en reste un tout seul.', (n) => n % 2 === 1]

/** [plage, les indices du nombre n, combien de réponses, la bande aide-t-elle ?] */
const LEVELS = [
  [[2, 9], (n) => [bigger(n - 1), smaller(n + 1)], 3, true],
  [[2, 19], (n) => [bigger(n - 1), smaller(n + 1)], 3, true],
  [[2, 9], (n) => [bigger(n - 1), smaller(n + 1)], 3],
  [[3, 18], (n) => [bigger(n - 2), smaller(n + rand(1, 3))], 3],
  [[1, 5], (n) => [twice(n)], 3],
  [[3, 18], (n) => [bigger(n - 2), smaller(n + 2), n % 2 ? odd : even], 4],
  [[11, 29], (n) => [tens(Math.floor(n / 10)), units(n % 10)], 4],
  [[21, 69], (n) => [tens(Math.floor(n / 10)), units(n % 10)], 4],
  [[6, 10], (n) => [twice(n)], 4],
  [[21, 58], (n) => [bigger(Math.floor(n / 10) * 10), smaller(Math.floor(n / 10) * 10 + 10), units(n % 10)], 5],
]

/** Des réponses dont une seule va avec tous les indices ; les autres en respectent au moins un, si possible. */
export function mystery(level, recent = []) {
  const [[min, max], hints, count, help] = LEVELS[level - 1]
  const n = pickAvoiding(range(min, max).filter((x) => level < 7 || level === 9 || x % 10), recent)
  const clues = hints(n)
  const answer = [5, 9].includes(level) ? 2 * n : n
  const top = Math.max(max + 2, answer + 4)
  const wrong = range(1, top).filter((x) => x !== answer && !clues.every(([, ok]) => ok(x)))
  const close = shuffle(wrong.filter((x) => clues.some(([, ok]) => ok(x)) || x === n || Math.abs(x - answer) <= 3)).sort((a, b) => Math.abs(a - answer) - Math.abs(b - answer))
  const choices = shuffle([answer, ...sample(close.slice(0, count + 2), count - 1)])
  return { n, answer, clues, choices, help, top }
}

export default {
  id: 'nombre-mystere',
  world: 'mhm',
  title: 'Le nombre mystère',
  icon: '🎁',
  tile: 'tile-violet',
  levels: 10,
  levelInfo: [
    'Entre deux nombres, avec la bande jusqu’à 10',
    'Entre deux nombres, avec la bande jusqu’à 20',
    'Entre deux nombres, sans la bande',
    'Plus grand et plus petit, jusqu’à 20',
    'Le double, jusqu’à 10',
    'Trois indices, jusqu’à 20',
    'Dizaines et unités, jusqu’à 29',
    'Dizaines et unités, jusqu’à 69',
    'Le double, jusqu’à 20',
    'Trois indices, jusqu’à 58',
  ],
  skill: 'Trouver un nombre à partir d’indices : plus grand, plus petit, le double, dizaines et unités.',
  intro: 'Un nombre se cache ! Écoute bien ses indices.',
  makeQuestion(level, ctx) {
    const { n, answer, clues, choices, help } = mystery(level, ctx.recent)
    const said = clues.map(([text]) => text).join(' | ')
    return {
      key: n,
      kind: 'number',
      prompt: `${said.replaceAll(' |', '')} <b>Qui suis-je ?</b>`,
      reveal: `${said.replaceAll(' |', '')} <b>Qui suis-je ?</b>`,
      speech: `${said} | Qui suis-je ?`,
      again: said,
      visual: help ? band(level === 1 ? 1 : answer < 11 ? 1 : 10, level === 1 ? 10 : answer < 11 ? 11 : 20, (x) => Math.abs(x - n) === 1) : box,
      choices: choices.map((v) => ({ value: v, label: String(v) })),
      answer,
      success: `C’était | ${answer} !`,
    }
  },
}
