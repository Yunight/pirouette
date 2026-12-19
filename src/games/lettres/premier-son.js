import { LETTER_NAMES } from '../../data/letters.js'
import { INITIAL_WORDS } from '../../data/words.js'
import { pickAvoiding, sample, shuffle } from '../../lib/utils.js'

const LETTERS = [...new Set(INITIAL_WORDS.map((x) => x.l))]

export default {
  id: 'premier-son',
  world: 'lettres',
  title: 'Le premier son',
  icon: '👂',
  tile: 'tile-pink',
  levels: 5,
  skill: "Repérer le son du début d'un mot et la lettre qui l'écrit (correspondance lettre-son).",
  levelInfo: ['3 lettres capitales', '4 lettres capitales', '4 lettres minuscules', '5 lettres minuscules', '6 minuscules, sans l’image : on écoute seulement'],
  intro: 'Écoute bien le début du mot !',

  makeQuestion(level, ctx) {
    const item = pickAvoiding(INITIAL_WORDS, ctx.recent, (x) => x.w)
    const n = [3, 4, 4, 5, 6][level - 1]
    const lower = level >= 3
    const earOnly = level === 5
    const others = sample(LETTERS.filter((l) => l !== item.l), n - 1)
    const show = (l) => (lower ? l.toLowerCase() : l)
    const word = lower ? item.w : item.w.toUpperCase()
    return {
      key: item.w,
      kind: 'letter',
      listen: true,
      prompt: 'Par quelle lettre commence ce mot ?',
      speech: `Par quelle lettre commence le mot : ${item.w} ?`,
      again: `${item.w}.`,
      // Niveau 5 : pas d'image, seulement le bouton pour réécouter le mot.
      visual: earOnly ? undefined : `<div class="picture"><span class="emoji-xl">${item.e}</span></div>`,
      afterHtml: `<div class="picture"><span class="emoji-xl">${item.e}</span><span class="word pop-in"><b>${word.charAt(0)}</b>${word.slice(1)}</span></div>`,
      choices: shuffle([item.l, ...others]).map((l) => ({ value: l, label: show(l), aria: `lettre ${l}` })),
      answer: item.l,
      success: `${item.w} commence par la lettre ${LETTER_NAMES[item.l]} !`,
    }
  },
}
