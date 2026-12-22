// La voix dit une couleur en chinois : l'enfant touche la bonne tache de peinture
// (aux niveaux 5 et 7, un objet de cette couleur ; 8 et 9, son caractère ; 10, « trois taches rouges »).
import { COLOR_THINGS, ZH_COLORS, ZH_COLORS_BY_KEY, zhNumber } from '../../data/chinese.js'
import { COLORS } from '../../data/drawings.js'
import { pick, pickAvoiding, rand, sample, shuffle } from '../../lib/utils.js'
import { zhBig } from './ecoute-nombre.js'

export const paintBlob = (key, big = false) =>
  `<span class="paint-blob ${big ? 'paint-blob-big' : ''} ${key === 'blanc' ? 'is-white' : ''}" style="--c:${COLORS[key].hex}" aria-hidden="true"></span>`

/** « le rouge », « l'orange ». */
export const theColor = (fr) => (/^[aeiouy]/.test(fr) ? `l'${fr}` : `le ${fr}`)

// [nombre de couleurs, nombre de choix] pour chaque niveau.
const LEVELS = [
  [4, 3],
  [7, 3],
  [10, 4],
  [10, 5],
  [10, 4],
  [10, 6],
  [10, 5],
  [10, 3],
  [10, 5],
  [6, 4],
]

export default {
  id: 'zh-ecoute-couleur',
  world: 'chinois',
  title: 'Écoute la couleur',
  icon: '🎨',
  tile: 'tile-violet',
  levels: 10,
  levelInfo: [
    '4 couleurs',
    '7 couleurs',
    '10 couleurs',
    '10 couleurs, 5 taches',
    'Trouve l’objet de la bonne couleur (🍓, 🍌…)',
    '10 couleurs, 6 taches',
    'Les objets, 5 choix',
    'Le caractère chinois de la couleur (红, 黄…), 3 choix',
    'Le caractère chinois, 5 choix',
    'Le nombre et la couleur : « 三 红色 », trois taches rouges',
  ],
  skill: 'Reconnaître à l’oreille le nom des couleurs en chinois, leurs caractères, puis un nombre et une couleur.',
  intro: 'Écoute bien la couleur en chinois.',

  makeQuestion(level, ctx) {
    const [size, count] = LEVELS[level - 1]
    const pool = ZH_COLORS.slice(0, size)
    const c = pickAvoiding(pool, ctx.recent, (x) => x.key)
    const others = sample(
      pool.filter((x) => x !== c),
      count - 1,
    )
    const base = {
      key: c.key,
      listen: true,
      reveal: `Touche <b lang="zh-CN">${c.zh}</b> (${c.py}) !`,
      zh: c,
      answer: c.key,
      zhAfter: c,
    }

    if (level === 10) return numberAndColor(c, ctx)

    if (level === 8 || level === 9) {
      // Le caractère écrit en noir : on ne peut pas tricher avec la couleur.
      return {
        ...base,
        kind: 'zh',
        prompt: 'Touche le caractère chinois de la couleur que tu entends !',
        speech: 'Touche le caractère chinois de la couleur que tu entends !',
        choices: shuffle([c, ...others]).map((x) => ({ value: x.key, label: `<span lang="zh-CN" class="zh-ink">${x.zh[0]}</span>`, aria: x.py })),
        success: `Oui, c'est ${theColor(c.fr)} ! En chinois, ${c.fr} se dit :`,
        afterHtml: zhBig(c, paintBlob(c.key, true)),
      }
    }

    if (level === 5 || level === 7) {
      // Un objet par couleur proposée : la fraise pour le rouge, la banane pour le jaune…
      const thing = (key) => pick(COLOR_THINGS.filter((t) => t.key === key))
      const things = shuffle([c, ...others]).map((x) => thing(x.key))
      const right = things.find((t) => t.key === c.key)
      return {
        ...base,
        kind: 'emoji',
        prompt: 'Touche l’objet de la couleur que tu entends !',
        speech: 'Touche l’objet de la couleur que tu entends !',
        choices: things.map((t) => ({ value: t.key, label: t.e, aria: ZH_COLORS_BY_KEY[t.key].fr })),
        success: `Oui ! ${right.s}. En chinois, ${c.fr} se dit :`,
        afterHtml: zhBig(c, `<span class="zh-thing">${right.e}</span>`),
      }
    }

    return {
      ...base,
      kind: 'paint',
      prompt: 'Touche la couleur que tu entends !',
      speech: 'Touche la couleur que tu entends !',
      choices: shuffle([c, ...others]).map((x) => ({ value: x.key, label: paintBlob(x.key), aria: x.fr })),
      success: `Oui, c'est ${theColor(c.fr)} ! En chinois, ${c.fr} se dit :`,
      afterHtml: zhBig(c, paintBlob(c.key, true)),
    }
  },
}

// « une tache bleue », « des taches vertes » : la tache est féminine.
const FEM = { rouge: 'rouge', jaune: 'jaune', bleu: 'bleue', vert: 'verte', orange: 'orange', violet: 'violette', rose: 'rose', noir: 'noire', blanc: 'blanche', marron: 'marron' }
const feminine = (key, n) => (n > 1 && !['orange', 'marron'].includes(key) ? `${FEM[key]}s` : FEM[key])

// Niveau 10 : « 三 红色 » → trois taches rouges, parmi d'autres nombres et d'autres couleurs.
function numberAndColor(c, ctx) {
  const n = rand(1, 5)
  const other = pick(ZH_COLORS.slice(0, 6).filter((x) => x.key !== c.key))
  const otherN = pick([1, 2, 3, 4, 5].filter((x) => x !== n))
  const options = shuffle([
    { n, c },
    { n: otherN, c },
    { n, c: other },
    { n: otherN, c: other },
  ])
  const num = zhNumber(n)
  const blobs = (o) => `<span class="blob-row">${Array.from({ length: o.n }, () => paintBlob(o.c.key)).join('')}</span>`
  const said = { zh: `${num.zh}${c.zh}`, py: `${num.py} ${c.py}`, approx: `${num.approx}, ${c.approx}` }
  return {
    key: `${n}${c.key}`,
    listen: true,
    kind: 'paint',
    reveal: `Touche <b lang="zh-CN">${said.zh}</b> (${said.py}) !`,
    zh: said,
    prompt: 'Combien de taches, et de quelle couleur ?',
    speech: 'Écoute bien : combien de taches, et de quelle couleur ?',
    choices: options.map((o) => ({ value: `${o.n}${o.c.key}`, label: blobs(o), aria: `${o.n} ${o.c.fr}` })),
    answer: `${n}${c.key}`,
    zhAfter: said,
    success: `Oui ! ${n === 1 ? 'Une tache' : `${n} taches`} ${feminine(c.key, n)} ! En chinois, on dit :`,
    afterHtml: zhBig(said, blobs({ n, c })),
  }
}
