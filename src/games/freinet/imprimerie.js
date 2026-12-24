import { icon } from '../../components/icon.js'
import { LETTER_NAMES } from '../../data/letters.js'
import { pickAvoiding, sample, shuffle } from '../../lib/utils.js'
import { store } from '../../lib/store.js'
import { mountSequence, slots } from '../sequence.js'

// L'imprimerie de la classe Freinet : on compose un mot avec des lettres mobiles, une par une,
// puis on l'imprime. D'abord en recopiant un modèle, puis de mémoire, puis en écoutant les sons.

const SHORT = [['LIT', '🛏️'], ['SAC', '🎒'], ['BOL', '🥣'], ['RAT', '🐀'], ['NID', '🪺'], ['OS', '🦴'], ['VIS', '🔩'], ['DÉ', '🎲'], ['RIZ', '🍚'], ['FIL', '🧵']]
const FOUR = [['MOTO', '🏍️'], ['LUNE', '🌙'], ['PAPA', '👨'], ['LAMA', '🦙'], ['VÉLO', '🚲'], ['KIWI', '🥝'], ['LION', '🦁'], ['ROSE', '🌹'], ['NUIT', '🌃'], ['ROBE', '👗']]
const LONG = [['TOMATE', '🍅'], ['BANANE', '🍌'], ['LAPIN', '🐰'], ['SALADE', '🥗'], ['PIRATE', '🏴‍☠️'], ['CAROTTE', '🥕'], ['TORTUE', '🐢'], ['BALLON', '🎈'], ['CANARD', '🦆'], ['ÉCOLE', '🏫']]
// Des mots qui s'écrivent comme ils se disent : une lettre pour chaque son.
const HEARD = [['MOTO', '🏍️'], ['LAMA', '🦙'], ['JUDO', '🥋'], ['VÉLO', '🚲'], ['KIWI', '🥝'], ['SOFA', '🛋️'], ['TIPI', '⛺'], ['PUMA', '🐆']]
const HEARD_LONG = [['RADIO', '📻'], ['PIANO', '🎹'], ['KOALA', '🐨'], ['KIMONO', '👘'], ['CANARI', '🐤']]
const SYLLABLES = ['MA', 'LI', 'RO', 'PU', 'SO', 'LA', 'MI', 'TO', 'NU', 'RA', 'VO', 'FI', 'BA', 'DU', 'PO', 'LU']
const CONSONANTS = 'BCDFLMNPRSTV'.split('')
const VOWELS = 'AEIOU'.split('')

/** Le nom d'une lettre, dit par la voix (É se dit « é »). */
export const letterName = (l) => (l === 'É' ? 'é' : LETTER_NAMES[l] ?? l.toLowerCase())

/**
 * Des lettres pièges : des lettres qui ne sont pas dans le mot, de la même sorte (voyelle, consonne).
 * Pas de C pour un mot en K : à l'oreille, « kiwi » pourrait commencer par un C.
 */
export function distractors(word, count) {
  const inWord = new Set(word)
  const vowels = VOWELS.filter((l) => !inWord.has(l))
  const consonants = CONSONANTS.filter((l) => !inWord.has(l) && !(l === 'C' && inWord.has('K')))
  return sample([...sample(vowels, Math.ceil(count / 2)), ...sample(consonants, count)], count)
}

/** Le prénom de l'enfant s'il ne contient que des lettres (on l'écrit en capitales). */
export function nameWord() {
  const name = String(store.state?.profile?.name ?? '').trim().toUpperCase()
  return /^[A-ZÀ-ÖØ-Ý]{2,9}$/.test(name) ? name : null
}

const LEVELS = [
  { words: SHORT, model: 'show', extra: 2 },
  { words: FOUR, model: 'show', extra: 3 },
  { words: LONG, model: 'show', extra: 3 },
  { words: FOUR, model: 'show', extra: 3, name: true },
  { words: FOUR, model: 'hide', extra: 3 },
  { syllables: true, extra: 3 },
  { words: HEARD, model: 'none', extra: 3 },
  { words: FOUR, model: 'show', extra: 3, lower: true },
  { words: LONG, model: 'hide', extra: 4 },
  { words: HEARD_LONG, model: 'none', extra: 5 },
]

export default {
  id: 'imprimerie',
  world: 'freinet',
  title: "L'imprimerie",
  icon: '🔤',
  tile: 'tile-coral',
  levels: 10,
  skill: 'Écrire un mot en capitales avec des lettres mobiles : copier un modèle, écrire son prénom, écrire de mémoire, puis encoder une syllabe ou un mot entendu.',
  levelInfo: [
    'Recopie un petit mot (2 ou 3 lettres)',
    'Recopie un mot de 4 lettres',
    'Recopie un mot plus long',
    'Imprime ton prénom',
    'Le mot se cache : regarde-le, puis imprime-le',
    'Écris la syllabe que tu entends (MA, LI…)',
    'Écris le mot que tu entends (MOTO, LAMA…)',
    'Le modèle en minuscules : trouve les capitales',
    'Un mot long, de mémoire',
    'Un mot long que tu entends, beaucoup de lettres pièges',
  ],
  intro: 'Bienvenue à l’imprimerie ! On pose les lettres une par une.',

  makeQuestion(level, ctx) {
    const cfg = LEVELS[level - 1]
    let word
    let e = ''
    if (cfg.syllables) {
      word = pickAvoiding(SYLLABLES, ctx.recent)
    } else {
      const named = cfg.name ? nameWord() : null
      const useName = named && (Math.random() < 0.5 || ctx.recent.length === 0) && !ctx.recent.includes(named)
      if (useName) word = named
      else [word, e] = pickAvoiding(cfg.words, ctx.recent, (w) => w[0])
    }
    const isName = cfg.name && word === nameWord()
    const letters = [...word]
    const cards = shuffle([...letters, ...distractors(word, cfg.extra)]).map((l) => ({ id: l, html: `<span class="pr-letter">${l}</span>`, aria: letterName(l) }))
    const heard = cfg.model === 'none' || cfg.syllables
    const spokenWord = cfg.syllables ? word.toLowerCase() : isName ? word.charAt(0) + word.slice(1).toLowerCase() : word.toLowerCase()
    const model = cfg.lower ? word.toLowerCase() : word
    const printed = `<div class="pr-zone"><p class="pr-paper">${e ? `<span aria-hidden="true">${e}</span> ` : ''}${word}</p></div>`

    return {
      type: 'custom',
      key: word,
      answer: word,
      prompt: heard
        ? `Écris ${cfg.syllables ? 'la syllabe' : 'le mot'} que tu entends ${e ? `<span aria-hidden="true">${e}</span>` : ''}`
        : isName
          ? 'Imprime <b>ton prénom</b>'
          : cfg.model === 'hide'
            ? 'Regarde bien le mot, puis imprime-le'
            : 'Imprime ce mot',
      speech: heard
        ? cfg.syllables
          ? `Écris la syllabe | ${spokenWord}.`
          : `Écris le mot | ${spokenWord}. | Écoute bien chaque son.`
        : isName
          ? `Imprime ton prénom : | ${spokenWord} !`
          : cfg.model === 'hide'
            ? `Regarde bien le mot ${spokenWord}. | Il va se cacher. Puis imprime-le !`
            : cfg.lower
              ? `Voici le mot ${spokenWord}, en petites lettres. | Imprime-le avec les grandes lettres.`
              : `Imprime le mot | ${spokenWord}.`,
      again: heard ? `${spokenWord}.` : 'Cherche la lettre suivante.',
      success: isName ? `Bravo ! Tu as imprimé ton prénom, ${spokenWord} !` : `Bravo ! Tu as imprimé ${cfg.syllables ? 'la syllabe' : 'le mot'} ${spokenWord} !`,

      mount(zones, api) {
        const hide = cfg.model === 'hide'
        zones.visual.innerHTML = `<div class="pr-zone">
          ${heard ? `<button type="button" class="pr-listen" data-listen-word aria-label="Écouter encore">${icon('sound')} ${e ? `<span aria-hidden="true">${e}</span>` : ''}</button>` : `<button type="button" class="pr-model ${hide ? 'pr-hide' : ''} ${cfg.lower ? 'pr-lower' : ''}" data-model aria-label="Revoir le mot">${e && !hide ? `<span aria-hidden="true">${e}</span>` : ''}<span class="pr-word">${model}</span>${hide ? '<span class="pr-eye" aria-hidden="true">👀</span>' : ''}</button>`}
          <div class="pr-stick" aria-label="Le composteur">${slots(letters.length, { cls: 'pr-slot' })}</div>
        </div>`
        zones.visual.querySelector('[data-listen-word]')?.addEventListener('click', () => {
          api.sfx.tap()
          api.say(spokenWord)
        })
        // De mémoire : on peut revoir le mot un instant en le touchant.
        const modelEl = zones.visual.querySelector('[data-model]')
        modelEl?.addEventListener('click', () => {
          if (!hide) return api.say(spokenWord)
          modelEl.classList.remove('pr-hide')
          void modelEl.offsetWidth
          modelEl.classList.add('pr-hide')
        })
        mountSequence({
          zones,
          api,
          cls: `seq-letters ${cards.length > 8 ? 'seq-many' : ''}`,
          cards,
          order: letters,
          placed: (c) => `<span class="pr-letter">${c.id}</span>`,
          said: (c) => letterName(c.id),
          wrong: (c) =>
            heard
              ? `Pas ${letterName(c.id)}. Écoute : | ${spokenWord}.`
              : hide
                ? `Pas ${letterName(c.id)}. Touche le mot pour le revoir !`
                : `Ce n'est pas ${letterName(c.id)}. Regarde la lettre suivante du modèle.`,
        })
      },
      afterHtml: printed,
    }
  },
}

