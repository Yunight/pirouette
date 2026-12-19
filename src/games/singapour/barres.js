import { nb, numberChoices, pick, rand, sample } from '../../lib/utils.js'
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
  levels: 5,
  skill: 'Représenter un petit problème avec des barres (le « modèle en barres » de Singapour) pour trouver le tout, une partie ou l’écart.',
  levelInfo: [
    'Deux couleurs, combien en tout ? (jusqu’à 5)',
    'Deux couleurs, combien en tout ? (jusqu’à 10)',
    'Le tout est connu : combien dans l’autre partie ?',
    '« Il en a 2 de plus » : combien en a-t-il ?',
    'Combien de plus ? On compare deux barres',
  ],
  intro: 'Avec des barres, on voit le problème !',

  makeQuestion(level) {
    const t = pick(THINGS)
    const [kid, other] = sample(KIDS, 2)
    let a
    let b
    let answer
    let speech
    let again
    let rows
    let success

    if (level <= 2) {
      const max = level === 1 ? 5 : 10
      a = rand(1, max - 1)
      b = rand(1, max - a)
      answer = a + b
      speech = `${kid.n} a ${count(a, t)} ${color(RED, a, t.f)} et ${nb(b, t.f)} ${color(BLUE, b, t.f)}. | Combien de ${t.p} en tout ?`
      again = `Combien de ${t.p} en tout ?`
      rows = barRow(kid, bar([{ n: a, color: 'red', units: true }, { n: b, color: 'blue', units: true }]), brace(0, a + b, '?'))
      success = `${a} et ${b}, ça fait ${answer} ${t.p} !`
    } else if (level === 3) {
      const whole = rand(4, 10)
      a = rand(1, whole - 1)
      answer = whole - a
      const plural = answer > 1
      speech = `${kid.n} a ${count(whole, t)}. ${a > 1 ? `${a} sont ${RED[t.f ? 'fp' : 'p']}` : `${nb(1, t.f)} est ${RED[t.f ? 'fs' : 's']}`}, les autres sont ${BLUE[t.f ? 'fp' : 'p']}. | Combien sont ${BLUE[t.f ? 'fp' : 'p']} ?`
      again = `Combien sont ${BLUE[t.f ? 'fp' : 'p']} ?`
      rows = barRow(kid, bar([{ n: a, color: 'red', units: true }, { n: answer, color: 'blue', dashed: true }]), brace(0, whole, whole, 'below') + brace(a, answer, '?'))
      success = `${whole}, c'est ${a} et ${answer}. ${plural ? `Il y en a ${answer} ${BLUE[t.f ? 'fp' : 'p']}` : `Il y en a ${nb(1, t.f)} ${BLUE[t.f ? 'fs' : 's']}`} !`
    } else if (level === 4) {
      a = rand(2, 7)
      const d = rand(1, Math.min(3, 10 - a))
      answer = a + d
      speech = `${kid.n} a ${count(a, t)}. ${other.n} en a ${nb(d, t.f)} de plus. | Combien de ${t.p} a ${other.n} ?`
      again = `Combien de ${t.p} a ${other.n} ?`
      rows =
        barRow(kid, bar([{ n: a, color: 'red', units: true }])) +
        barRow(other, bar([{ n: a, color: 'blue', units: true }, { n: d, color: 'gold', units: true }]), brace(0, a + d, '?', 'below') + brace(a, d, `+${d}`))
      success = `${a} et encore ${d}, ça fait ${answer} !`
    } else {
      a = rand(4, 10)
      b = rand(1, a - 1)
      answer = a - b
      const pr = kid.f ? 'elle' : 'il'
      speech = `${kid.n} a ${count(a, t)}. ${other.n} en a ${nb(b, t.f)}. | Combien ${kid.n} en a-t-${pr} de plus ?`
      again = `Combien ${kid.n} en a-t-${pr} de plus ?`
      rows =
        barRow(kid, bar([{ n: b, color: 'red', units: true }, { n: answer, color: 'gold', units: true }]), brace(b, answer, '?')) +
        barRow(other, bar([{ n: b, color: 'blue', units: true }]))
      success = `${kid.n} en a ${nb(answer, t.f)} de plus : ${b} et encore ${answer}, ça fait ${a} !`
    }

    return {
      key: `${level}:${a}:${b ?? ''}:${answer}`,
      kind: 'number',
      prompt: speech.replace(' | ', ' '),
      speech,
      again,
      visual: `<div class="bars">${rows}</div>`,
      choices: numberChoices(answer, level >= 3 ? 4 : 3, 1, 10, 2).map((v) => ({ value: v, label: String(v) })),
      answer,
      success,
    }
  },
}
