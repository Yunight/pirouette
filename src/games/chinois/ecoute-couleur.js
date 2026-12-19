// La voix dit une couleur en chinois : l'enfant touche la bonne tache de peinture
// (ou, au niveau 5, un objet de cette couleur).
import { COLOR_THINGS, ZH_COLORS, ZH_COLORS_BY_KEY } from '../../data/chinese.js'
import { COLORS } from '../../data/drawings.js'
import { pick, pickAvoiding, sample, shuffle } from '../../lib/utils.js'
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
]

export default {
  id: 'zh-ecoute-couleur',
  world: 'chinois',
  title: 'Écoute la couleur',
  icon: '🎨',
  tile: 'tile-violet',
  levels: 5,
  levelInfo: ['4 couleurs', '7 couleurs', '10 couleurs', '10 couleurs, 5 taches', 'Trouve l’objet de la bonne couleur (🍓, 🍌…)'],
  skill: 'Reconnaître à l’oreille le nom des couleurs en chinois.',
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

    if (level === 5) {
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
