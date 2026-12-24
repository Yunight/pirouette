// Les tablettes de couleur de Montessori : retrouver deux nuances pareilles, puis ranger du plus clair au plus foncé.
import { game } from '../gs/kit.js'
import { mountSequence, slots } from '../sequence.js'
import { pick, range, shuffle } from '../../lib/utils.js'

// Pas d’orange : en fonçant, il devient marron.
// [nom, teinte, saturation]
const HUES = [['bleu', 214, 85], ['rouge', 356, 78], ['vert', 140, 52], ['violet', 268, 62], ['rose', 330, 78]]
/** La nuance k sur n, de la plus claire (0) à la plus foncée. */
const tone = ([, h, s], k, n) => `hsl(${h} ${s}% ${Math.round(88 - (64 * k) / (n - 1))}%)`
const tablet = (color) => `<span class="tablet" style="--c:${color}" aria-hidden="true"></span>`

function shades(l) {
  const hue = pick(HUES)
  if (l <= 4) {
    const n = [3, 3, 4, 6][l - 1]
    if (l === 2 || l === 4) {
      // La même nuance que le modèle.
      const k = pick(range(0, n - 1))
      const prompt = 'Trouve exactement la même couleur.'
      return {
        key: hue[0] + k, kind: 'gs', prompt, speech: prompt, again: 'Compare avec le modèle.',
        visual: `<div class="stage">${tablet(tone(hue, k, n))}</div>`,
        choices: shuffle(range(0, n - 1)).map((v) => ({ value: v, label: tablet(tone(hue, v, n)) })),
        answer: k, success: 'Ce sont les deux mêmes !',
      }
    }
    const dark = Math.random() < 0.5
    const prompt = dark ? 'Touche la couleur la plus foncée.' : 'Touche la couleur la plus claire.'
    return {
      key: hue[0] + dark, kind: 'gs', prompt, speech: prompt, visual: '',
      choices: shuffle(range(0, n - 1)).map((v) => ({ value: v, label: tablet(tone(hue, v, n)) })),
      answer: dark ? n - 1 : 0, success: dark ? 'C’est la plus foncée !' : 'C’est la plus claire !',
    }
  }
  const n = [3, 4, 5, 5, 6, 7][l - 5]
  const down = l === 8 || l === 10
  const order = down ? range(0, n - 1).reverse() : range(0, n - 1)
  const prompt = down ? 'Range de la plus foncée à la plus claire.' : 'Range de la plus claire à la plus foncée.'
  const cards = shuffle(order).map((k) => ({ id: k, html: tablet(tone(hue, k, n)) }))
  return {
    key: hue[0], type: 'custom', prompt, speech: prompt,
    visual: `<div class="gs-board tablets" style="--n:${n}"><div class="gs-row gs-slots">${slots(n, { cls: 'gs-slot', given: l === 5 ? 1 : 0, fill: (i) => tablet(tone(hue, order[i], n)), label: () => '?' })}</div></div>`,
    success: 'Quel beau dégradé !',
    mount(zones, api) {
      const given = l === 5 ? 1 : 0
      const hand = cards.filter((c) => !order.slice(0, given).includes(c.id))
      mountSequence({ zones, api, cards: hand, order, given, cls: 'gs-cards tablets', placed: (c) => c.html, wrong: () => (down ? 'Cherche la plus foncée de celles qui restent.' : 'Cherche la plus claire de celles qui restent.') })
    },
  }
}
export default game('montessori', 'nuances', 'Les nuances de couleur', '🎨', 'pink', 'Comparer et ranger des nuances d’une même couleur, du plus clair au plus foncé (tablettes de couleur de Montessori).',
  ['Le plus clair ou le plus foncé des trois', 'La même nuance, trois choix', 'Le plus clair ou le plus foncé des quatre', 'La même nuance, six choix', 'Ranger trois nuances, la première est posée', 'Ranger quatre nuances', 'Ranger cinq nuances', 'Cinq nuances, du plus foncé au plus clair', 'Ranger six nuances', 'Sept nuances, du plus foncé au plus clair'], shades)
