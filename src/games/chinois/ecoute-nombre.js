// La voix dit un nombre en chinois : l'enfant touche le bon chiffre
// (ou, au niveau 4, le bon caractère chinois).
import { ZH_NUMBERS, zhNumber } from '../../data/chinese.js'
import { numberChoices, pickAvoiding, range } from '../../lib/utils.js'

export const zhBig = (item, extra = '') =>
  `<div class="zh-big pop-in">${extra}<span class="zh-char" lang="zh-CN">${item.zh}</span><span class="zh-py">${item.py}</span></div>`

// [plus petit, plus grand, nombre de choix, écart des pièges] pour chaque niveau.
const RANGES = [
  [1, 3, 3, 2],
  [1, 6, 4, 2],
  [1, 10, 4, 3],
  [1, 10, 4, 3],
  [11, 20, 4, 3],
]

export default {
  id: 'zh-ecoute-nombre',
  world: 'chinois',
  title: 'Écoute le nombre',
  icon: '👂',
  tile: 'tile-sky',
  levels: 5,
  levelInfo: ['De 1 à 3', 'De 1 à 6', 'De 1 à 10', 'Touche le caractère chinois (一, 二, 三…)', 'De 11 à 20 (dix-un, dix-deux…)'],
  skill: 'Reconnaître à l’oreille les nombres de 1 à 20 dits en chinois, puis leurs caractères.',
  intro: 'Écoute bien le nombre en chinois.',

  makeQuestion(level, ctx) {
    const [min, max, count, spread] = RANGES[level - 1]
    const n = pickAvoiding(range(min, max), ctx.recent)
    const item = zhNumber(n)
    const chars = level === 4
    const success =
      level === 5
        ? n === 20
          ? "C'est 20 ! En chinois, on dit deux fois dix :"
          : `C'est ${n} ! En chinois, on dit dix, puis ${n - 10} :`
        : `C'est ${n} ! En chinois, ${n} se dit :`
    return {
      key: n,
      kind: chars ? 'zh' : 'number',
      listen: true,
      prompt: chars ? 'Touche le caractère chinois que tu entends !' : 'Quel nombre entends-tu ?',
      reveal: `Quel nombre est <b lang="zh-CN">${item.zh}</b> (${item.py}) ?`,
      speech: chars ? 'Touche le caractère chinois que tu entends !' : 'Quel nombre entends-tu ?',
      zh: item,
      choices: numberChoices(n, count, min, max, spread).map((v) =>
        chars
          ? { value: v, label: `<span lang="zh-CN">${ZH_NUMBERS[v - 1].zh}</span>`, aria: ZH_NUMBERS[v - 1].py }
          : { value: v, label: String(v) },
      ),
      answer: n,
      success,
      zhAfter: item,
      afterHtml: zhBig(item, `<span class="zh-digit">${n}</span>`),
    }
  },
}
