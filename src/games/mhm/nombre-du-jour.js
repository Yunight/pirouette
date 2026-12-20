import { nb, numberChoices, pick, pickAvoiding, rand, range, sample, shuffle } from '../../lib/utils.js'
import { tenFrame } from '../singapour/visuels.js'
import { die, domino, hand, hands } from './kit.js'

// Le nombre du jour (rituel de la méthode heuristique) : chaque jour un nombre, qu'on retrouve
// sous toutes ses formes (dé, doigts, cadre, objets) et qu'on décompose de toutes les façons.

const OBJECTS = ['🍎', '⭐', '🐞', '🌸', '🚗', '🐟']

/** Le nombre du jour, comme une page de calendrier. */
const day = (n, extra = '') => `<div class="mhm-zone"><div class="mhm-day" aria-label="Le nombre du jour : ${n}"><span>Le nombre du jour</span><b>${n}</b></div>${extra}</div>`

/** Une façon de montrer n : un dé, des doigts, un cadre à 10 ou des objets. */
function look(n, kind) {
  if (kind === 'die') return die(n)
  if (kind === 'hands') return hands(n)
  if (kind === 'frame') return tenFrame(n)
  const e = pick(OBJECTS)
  return `<span class="mhm-objs ${n > 6 ? 'is-many' : ''}" role="img" aria-label="${n} objets">${e.repeat(n)}</span>`
}

const kindsFor = (n, max) => (n <= 6 && max <= 6 ? ['die', 'objs', 'hands'] : n <= 6 ? ['die', 'frame', 'hands', 'objs'] : ['frame', 'hands', 'objs'])
const numbers = (answer, count, min, max) => numberChoices(answer, count, min, max, 2).map((v) => ({ value: v, label: String(v) }))

/** Un domino qui fait n (deux moitiés de 0 à 6), différent de ceux de la liste. */
function dominoFor(n, avoid = []) {
  const pairs = range(Math.max(0, n - 6), Math.min(6, n)).map((a) => [a, n - a]).filter(([a, b]) => !avoid.some(([x, y]) => (x === a && y === b) || (x === b && y === a)))
  return pick(pairs)
}

/** Le jeu de la boîte : n jetons en tout, certains sont cachés dans la boîte. */
function boxQuestion(level, ctx, max) {
  const n = pickAvoiding(range(level === 4 ? 4 : 8, max), ctx.recent)
  const hidden = rand(1, n - 1)
  const seen = n - hidden
  return {
    key: n,
    kind: 'number',
    prompt: `Il y a <b>${n}</b> jetons en tout. Combien sont cachés dans la boîte ?`,
    speech: `Le nombre du jour est ${n}. | Il y a ${n} jetons en tout. Tu en vois ${nb(seen)}. | Combien sont cachés dans la boîte ?`,
    again: `${n} jetons en tout, tu en vois ${nb(seen)}.`,
    visual: day(n, `<div class="mhm-box-row"><span class="mhm-tokens" aria-label="${seen} jetons">${'<i></i>'.repeat(seen)}</span><span class="mhm-box" aria-label="La boîte"><span aria-hidden="true">📦</span><b>?</b></span></div>`),
    afterHtml: day(n, `<div class="mhm-box-row"><span class="mhm-tokens">${'<i></i>'.repeat(seen)}</span><span class="mhm-tokens is-hidden">${'<i></i>'.repeat(hidden)}</span></div>`),
    choices: numbers(hidden, 4, 1, n - 1),
    answer: hidden,
    success: `${seen} et ${hidden}, ça fait ${n} : il y en a ${nb(hidden)} dans la boîte !`,
  }
}

/** Toutes les façons de faire n avec deux nombres (3 et 4 = 4 et 3), de 0 à max chacun. */
const splits = (n, max = 6) => range(Math.max(0, n - max), Math.floor(n / 2)).map((a) => [a, n - a])

/** Une décomposition montrée par un domino ou, si elle tient sur les doigts, par deux mains. */
const shown = ([a, b], mixed) => (mixed && a <= 5 && b <= 5 && a > 0 && Math.random() < 0.5 ? hands(a + b, { split: shuffle([a, b]) }) : domino(...shuffle([a, b])))

/** L'intrus : trois cartes font le nombre du jour, une seule ne le fait pas. */
function intruder(level, ctx, [min, max], mixed) {
  const n = pickAvoiding(range(min, max), ctx.recent)
  const good = sample(splits(n), 3)
  const off = pick([-1, 1])
  const bad = pick(splits(n + off))
  const cards = shuffle([...good.map((d) => ({ d, ok: true })), { d: bad, ok: false }])
  return {
    key: n,
    kind: 'repr',
    prompt: `Le nombre du jour est <b>${n}</b>. Quelle carte <b>ne fait pas</b> ${n} ?`,
    speech: `Le nombre du jour est ${n}. | Quelle carte ne fait pas ${n} ?`,
    again: `Une carte ne fait pas ${n}.`,
    visual: day(n),
    choices: cards.map(({ d }, i) => ({ value: i, label: shown(d, mixed), aria: `${d[0]} et ${d[1]}` })),
    answer: cards.findIndex((c) => !c.ok),
    success: `Oui ! ${bad[0]} et ${bad[1]}, ça fait ${bad[0] + bad[1]}, pas ${n} !`,
  }
}

export default {
  id: 'nombre-du-jour',
  world: 'mhm',
  title: 'Le nombre du jour',
  icon: '📅',
  tile: 'tile-sky',
  levels: 10,
  skill: 'Reconnaître un nombre sous toutes ses formes (dé, doigts, cadre, objets) et le décomposer de plusieurs façons, jusqu’à 10 puis jusqu’à 20.',
  levelInfo: [
    'De 1 à 5 : trouve la carte du nombre du jour',
    'De 1 à 10 : dés, doigts, cadre, objets',
    'Quel domino fait le nombre du jour ?',
    'La boîte : combien de jetons sont cachés ?',
    'C’est 5 et combien ?',
    'L’intrus : quelle carte ne fait pas le nombre ?',
    'La boîte, jusqu’à 15',
    'Les dominos jusqu’à 12',
    'C’est 10 et combien ? (de 11 à 20)',
    'L’intrus, avec des dominos et des doigts',
  ],
  intro: 'Chaque jour, un nombre ! On le cherche sous toutes ses formes.',

  makeQuestion(level, ctx) {
    if (level === 4) return boxQuestion(level, ctx, 10)
    if (level === 7) return boxQuestion(level, ctx, 15)
    if (level === 6) return intruder(level, ctx, [5, 8], false)
    if (level === 10) return intruder(level, ctx, [6, 8], true)

    if (level === 5 || level === 9) {
      const base = level === 5 ? 5 : 10
      const n = pickAvoiding(range(base + 1, base + (level === 5 ? 5 : 9)), ctx.recent)
      const shown = level === 5 ? hand(5) : tenFrame(10)
      return {
        key: n,
        kind: 'number',
        prompt: `<b>${n}</b>, c'est ${base} et combien ?`,
        speech: `Le nombre du jour est ${n}. | ${n}, c'est ${base}, et combien ?`,
        again: `${n}, c'est ${base} et combien ?`,
        visual: day(n, `<div class="mhm-box-row"><span class="mhm-part">${shown}</span><span class="mhm-plus">+</span><span class="mhm-box mhm-box-q"><b>?</b></span></div>`),
        afterHtml: day(n, `<div class="mhm-box-row"><span class="mhm-part">${level === 5 ? hands(n) : `<span class="frames">${tenFrame(10)}${tenFrame(n - 10, 10, 'blue')}</span>`}</span></div>`),
        choices: numbers(n - base, 4, 1, level === 5 ? 5 : 9),
        answer: n - base,
        success: `${n}, c'est ${base} et ${n - base} !`,
      }
    }

    if (level === 3 || level === 8) {
      const n = pickAvoiding(range(level === 3 ? 3 : 7, level === 3 ? 10 : 12), ctx.recent)
      const right = dominoFor(n)
      const wrongs = sample([n - 1, n + 1, n - 2, n + 2].filter((v) => v >= 1 && v <= 12), 2).map((v) => dominoFor(v))
      const cards = shuffle([{ d: right, ok: true }, ...wrongs.map((d) => ({ d, ok: false }))])
      return {
        key: n,
        kind: 'repr',
        prompt: `Le nombre du jour est <b>${n}</b>. Quel domino fait ${n} ?`,
        speech: `Le nombre du jour est ${n}. | Quel domino fait ${n} ?`,
        again: `Quel domino fait ${n} ?`,
        visual: day(n),
        choices: cards.map(({ d: [a, b] }, i) => ({ value: i, label: domino(a, b), aria: `${a} et ${b}` })),
        answer: cards.findIndex((c) => c.ok),
        success: `${right[0]} et ${right[1]}, ça fait ${n} !`,
      }
    }

    // Niveaux 1 et 2 : trouve la carte qui montre le nombre du jour.
    const max = level === 1 ? 5 : 10
    const n = pickAvoiding(range(1, max), ctx.recent)
    const values = numberChoices(n, 3, 1, max, 2)
    return {
      key: n,
      kind: 'repr',
      prompt: `Le nombre du jour est <b>${n}</b>. Quelle carte montre ${n} ?`,
      speech: `Le nombre du jour est | ${n}. | Quelle carte montre ${n} ?`,
      again: `Quelle carte montre ${n} ?`,
      visual: day(n),
      choices: values.map((v) => ({ value: v, label: look(v, pick(kindsFor(v, max))), aria: `${v}` })),
      answer: n,
      success: `Oui, cette carte montre ${n} !`,
    }
  },
}
