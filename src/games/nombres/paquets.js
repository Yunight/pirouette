import { de, nb, noun, numberChoices, pick, rand, shuffle } from '../../lib/utils.js'
import { group, numCard } from './calcul.js'

// Des paquets pareils : la multiplication de la grande section, c'est « 3 fois 2 », 2 + 2 + 2.
// on : « Sur chaque assiette » ; c : le contenant (nom, pluriel, féminin).
const PACKS = [
  { on: 'Sur chaque assiette', c: ['assiette', 'assiettes', true], ce: '🍽️', e: '🍪', s: 'biscuit', p: 'biscuits', f: false },
  { on: 'Dans chaque bol', c: ['bol', 'bols', false], ce: '🥣', e: '🍓', s: 'fraise', p: 'fraises', f: true },
  { on: 'Dans chaque vase', c: ['vase', 'vases', false], ce: '🏺', e: '🌷', s: 'fleur', p: 'fleurs', f: true },
  { on: 'Dans chaque trousse', c: ['trousse', 'trousses', true], ce: '👝', e: '✏️', s: 'crayon', p: 'crayons', f: false },
  { on: 'Dans chaque panier', c: ['panier', 'paniers', false], ce: '🧺', e: '🍎', s: 'pomme', p: 'pommes', f: true },
  { on: 'Sur chaque gâteau', c: ['gâteau', 'gâteaux', false], ce: '🎂', e: '🕯️', s: 'bougie', p: 'bougies', f: true },
  { on: 'Dans chaque boîte', c: ['boîte', 'boîtes', true], ce: '📦', e: '🧸', s: 'nounours', p: 'nounours', f: false },
]

// [nombre de paquets min, max, tailles possibles, total maximum]
const LEVELS = [
  [2, 2, [1, 2, 3], 6],
  [2, 3, [2, 3], 9],
  [2, 4, [2, 3], 12],
  [2, 4, [2, 5], 20],
  [2, 5, [2, 3, 4, 5], 20],
  [2, 4, [10], 40],
  [2, 6, [2, 3, 4, 5], 30],
]

export default {
  id: 'paquets',
  world: 'nombres',
  title: 'Les paquets',
  icon: '📦',
  tile: 'tile-sun',
  levels: 10,
  skill: 'Compter des paquets pareils : « 3 paquets de 2 », c’est 2 + 2 + 2 (premiers pas vers la multiplication).',
  levelInfo: [
    '2 paquets pareils (jusqu’à 6)',
    '2 ou 3 paquets (jusqu’à 9)',
    'Jusqu’à 4 paquets (jusqu’à 12)',
    'Des paquets de 2 et de 5 (jusqu’à 20)',
    'Les paquets sont fermés : on voit juste le nombre',
    'Des paquets de 10 (jusqu’à 40)',
    'Jusqu’à 6 paquets fermés (jusqu’à 30)',
    'Combien dans chaque paquet ?',
    'Combien de paquets ?',
    'Des dizaines et des unités : 3 paquets de 10 et 4 tout seuls',
  ],
  intro: 'Des paquets tous pareils ! Combien y en a-t-il en tout ?',

  makeQuestion(level, ctx) {
    if (level >= 8) return reversePacks(level, ctx)
    const [gMin, gMax, sizes, max] = LEVELS[level - 1]
    const pack = pick(PACKS)
    let g
    let k
    let guard = 0
    do {
      g = rand(gMin, gMax)
      k = pick(sizes)
    } while (g * k > max || (guard++ < 50 && ctx.recent.includes(`${g}x${k}`)))
    const answer = g * k
    const [cs, cp, cf] = pack.c
    const things = (n) => `${nb(n, pack.f)} ${noun(n, pack.s, pack.p)}`
    const sum = Array.from({ length: g }, () => k).join(' + ')
    // Niveaux 5 et 7 : le paquet est fermé, son nombre est écrit dessus.
    const box = level === 5 || level === 7 ? numCard(k, pack.e, 'calc-pack') : group(pack.e, k, 'calc-pack')
    const boxes = Array.from({ length: g }, () => `<div class="calc-pack-wrap">${box}<span aria-hidden="true">${pack.ce}</span></div>`).join('')

    return {
      key: `${g}x${k}`,
      kind: 'number',
      prompt: `${g} ${cp} de ${k} ${pack.e} : combien en tout ?`,
      speech: `Il y a ${nb(g, cf)} ${noun(g, cs, cp)}. ${pack.on}, il y a ${things(k)}. | Combien ${de(pack.p)} en tout ?`,
      again: `${g} fois ${k}.`,
      visual: `<div class="calc">
          <div class="calc-packs">${boxes}</div>
          <div class="calc-eq" aria-hidden="true"><span>${sum}</span><i>=</i><b>?</b></div>
        </div>`,
      choices: numberChoices(answer, level >= 3 ? 4 : 3, 1, max, level >= 4 ? 3 : 2, level === 6 ? 10 : 1).map((v) => ({ value: v, label: String(v) })),
      answer,
      success: `${g} fois ${k}, c'est ${sum.replaceAll('+', 'plus')}, ça fait ${answer} !`,
    }
  },
}

// Niveaux 8 à 10 : on retourne le problème, ou on compte en dizaines.
function reversePacks(level, ctx) {
  const pack = pick(PACKS)
  const [cs, cp, cf] = pack.c
  const things = (n) => `${nb(n, pack.f)} ${noun(n, pack.s, pack.p)}`
  const wrap = (inner) => `<div class="calc-pack-wrap">${inner}<span aria-hidden="true">${pack.ce}</span></div>`
  const unknown = '<div class="story-box story-num calc-pack"><b>?</b></div>'
  let g
  let k
  let u = 0
  let guard = 0
  do {
    g = rand(2, level === 10 ? 6 : 5)
    k = level === 10 ? 10 : rand(2, 5)
    u = level === 10 ? rand(1, 9) : 0
  } while ((level < 10 && g * k > 20) || (guard++ < 50 && ctx.recent.includes(`${g}x${k}+${u}`)))
  const total = g * k + u

  if (level === 8) {
    // On voit les paquets fermés et le total : combien dans chacun ?
    return {
      key: `${g}x${k}+0`,
      kind: 'number',
      prompt: `${total} ${pack.e} dans ${g} ${cp} ${cf ? 'pareilles' : 'pareils'} : combien dans ${cf ? 'chacune' : 'chacun'} ?`,
      speech: `Il y a ${things(total)}, ${pack.f ? 'rangées' : 'rangés'} dans ${nb(g, cf)} ${noun(g, cs, cp)}, ${cf ? 'toutes pareilles' : 'tous pareils'}. | Combien dans chaque ${cs} ?`,
      again: `${total}, dans ${g} ${cp}.`,
      visual: `<div class="calc">
          <div class="calc-packs">${Array.from({ length: g }, () => wrap(unknown)).join('')}</div>
          <div class="calc-eq" aria-hidden="true"><span>${Array(g).fill('?').join(' + ')}</span><i>=</i><b>${total}</b></div>
        </div>`,
      choices: numberChoices(k, 4, 1, 10, 2).map((v) => ({ value: v, label: String(v) })),
      answer: k,
      success: `${Array(g).fill(k).join(' plus ')}, ça fait ${total} ! Il y en a ${nb(k, pack.f)} dans chaque ${cs}.`,
    }
  }

  if (level === 9) {
    // On connaît le total et un paquet : combien de paquets faut-il ?
    return {
      key: `${g}x${k}+0`,
      kind: 'number',
      prompt: `${total} ${pack.e}, ${k} par ${cs} : combien ${de(cp)} ?`,
      speech: `J'ai ${things(total)}. ${pack.on}, j'en mets ${nb(k, pack.f)}. | Combien ${de(cp)} me faut-il ?`,
      again: `${total}, ${k} par ${cs}.`,
      visual: `<div class="calc">
          <div class="story">${numCard(total, pack.e)}<span class="story-op">→</span>${wrap(group(pack.e, k, 'calc-pack'))}<span class="story-op">× ?</span></div>
        </div>`,
      choices: numberChoices(g, 4, 1, 10, 2).map((v) => ({ value: v, label: String(v) })),
      answer: g,
      success: `${Array(g).fill(k).join(' plus ')}, ça fait ${total} : il faut ${nb(g, cf)} ${noun(g, cs, cp)} !`,
    }
  }

  // Niveau 10 : des paquets de dix fermés, et quelques-uns tout seuls.
  return {
    key: `${g}x10+${u}`,
    kind: 'number',
    prompt: `${g} ${cp} de 10 ${pack.e} et ${u} ${pack.f ? noun(u, 'toute seule', 'toutes seules') : noun(u, 'tout seul', 'tout seuls')} : combien en tout ?`,
    speech: `Il y a ${nb(g, cf)} ${noun(g, cs, cp)} de 10 ${pack.p}, et encore ${things(u)}. | Combien ${de(pack.p)} en tout ?`,
    again: `${g} paquets de 10, et ${u}.`,
    visual: `<div class="calc">
        <div class="calc-packs">${Array.from({ length: g }, () => wrap(numCard(10, pack.e, 'calc-pack'))).join('')}${group(pack.e, u, 'story-new')}</div>
        <div class="calc-eq" aria-hidden="true"><span>${[...Array(g).fill(10), u].join(' + ')}</span><i>=</i><b>?</b></div>
      </div>`,
    // Les pièges : chiffres inversés (34 → 43), une dizaine de plus ou de moins.
    choices: shuffle([total, ...[10 * u + g, total + 10, total - 10, total + 1].filter((v, i, all) => v > 0 && v < 100 && v !== total && all.indexOf(v) === i).slice(0, 3)]).map(
      (v) => ({ value: v, label: String(v) }),
    ),
    answer: total,
    success: `${g} dizaines et ${nb(u, true)} ${noun(u, 'unité', 'unités')}, ça fait ${total} !`,
  }
}
