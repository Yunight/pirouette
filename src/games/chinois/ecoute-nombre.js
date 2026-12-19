// La voix dit un nombre en chinois : l'enfant touche le bon chiffre
// (ou, aux niveaux 4 et 7, le bon caractère chinois).
import { zhNumber } from '../../data/chinese.js'
import { numberChoices, pickAvoiding, range, sample, shuffle } from '../../lib/utils.js'

export const zhBig = (item, extra = '') =>
  `<div class="zh-big pop-in">${extra}<span class="zh-char" lang="zh-CN">${item.zh}</span><span class="zh-py">${item.py}</span></div>`

// [plus petit, plus grand, nombre de choix, écart des pièges] pour chaque niveau.
const RANGES = [
  [1, 3, 3, 2],
  [1, 6, 4, 2],
  [1, 10, 4, 3],
  [1, 10, 4, 3],
  [11, 20, 4, 3],
  [1, 20, 5, 4],
  [11, 20, 4, 3],
  [10, 90, 4, 0],
  [21, 50, 4, 3],
  [21, 99, 5, 4],
]
const CHARS = [4, 7]
const TENS = [10, 20, 30, 40, 50, 60, 70, 80, 90]
const FR = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf']

/** Comment le chinois construit le nombre, dit en français. */
function recipe(n) {
  if (n <= 10) return `En chinois, ${n} se dit :`
  if (n < 20) return `En chinois, on dit dix, puis ${n - 10} :`
  const t = Math.floor(n / 10)
  const u = n % 10
  return u ? `En chinois, on dit ${FR[t]}, dix, ${FR[u]} :` : `En chinois, on dit ${FR[t]} fois dix :`
}

export default {
  id: 'zh-ecoute-nombre',
  world: 'chinois',
  title: 'Écoute le nombre',
  icon: '👂',
  tile: 'tile-sky',
  levels: 10,
  levelInfo: [
    'De 1 à 3',
    'De 1 à 6',
    'De 1 à 10',
    'Touche le caractère chinois (一, 二, 三…)',
    'De 11 à 20 (dix-un, dix-deux…)',
    'De 1 à 20, 5 nombres',
    'Les caractères de 11 à 20 (十一, 十二…)',
    'Les dizaines : 10, 20, 30… (三十 = trois-dix)',
    'De 21 à 50 (二十一 = deux-dix-un)',
    'Jusqu’à 99 !',
  ],
  skill: 'Reconnaître à l’oreille les nombres dits en chinois, puis leurs caractères, jusqu’à 99.',
  intro: 'Écoute bien le nombre en chinois.',

  makeQuestion(level, ctx) {
    const [min, max, count, spread] = RANGES[level - 1]
    const tens = level === 8
    const n = pickAvoiding(tens ? TENS : range(min, max), ctx.recent)
    const item = zhNumber(n)
    const chars = CHARS.includes(level)
    let values = tens ? shuffle([n, ...sample(TENS.filter((x) => x !== n), count - 1)]) : numberChoices(n, count, min, max, spread)
    // Niveau 10 : le piège des chiffres inversés (35 et 53).
    const flip = Number(String(n).split('').reverse().join(''))
    if (level === 10 && flip !== n && flip >= min && flip <= max && !values.includes(flip)) {
      values = shuffle([...values.filter((v) => v !== n).slice(0, count - 2), flip, n])
    }
    return {
      key: n,
      kind: chars ? 'zh' : 'number',
      listen: true,
      prompt: chars ? 'Touche le caractère chinois que tu entends !' : 'Quel nombre entends-tu ?',
      reveal: `Quel nombre est <b lang="zh-CN">${item.zh}</b> (${item.py}) ?`,
      speech: chars ? 'Touche le caractère chinois que tu entends !' : 'Quel nombre entends-tu ?',
      zh: item,
      choices: values.map((v) =>
        chars ? { value: v, label: `<span lang="zh-CN">${zhNumber(v).zh}</span>`, aria: zhNumber(v).py } : { value: v, label: String(v) },
      ),
      answer: n,
      success: `C'est ${n} ! ${recipe(n)}`,
      zhAfter: item,
      afterHtml: zhBig(item, `<span class="zh-digit">${n}</span>`),
    }
  },
}
