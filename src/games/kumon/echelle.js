import { nb, numberChoices, pick, rand } from '../../lib/utils.js'

// La méthode Kumon : de petites fiches, un tout petit pas à la fois. On ajoute 1, puis 2, puis 3…
// en gardant le grand nombre « dans sa tête » et en comptant la suite (surcompter).
// On recule de la même façon pour enlever. Chaque niveau ne change qu'une seule chose.

/** Des points sous un nombre : ceux qu'on ajoute (ou qu'on enlève, barrés). */
const dots = (k, crossed = 0) =>
  `<span class="k-dots" aria-hidden="true">${Array.from({ length: k }, (_, i) => `<i class="${i >= k - crossed ? 'is-crossed' : ''}"></i>`).join('')}</span>`

/** Une ligne de fiche : 5 + 2 = ? (la réponse, une fois trouvée). */
function sheet(level, [x, op, y], { dotsX = '', dotsY = '', answer = null } = {}) {
  return `<div class="k-sheet" role="img" aria-label="${x} ${op === '+' ? 'plus' : 'moins'} ${y}">
    <div class="k-head"><span>Fiche ${level}</span><span aria-hidden="true">✏️</span></div>
    <div class="k-line">
      <span class="k-term"><b>${x}</b>${dotsX}</span><i>${op === '+' ? '+' : '−'}</i>
      <span class="k-term"><b>${y}</b>${dotsY}</span><i>=</i>
      <span class="k-term"><b class="${answer === null ? 'k-q' : 'k-a'}">${answer ?? '?'}</b></span>
    </div>
  </div>`
}

/** La bande numérique, avec les sauts d'un nombre à l'autre (en avant ou à rebours). */
export function hops(from, to) {
  const lo = Math.min(from, to)
  const hi = Math.max(from, to)
  const start = lo >= 10 ? 10 : 0
  const end = hi <= 10 ? 10 : 20
  const cells = []
  for (let v = start; v <= end; v++) {
    const cls = v === from ? 'is-start' : v === to ? 'is-end' : v > lo && v < hi ? 'is-hop' : ''
    cells.push(`<span class="k-cell ${cls}">${v}</span>`)
  }
  return `<div class="k-strip ${to < from ? 'is-back' : ''}" aria-hidden="true">${cells.join('')}</div>`
}

/** La suite dite en comptant : « 7… 8, 9 ! » (ou à rebours : « 7… 6, 5 ! »). */
export function counting(from, to) {
  const step = to > from ? 1 : -1
  const seq = []
  for (let v = from + step; step > 0 ? v <= to : v >= to; v += step) seq.push(v)
  return `${from}… ${seq.join(', ')} !`
}

// ks : les nombres qu'on ajoute ; a : le plus petit et le plus grand premier nombre ; double : on ajoute
// le même ; smallFirst : la chance que le petit nombre soit écrit d'abord ; max : le plus grand total.
const PLUS = [
  { ks: [1], a: [1, 4] },
  { ks: [1], a: [1, 9] },
  { ks: [2], a: [1, 8] },
  { ks: [1, 2], a: [3, 8], smallFirst: 1 },
  { double: true, a: [1, 5] },
  { ks: [3], a: [1, 7] },
  { ks: [1, 2, 3], a: [1, 8], smallFirst: 0.5 },
  { ks: [4, 5], a: [1, 6], smallFirst: 0.5 },
  { ks: [1, 2, 3], a: [10, 17] },
  { ks: [1, 2, 3, 4, 5], a: [1, 15], smallFirst: 0.4, max: 20 },
]

function pickTerms(cfg, ctx, makeKey) {
  let terms
  let guard = 0
  do {
    const a = rand(cfg.a[0], cfg.a[1])
    const k = cfg.double ? a : pick(cfg.ks)
    terms = [a, k]
  } while (guard++ < 40 && (ctx.recent.includes(makeKey(terms)) || terms[0] + terms[1] > (cfg.max ?? (cfg.a[1] > 10 ? 20 : 10))))
  return terms
}

export const plus = {
  id: 'kumon-plus',
  world: 'kumon',
  title: 'Plus 1, plus 2',
  icon: '➕',
  tile: 'tile-sun',
  levels: 10,
  skill: 'Ajouter en gardant le grand nombre dans sa tête et en comptant la suite (surcompter), puis connaître les doubles.',
  levelInfo: [
    'Plus 1, jusqu’à 5',
    'Plus 1, jusqu’à 10',
    'Plus 2, jusqu’à 10',
    'Plus 1 ou 2, le petit nombre d’abord : on part du plus grand',
    'Les doubles : 2 + 2, 3 + 3, 4 + 4, 5 + 5',
    'Plus 3, jusqu’à 10',
    'Plus 1, 2 ou 3 mélangés, sans les points',
    'Plus 4 et plus 5, jusqu’à 10',
    'Plus 1, 2 ou 3 après 10 : 12 + 3',
    'Tout mélangé, jusqu’à 20',
  ],
  intro: 'Voici ta fiche ! Un petit pas après l’autre.',

  makeQuestion(level, ctx) {
    const cfg = PLUS[level - 1]
    const [a, k] = pickTerms(cfg, ctx, ([x, y]) => `${x}+${y}`)
    const smallFirst = !cfg.double && k < a && Math.random() < (cfg.smallFirst ?? 0)
    const [x, y] = smallFirst ? [k, a] : [a, k]
    const big = Math.max(a, k)
    const small = Math.min(a, k)
    const sum = a + k
    const withDots = level <= 5 || level === 6
    const terms = [x, '+', y]
    const helper = withDots
      ? cfg.double
        ? { dotsX: dots(x), dotsY: dots(y) }
        : smallFirst
          ? { dotsX: dots(x) }
          : { dotsY: dots(y) }
      : {}
    const max = cfg.max ?? (cfg.a[1] > 10 ? 20 : 10)
    return {
      key: `${x}+${y}`,
      kind: 'number',
      prompt: `Combien font <b>${x} + ${y}</b> ?`,
      speech: cfg.double
        ? `${x} plus ${y} ? | C'est un double !`
        : smallFirst
          ? `${x} plus ${y} ? | Astuce : pars du plus grand nombre, ${big}.`
          : level <= 3
            ? `${x} plus ${y} ? | Dans ta tête, garde ${x}, et compte encore ${nb(y)}.`
            : `Combien font | ${x} plus ${y} ?`,
      again: `${x} plus ${y}.`,
      visual: `<div class="k-zone">${sheet(level, terms, helper)}</div>`,
      afterHtml: `<div class="k-zone">${sheet(level, terms, { ...helper, answer: sum })}${hops(big, sum)}</div>`,
      choices: numberChoices(sum, level >= 4 ? 4 : 3, 1, max, 2).map((v) => ({ value: v, label: String(v) })),
      answer: sum,
      success: cfg.double
        ? `${x} et encore ${x}, ça fait ${sum} : c'est le double de ${x} !`
        : small <= 5
          ? `${counting(big, sum)} ${x} plus ${y}, ça fait ${sum}.`
          : `${x} plus ${y}, ça fait ${sum}.`,
    }
  },
}

const MINUS = [
  { ks: [1], a: [2, 5] },
  { ks: [1], a: [2, 10] },
  { ks: [2], a: [3, 10] },
  { ks: [1, 2], a: [3, 10] },
  { half: true, a: [1, 5] },
  { ks: [3], a: [4, 10] },
  { ks: [1, 2, 3], a: [4, 10], noDots: true },
  { ten: true },
  { ks: [1, 2, 3], a: [11, 20] },
  { ks: [1, 2, 3, 4, 5], a: [6, 20] },
]

export const moins = {
  id: 'kumon-moins',
  world: 'kumon',
  title: 'Moins 1, moins 2',
  icon: '➖',
  tile: 'tile-sky',
  levels: 10,
  skill: 'Enlever en reculant d’un pas à la fois (compter à rebours), retrouver la moitié d’un double, partir de 10.',
  levelInfo: [
    'Moins 1, de 5 à 1',
    'Moins 1, jusqu’à 10',
    'Moins 2, jusqu’à 10',
    'Moins 1 ou 2, jusqu’à 10',
    'Les doubles à l’envers : 4 − 2, 6 − 3…',
    'Moins 3, jusqu’à 10',
    'Moins 1, 2 ou 3, sans les points',
    'On part de 10 : 10 − 4',
    'Moins 1, 2 ou 3 après 10 : 15 − 2',
    'Tout mélangé, jusqu’à 20',
  ],
  intro: 'Voici ta fiche ! Pour enlever, on recule.',

  makeQuestion(level, ctx) {
    const cfg = MINUS[level - 1]
    let a
    let k
    let guard = 0
    do {
      if (cfg.half) {
        k = rand(cfg.a[0], cfg.a[1])
        a = 2 * k
      } else if (cfg.ten) {
        a = 10
        k = rand(1, 9)
      } else {
        a = rand(cfg.a[0], cfg.a[1])
        k = pick(cfg.ks)
      }
    } while (guard++ < 40 && (ctx.recent.includes(`${a}-${k}`) || k >= a))
    const diff = a - k
    const withDots = level <= 6 || level === 8
    const helper = withDots ? { dotsX: dots(a, k) } : {}
    const terms = [a, '-', k]
    return {
      key: `${a}-${k}`,
      kind: 'number',
      prompt: `Combien font <b>${a} − ${k}</b> ?`,
      speech: cfg.half
        ? `${a} moins ${k} ? | ${a}, c'est ${k} et encore ${k}.`
        : level <= 3
          ? `${a} moins ${k} ? | Pars de ${a}, et recule ${k === 1 ? 'd’un pas' : `de ${k}`}.`
          : `Combien font | ${a} moins ${k} ?`,
      again: `${a} moins ${k}.`,
      visual: `<div class="k-zone">${sheet(level, terms, helper)}</div>`,
      afterHtml: `<div class="k-zone">${sheet(level, terms, { ...helper, answer: diff })}${hops(a, diff)}</div>`,
      choices: numberChoices(diff, level >= 4 ? 4 : 3, 0, a > 10 ? 20 : 10, 2).map((v) => ({ value: v, label: String(v) })),
      answer: diff,
      success: cfg.half
        ? `${a}, c'est ${k} et ${k} : ${a} moins ${k}, ça fait ${k} !`
        : k <= 5
          ? `${counting(a, diff)} ${a} moins ${k}, ça fait ${diff}.`
          : `${a} moins ${k}, ça fait ${diff}.`,
    }
  },
}
