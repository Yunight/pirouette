import { capitalize, de, nb, numberChoices, pick, rand, sample } from '../../lib/utils.js'
import { bar, barRow, brace } from './visuels.js'

const KIDS = [
  { n: 'Léo', f: false, e: '👦' }, { n: 'Tom', f: false, e: '👦' }, { n: 'Hugo', f: false, e: '👦' },
  { n: 'Zoé', f: true, e: '👧' }, { n: 'Lina', f: true, e: '👧' }, { n: 'Inès', f: true, e: '👧' },
]
// Ce qu'on compte, avec l'accord des couleurs : « 3 billes rouges », « 1 cube bleu ».
const THINGS = [
  { s: 'bille', p: 'billes', f: true },
  { s: 'cube', p: 'cubes', f: false },
  { s: 'perle', p: 'perles', f: true },
  { s: 'ballon', p: 'ballons', f: false },
]
const RED = { s: 'rouge', p: 'rouges', fs: 'rouge', fp: 'rouges' }
const BLUE = { s: 'bleu', p: 'bleus', fs: 'bleue', fp: 'bleues' }

const color = (c, n, f) => (f ? (n > 1 ? c.fp : c.fs) : n > 1 ? c.p : c.s)
const count = (n, t) => `${nb(n, t.f)} ${n > 1 ? t.p : t.s}`

export default {
  id: 'barres',
  world: 'singapour',
  title: 'Les barres',
  icon: '📊',
  tile: 'tile-coral',
  levels: 10,
  skill: 'Représenter un petit problème avec des barres (le « modèle en barres » de Singapour) pour trouver le tout, une partie ou l’écart.',
  levelInfo: [
    'Deux couleurs, combien en tout ? (jusqu’à 5)',
    'Deux couleurs, combien en tout ? (jusqu’à 10)',
    'Le tout est connu : combien dans l’autre partie ?',
    '« Il en a 2 de plus » : combien en a-t-il ?',
    'Combien de plus ? On compare deux barres',
    'Combien en tout ? (jusqu’à 20, avec les nombres)',
    'Le tout est connu (jusqu’à 20)',
    '« Il en a 3 de moins » : combien en a-t-il ?',
    'Combien de plus ? (jusqu’à 20)',
    'Deux étapes : combien en ont-ils ensemble ?',
  ],
  intro: 'Avec des barres, on voit le problème !',

  makeQuestion(level) {
    // À partir du niveau 6, les barres portent des nombres : on ne compte plus les cases.
    const big = level >= 6
    const seg = (n, c, label) => (big ? { n, color: c, label } : { n, color: c, units: true })
    const t = pick(THINGS)
    const [kid, other] = sample(KIDS, 2)
    let a
    let b
    let answer
    let speech
    let again
    let rows
    let success

    if (level <= 2 || level === 6) {
      const max = level === 1 ? 5 : level === 2 ? 10 : 20
      a = rand(big ? 4 : 1, big ? 12 : max - 1)
      b = rand(big ? 3 : 1, max - a)
      answer = a + b
      speech = `${kid.n} a ${count(a, t)} ${color(RED, a, t.f)} et ${nb(b, t.f)} ${color(BLUE, b, t.f)}. | Combien ${de(t.p)} en tout ?`
      again = `Combien ${de(t.p)} en tout ?`
      rows = barRow(kid, bar([seg(a, 'red'), seg(b, 'blue')]), brace(0, a + b, '?'))
      success = `${a} et ${b}, ça fait ${answer} ${t.p} !`
    } else if (level === 3 || level === 7) {
      const whole = big ? rand(10, 20) : rand(4, 10)
      a = big ? rand(3, whole - 3) : rand(1, whole - 1)
      answer = whole - a
      const plural = answer > 1
      speech = `${kid.n} a ${count(whole, t)}. ${a > 1 ? `${a} sont ${RED[t.f ? 'fp' : 'p']}` : `${capitalize(t.f ? 'une' : 'un')} est ${RED[t.f ? 'fs' : 's']}`}, ${plural ? `les autres sont ${BLUE[t.f ? 'fp' : 'p']}` : `l'autre est ${BLUE[t.f ? 'fs' : 's']}`}. | Combien sont ${BLUE[t.f ? 'fp' : 'p']} ?`
      again = `Combien sont ${BLUE[t.f ? 'fp' : 'p']} ?`
      rows = barRow(
        kid,
        bar([seg(a, 'red'), big ? seg(answer, 'blue', '?') : { n: answer, color: 'blue', dashed: true }]),
        brace(0, whole, whole, 'below') + (big ? '' : brace(a, answer, '?')),
      )
      success = `${whole}, c'est ${a} et ${answer}. ${plural ? `Il y en a ${answer} ${BLUE[t.f ? 'fp' : 'p']}` : `Il y en a ${nb(1, t.f)} ${BLUE[t.f ? 'fs' : 's']}`} !`
    } else if (level === 4) {
      a = rand(2, 7)
      const d = rand(1, Math.min(3, 10 - a))
      answer = a + d
      speech = `${kid.n} a ${count(a, t)}. ${other.n} en a ${nb(d, t.f)} de plus. | Combien ${de(t.p)} a ${other.n} ?`
      again = `Combien ${de(t.p)} a ${other.n} ?`
      rows =
        barRow(kid, bar([{ n: a, color: 'red', units: true }])) +
        barRow(other, bar([{ n: a, color: 'blue', units: true }, { n: d, color: 'gold', units: true }]), brace(0, a + d, '?', 'below') + brace(a, d, `+${d}`))
      success = `${a} et encore ${d}, ça fait ${answer} !`
    } else if (level === 8) {
      a = rand(6, 15)
      const d = rand(2, 5)
      answer = a - d
      speech = `${kid.n} a ${count(a, t)}. ${other.n} en a ${nb(d, t.f)} de moins. | Combien ${de(t.p)} a ${other.n} ?`
      again = `Combien ${de(t.p)} a ${other.n} ?`
      rows =
        barRow(kid, bar([seg(a, 'red')])) +
        barRow(other, bar([seg(answer, 'blue', '?')]), brace(answer, d, `−${d}`))
      success = `${a}, moins ${d}, ça fait ${answer} ! ${other.n} a ${count(answer, t)}.`
    } else if (level === 10) {
      a = rand(3, 8)
      const d = rand(1, 4)
      b = a + d
      answer = a + b
      const they = kid.f && other.f ? 'elles' : 'ils'
      speech = `${kid.n} a ${count(a, t)}. ${other.n} en a ${nb(d, t.f)} de plus. | Combien ${de(t.p)} ont-${they} ensemble ?`
      again = `Combien ${de(t.p)} ont-${they} ensemble ?`
      rows =
        barRow(kid, bar([seg(a, 'red')])) +
        barRow(other, bar([seg(a, 'blue'), seg(d, 'gold', `+${d}`)]))
      success = `${other.n} en a ${a} et encore ${d}, ça fait ${b}. Et ${a} plus ${b}, ça fait ${answer} !`
    } else {
      a = big ? rand(10, 20) : rand(4, 10)
      b = big ? rand(3, a - 2) : rand(1, a - 1)
      answer = a - b
      const pr = kid.f ? 'elle' : 'il'
      speech = `${kid.n} a ${count(a, t)}. ${other.n} en a ${nb(b, t.f)}. | Combien ${kid.n} en a-t-${pr} de plus ?`
      again = `Combien ${kid.n} en a-t-${pr} de plus ?`
      rows =
        barRow(kid, bar([seg(b, 'red'), seg(answer, 'gold', ' ')]), brace(b, answer, '?')) +
        barRow(other, bar([seg(b, 'blue')]))
      success = `${kid.n} en a ${nb(answer, t.f)} de plus : ${b} et encore ${answer}, ça fait ${a} !`
    }

    const longest = level <= 2 || level === 6 ? a + b : level === 3 || level === 7 ? a + answer : level === 4 ? answer : level === 10 ? b : a
    return {
      key: `${level}:${a}:${b ?? ''}:${answer}`,
      kind: 'number',
      prompt: speech.replace(' | ', ' '),
      speech,
      again,
      // --max : la plus longue barre, pour que toutes tiennent dans la largeur de l'écran.
      visual: `<div class="bars ${big ? 'bars-big' : ''}" style="--max:${longest}">${rows}</div>`,
      choices: numberChoices(answer, level >= 3 ? 4 : 3, 1, big ? 30 : 10, 2).map((v) => ({ value: v, label: String(v) })),
      answer,
      success,
    }
  },
}
