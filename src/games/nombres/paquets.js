import { nb, noun, numberChoices, pick, rand } from '../../lib/utils.js'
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
]

export default {
  id: 'paquets',
  world: 'nombres',
  title: 'Les paquets',
  icon: '📦',
  tile: 'tile-sun',
  levels: 5,
  skill: 'Compter des paquets pareils : « 3 paquets de 2 », c’est 2 + 2 + 2 (premiers pas vers la multiplication).',
  levelInfo: [
    '2 paquets pareils (jusqu’à 6)',
    '2 ou 3 paquets (jusqu’à 9)',
    'Jusqu’à 4 paquets (jusqu’à 12)',
    'Des paquets de 2 et de 5 (jusqu’à 20)',
    'Les paquets sont fermés : on voit juste le nombre',
  ],
  intro: 'Des paquets tous pareils ! Combien y en a-t-il en tout ?',

  makeQuestion(level, ctx) {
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
    // Niveau 5 : le paquet est fermé, son nombre est écrit dessus.
    const box = level >= 5 ? numCard(k, pack.e, 'calc-pack') : group(pack.e, k, 'calc-pack')
    const boxes = Array.from({ length: g }, () => `<div class="calc-pack-wrap">${box}<span aria-hidden="true">${pack.ce}</span></div>`).join('')

    return {
      key: `${g}x${k}`,
      kind: 'number',
      prompt: `${g} ${cp} de ${k} ${pack.e} : combien en tout ?`,
      speech: `Il y a ${nb(g, cf)} ${noun(g, cs, cp)}. ${pack.on}, il y a ${things(k)}. | Combien de ${pack.p} en tout ?`,
      again: `${g} fois ${k}.`,
      visual: `<div class="calc">
          <div class="calc-packs">${boxes}</div>
          <div class="calc-eq" aria-hidden="true"><span>${sum}</span><i>=</i><b>?</b></div>
        </div>`,
      choices: numberChoices(answer, level >= 3 ? 4 : 3, 1, max, level >= 4 ? 3 : 2).map((v) => ({ value: v, label: String(v) })),
      answer,
      success: `${g} fois ${k}, c'est ${sum.replaceAll('+', 'plus')}, ça fait ${answer} !`,
    }
  },
}
