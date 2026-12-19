import { LETTER_NAMES } from '../../data/letters.js'
import { otherSyllables } from '../../data/syllables.js'
import { FIRST_SYLLABLE_WORDS, INITIAL_WORDS } from '../../data/words.js'
import { pickAvoiding, sample, shuffle } from '../../lib/utils.js'

const LETTERS = [...new Set(INITIAL_WORDS.map((x) => x.l))]
// Des lettres dont le son ressemble (b/p, d/t, f/v, m/n…) : les pièges du niveau 6.
const SOUND_ALIKE = [['B', 'P', 'D', 'T'], ['F', 'V', 'S'], ['M', 'N'], ['C', 'G', 'K'], ['L', 'R'], ['J', 'G']]
const soundAlike = (l) => [...new Set(SOUND_ALIKE.filter((g) => g.includes(l)).flat())].filter((x) => x !== l && LETTERS.includes(x))

export default {
  id: 'premier-son',
  world: 'lettres',
  title: 'Le premier son',
  icon: '👂',
  tile: 'tile-pink',
  levels: 10,
  skill: "Repérer le son du début d'un mot et la lettre qui l'écrit, puis sa première syllabe.",
  levelInfo: [
    '3 lettres capitales',
    '4 lettres capitales',
    '4 lettres minuscules',
    '5 lettres minuscules',
    '6 minuscules, sans l’image : on écoute seulement',
    'Sans l’image, des sons qui se ressemblent (b/p, d/t…)',
    'La première syllabe : lapin → « la »',
    'La première syllabe, 5 choix qui se ressemblent',
    'La première syllabe, sans l’image',
    'La première syllabe, sans l’image, 6 choix pièges',
  ],
  intro: 'Écoute bien le début du mot !',

  makeQuestion(level, ctx) {
    if (level >= 7) return firstSyllable(level, ctx)
    const item = pickAvoiding(INITIAL_WORDS, ctx.recent, (x) => x.w)
    const n = [3, 4, 4, 5, 6, 6][level - 1]
    const lower = level >= 3
    const earOnly = level >= 5
    const near = level === 6 ? soundAlike(item.l).slice(0, 3) : []
    const others = [...near, ...sample(LETTERS.filter((l) => l !== item.l && !near.includes(l)), n - 1 - near.length)]
    const show = (l) => (lower ? l.toLowerCase() : l)
    const word = lower ? item.w : item.w.toUpperCase()
    return {
      key: item.w,
      kind: 'letter',
      listen: true,
      prompt: 'Par quelle lettre commence ce mot ?',
      speech: `Par quelle lettre commence le mot | ${item.w} ?`,
      again: `${item.w}.`,
      // Niveaux 5 et 6 : pas d'image, seulement le bouton pour réécouter le mot.
      visual: earOnly ? undefined : `<div class="picture"><span class="emoji-xl">${item.e}</span></div>`,
      afterHtml: `<div class="picture"><span class="emoji-xl">${item.e}</span><span class="word pop-in"><b>${word.charAt(0)}</b>${word.slice(1)}</span></div>`,
      choices: shuffle([item.l, ...others]).map((l) => ({ value: l, label: show(l), aria: `lettre ${l}` })),
      answer: item.l,
      success: `${item.w} commence par la lettre ${LETTER_NAMES[item.l]} !`,
    }
  },
}

// Niveaux 7 à 10 : par quelle syllabe commence le mot ?
function firstSyllable(level, ctx) {
  const item = pickAvoiding(FIRST_SYLLABLE_WORDS, ctx.recent, (x) => x.w)
  const earOnly = level >= 9
  const n = level === 7 ? 4 : level === 10 ? 6 : 5
  const traps = level === 7 ? 0 : level === 10 ? 4 : 3
  const others = otherSyllables(item.s, n, traps)
  const rest = item.w.slice(item.s.length)
  return {
    key: item.w,
    kind: 'syllable',
    listen: true,
    prompt: 'Par quelle syllabe commence ce mot ?',
    speech: `Par quelle syllabe commence le mot | ${item.w} ?`,
    again: `${item.w}.`,
    visual: earOnly ? undefined : `<div class="picture"><span class="emoji-xl">${item.e}</span></div>`,
    afterHtml: `<div class="picture"><span class="emoji-xl">${item.e}</span><span class="word pop-in"><b>${item.s}</b>${rest}</span></div>`,
    choices: shuffle([item.s, ...others]).map((s) => ({ value: s, label: s, aria: s })),
    answer: item.s,
    success: `${item.w} commence par ${item.s} !`,
  }
}
