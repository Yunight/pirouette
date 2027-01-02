// Ce que Pirouette dit hors des questions : accueil, histoires, albums, atelier, fin de partie.
import { readdirSync, readFileSync } from 'node:fs'
import { ABC_WORDS, LETTER_NAMES } from '../../src/data/letters.js'
import { COLORS, DOT_FIGURES, DRAWINGS, DRAWING_FAMILIES } from '../../src/data/drawings.js'
import { POKEMON } from '../../src/data/pokemon.js'
import { STICKERS } from '../../src/data/stickers.js'
import { GAMES, WORLDS } from '../../src/games/index.js'
import { cleanForSpeech } from '../../src/lib/speech-text.js'
import { itIs } from '../../src/lib/utils.js'
import { MEMORY_THEMES } from '../../src/data/memory-cards.js'
import { worldPhrases } from './phrases.mjs'

const src = new URL('../../src/', import.meta.url)
const NOT_FOR_CHILDREN = /^(parents|parents-access|bilan|carnet|profiles)\.js$/

/** Les phrases complètes écrites telles quelles dans un écran : 'Pas ici ! Regarde bien le dessin.' */
function written(file) {
  const code = readFileSync(new URL(file, src), 'utf8').replace(/^\s*(\/\/|\*|\/\*).*$/gm, '')
  return [...code.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g)]
    .map((m) => m[1] ?? m[2])
    .filter((text) => /[.!?]$/.test(text) && /^\p{Lu}.*\p{L}{2,} \p{L}/u.test(text))
}
const screens = ['views/', 'views/studio/'].flatMap((dir) =>
  readdirSync(new URL(dir, src)).filter((f) => f.endsWith('.js') && !NOT_FOR_CHILDREN.test(f)).map((f) => dir + f),
)

/** Les phrases à trous : les bouts qui les composent, chacun écrit comme il doit être dit. */
const FRAGMENTS = [
  'Tu as gagné', 'Il va dans ton album.', 'Ton album est complet !', 'Maintenant, fais un sans faute pour gagner un Pokémone !', 'Tu as', 'Tu as plus de', '200', 'autocollants !', 'autocollant !', 'Touche-les pour les écouter.',
  'Pokémone !', 'Touche-les pour entendre leur nom.', 'comme', 'Tu as choisi',
  'Bravo ! Tu as tracé', 'Pars du point vert et attrape l’étoile !', 'Trait',
  'Un puzzle de', 'pièces !', 'pièces, sans le dessin sur le plateau !', 'Regarde bien le modèle.', 'Fais glisser chaque pièce à sa place.',
  'Magique !', 'Tu as colorié', 'avec les bonnes couleurs !', 'Touche une couleur, puis les zones qui ont son numéro.', 'Le', "c'est", "Oups ! Ici, c'est", 'Ça fait', 'plusse', 'moins',
  'Retourne deux cartes.', 'Trouve les', 'paires', 'On commence par le', 'Cherche le', "jusqu'au", "Qu'est-ce qui va apparaître ?",
  'On compte de', 'en', 'Relie', 'Relie les points du', "Relie les points dans l'ordre, du", 'On compte à rebours !', 'On commence au',
  "Relie les lettres dans l'ordre de l'alphabet, du", 'Les petites lettres !', "Relie-les dans l'ordre de l'alphabet, du",
  // Les étapes de la carte de l'aventure, et les animaux du choix de l'avatar.
  'Le village.', 'La forêt des sons.', 'L’île aux nombres.', 'Le volcan.', 'Le château.',
  'le renard', 'le panda', 'le lapin', 'le tigre', 'le lion', 'la grenouille', 'le koala', 'le pingouin', 'la licorne', 'le chien', 'le chat', 'le dinosaure',
  "l'orange",
  'Bravo ! Tu sais compter jusqu’à', 'en chinois !', 'En chinois, bonjour se dit',
  // Les paysages de « Mon décor » et les airs de « Mon piano ».
  'La campagne.', 'La mer.', 'L’espace.', 'La montagne.', 'Au clair de la lune.', 'Frère Jacques.', 'Ah ! vous dirai-je, maman.',
]

const parts = (texts) => texts.map((text) => text.split('|').map(cleanForSpeech))

// Encore dans l'enregistrement, mais plus dites depuis l'accueil simplifié : à retirer au prochain enregistrement.
const NOT_SAID_ANYMORE = [
  'Dans les méthodes, il y a des réglettes de couleur, une balance et une imprimerie !',
  'Les méthodes ! Chacune a sa façon d’apprendre. Choisis-en une !',
  "Avec l'aide d'un grand, écris ton prénom. Puis, choisis ton animal !",
]

/** Les premiers écrans : un petit paquet à part, pour que Pirouette parle dès l'arrivée. */
export const homePhrases = () =>
  parts([
    ...NOT_SAID_ANYMORE,
    ...['views/home.js', 'views/world.js', 'views/welcome.js'].flatMap(written),
    'Coucou !', "À quoi on joue aujourd'hui ?", 'Choisis un monde !', 'Tu as déjà joué à', 'On essaie encore ensemble ?',
    ...Object.values(WORLDS).map((w) => w.speech),
    ...GAMES.map((g) => `${g.title}.`),
  ])

/** Ce que l'album dit de chaque autocollant, après son nom : un paquet à part. */
export const stickerPhrases = () => parts(STICKERS.map((s) => s.d))

export function outsidePhrases() {
  const texts = [
    ...NOT_SAID_ANYMORE,
    ...[...screens, 'components/coach.js', 'components/levels.js'].flatMap(written),
    ...FRAGMENTS,
    ...GAMES.map((g) => g.intro).filter(Boolean),
    ...Array.from({ length: 101 }, (_, n) => `${n}`), 'une', 'un',
    ...Object.values(LETTER_NAMES), ...Object.values(ABC_WORDS).map(([word]) => word),
    ...STICKERS.map((s) => `${s.n}.`),
    ...POKEMON.map((p) => `${p.say}.`),
    ...Object.values(COLORS).map((c) => `${c.name}.`),
    ...DRAWING_FAMILIES.map((f) => `${f.name}.`),
    ...DRAWINGS.map((d) => `${itIs(d.name)} !`),
    ...DRAWINGS.map((d) => `${d.name}.`),
    ...DOT_FIGURES.map((f) => `${f.name}.`),
    ...MEMORY_THEMES.flatMap((t) => [t.of, ...t.cards.map(([, name]) => name)]).map((t) => `${t}.`),
  ]
  return [...parts(texts), ...worldPhrases('chinois'), ...worldPhrases('anglais')]
}
