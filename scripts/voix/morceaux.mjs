// Les morceaux de phrases à enregistrer pour les jeux qui ont une voix enregistrée.
// Lancer « node scripts/voix/morceaux.mjs monde > morceaux.json » (sans nom de monde : les six jeux écrits
// à la main), puis voir enregistrer.py.
import { createHash } from 'node:crypto'
import { INITIAL_WORDS, FIRST_SYLLABLE_WORDS, READ_WORDS, SYLLABLE_WORDS } from '../../src/data/words.js'
import { LETTER_NAMES } from '../../src/data/letters.js'
import { SYLLABLES } from '../../src/data/syllables.js'
import { HEADS, REAL, WITHOUT_FIRST, WITHOUT_LAST } from '../../src/games/gs/mots.js'
import { clipKey } from '../../src/lib/clip-plan.js'
import { cleanForSpeech } from '../../src/lib/speech-text.js'
import { homePhrases, outsidePhrases, stickerPhrases } from './dehors.mjs'
import { cutPhrases, foreignPhrases, worldPhrases } from './phrases.mjs'

const NUMBERS = ['', '', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept']

// Un mot seul est dit trop vite : on le fait dire après une petite phrase, que paquet.py coupe ensuite.
const alone = (word) => ({ text: word, spoken: `Écoute bien ce mot : ${word}.`, cut: true })

/** Ce que la mascotte dit dans tous les jeux. */
const COMMON = [
  'Bravo !', 'Super !', 'Génial !', 'Bien joué !', 'Excellent !', 'Waouh !', 'Trop fort !', 'Parfait !', 'Magnifique !', 'Youpi !',
  'Oups ! Essaie encore.', 'Presque ! Encore un essai.', "Hmm, ce n'est pas ça. Essaie encore !", 'Pas tout à fait… Essaie encore !',
  'Dis le mot lentement. Frappe une fois pour chaque morceau.',
  'Tu as gagné toutes les étoiles !',
  'Tu as gagné une étoile !',
  ...[2, 3, 4].map((n) => `Tu as gagné ${n} étoiles !`),
  'Tu as fini !',
  'Tu as bien travaillé ! Bravo pour tes efforts !',
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `Tu passes au niveau ${n} !`),
  "C'est un peu plus difficile maintenant.",
  'Touche la pochette surprise !',
  'Sans faute ! Un Pokémone se cache dans la pochette dorée !',
  'Choisis un nombre pour t’entraîner. Tu peux aussi revenir au mode automatique.',
]

/** Les jeux dont les morceaux sont écrits à la main, ci-dessous. */
export const LETTER_GAMES = ['syllabes', 'syllabes-magiques', 'trouve-lettre', 'jumelles', 'premier-son', 'lettre-cachee']

/**
 * Tout ce que dit « Tape les syllabes », sauf le nom des autocollants et des Pokémon gagnés.
 * text : ce que l'appli écrit ; spoken : ce que lit la voix, si c'est différent ; cut : garder seulement la fin.
 */
export function syllablePieces() {
  const chants = SYLLABLE_WORDS.filter((x) => x.say.length > 1).map((x) => `${x.say.join(', ')} !`)
  return [
    ...SYLLABLE_WORDS.map((x) => alone(x.w)),
    alone('ou'),
    alone('et'),
    ...chants,
    'Écoute :',
    'Tape une fois pour chaque morceau du mot, puis touche le nombre.',
    'Quel mot a le plus de syllabes ?',
    ...[2, 3, 4].map((n) => `Quel mot a ${n} syllabes ?`),
    'Combien de syllabes en tout ?',
    'Une seule syllabe !',
    'Une syllabe !',
    ...[2, 3, 4].map((n) => ({ text: `${n} syllabes !`, spoken: `${NUMBERS[n]} syllabes !` })),
    ...[2, 3, 4, 5, 6, 7].map((n) => ({ text: `${n} syllabes en tout !`, spoken: `${NUMBERS[n]} syllabes en tout !` })),
    ...COMMON,
  ].map((piece) => (typeof piece === 'string' ? { text: piece } : piece))
}

const sound = (text) => ({ text, spoken: `Écoute bien ce son : ${text}.`, cut: true })

/** Ce que disent « Syllabes magiques », « Trouve la lettre », « Les jumelles », « Le premier son » et « La lettre cachée ». */
function letterPieces() {
  const words = [...INITIAL_WORDS, ...FIRST_SYLLABLE_WORDS, ...READ_WORDS].map((x) => x.w)
  const cuts = [...WITHOUT_FIRST, ...WITHOUT_LAST]
  const heads = HEADS.map((w) => SYLLABLE_WORDS.find((x) => x.w === w).say)
  return [
    ...Object.values(LETTER_NAMES).map(sound),
    ...[...words, ...cuts.flatMap(([whole, , rest]) => [whole, rest])].map(alone),
    ...[...SYLLABLES, ...FIRST_SYLLABLE_WORDS.map((x) => x.s), ...cuts.map((x) => x[4])].map(sound),
    ...SYLLABLE_WORDS.filter((x) => [2, 3].includes(x.say.length)).flatMap((x) => x.say).map(sound),
    // Les animaux mélangés : « lagon », « drapin »…
    ...heads.flatMap((a) => heads.filter((b) => b !== a).map((b) => a[0] + b[1])).filter((mix) => !REAL.includes(mix)).map(alone),
    'Trouve la lettre :', 'Trouve la syllabe :', 'Trouve le mot :', 'La lettre :', 'Voici la lettre :',
    "C'est la lettre…", "C'est la syllabe…", 'Tu as lu le mot…', "C'est le mot…",
    'en majuscule.', 'en minuscule.', 'en majuscules.', 'en minuscules.', 'majuscule et…', 'minuscule.',
    'Voici un mot en majuscules.', 'Voici un mot en minuscules.',
    'Trouve la même lettre.', 'Trouve le même mot.', 'Trouve sa jumelle.', 'Ce sont des jumelles !',
    'Regarde le modèle.', 'Cherche la même lettre dans une autre écriture.',
    'Une barre à gauche et deux ventres à droite.', 'Une barre à gauche et un seul grand ventre à droite.',
    'Une barre à gauche et un ventre en haut.', 'Deux traits penchés reliés par une petite barre.',
    'Cherche une lettre toute ronde.', 'Une barre couchée en haut et une barre debout au milieu.',
    'Par quelle lettre commence le mot :', 'Par quelle syllabe commence le mot :', 'commence par la lettre…', 'commence par…',
    'Quelle lettre se cache ?', 'Quelle lettre vient juste après la lettre :', 'Quelle lettre vient juste avant la lettre :',
    "Attention, l'alphabet est à l'envers !", 'Attention, on saute une lettre à chaque fois !',
    'Colle les morceaux.', 'Quel mot entends-tu ?', 'Les morceaux sont mélangés.', 'Quel est le mot ?',
    'Dis…', 'Enlève au début…', 'Enlève à la fin…', 'Que reste-t-il ?', 'Prends…', 'Ajoute devant…', 'sans…', alone("c'est"),
    'Voici un animal rigolo, le…', "Il a le début d'un animal, et la fin d'un autre.", 'Lesquels ?',
    "c'est le début de…", 'et la fin de…',
  ].map((piece) => (typeof piece === 'string' ? { text: piece } : piece))
}

const once = (pieces) => {
  const byKey = new Map()
  for (const piece of pieces.map((p) => ({ ...p, text: cleanForSpeech(p.text) }))) {
    const key = clipKey(piece.text)
    if (!byKey.has(key)) byKey.set(key, { ...piece, file: `${createHash('sha1').update(key).digest('hex').slice(0, 12)}.wav` })
  }
  return [...byKey.values()]
}

/** Les morceaux des six premiers jeux de lettres, écrits à la main. */
export const letterPack = () => once([...syllablePieces(), ...letterPieces()])

/** Un morceau que les jeux de lettres ont déjà s'enregistre de la même façon : les paquets partagent les fichiers. */
const shared = (pieces) => {
  const known = new Map(letterPack().map((p) => [p.file, p]))
  return once(pieces).map((p) => known.get(p.file) ?? p)
}

/** Ce que doit savoir dire un paquet : « accueil », « partout » (hors des questions), « album » ou un monde. */
export function phrasesOf(name) {
  if (!drawn.has(name)) drawn.set(name, FOREIGN[name] ? foreignPhrases(name) : name === 'accueil' ? homePhrases() : name === 'partout' ? outsidePhrases() : name === 'album' ? stickerPhrases() : worldPhrases(name, LETTER_GAMES))
  return drawn.get(name)
}
const drawn = new Map() // tirer des milliers de questions est long : une seule fois par monde

/** Un mot étranger seul est dit trop vite, lui aussi : on ne garde que la fin de la phrase. */
const FOREIGN = { en: (word) => `Listen to this word: ${word}.`, zh: (word) => `请听：${word}。` }
/** Dits seuls : à la fin de la phrase, leur dernière consonne ne s'entend pas. */
const SHOUTED = ['cake', 'eight', 'white']
/** Et celui-ci n'est net qu'après une autre phrase. */
const AFTER = { sock: 'One shoe, and one: sock.' }
const foreignPack = (lang) =>
  once(
    phrasesOf(lang)
      .flat()
      .flatMap((text) => (lang === 'zh' ? text.split(' ') : [text]))
      .map((text) => (/[.!?]$/.test(text) ? { text } : SHOUTED.includes(text) ? { text, spoken: `${text}!` } : { text, spoken: AFTER[text] ?? FOREIGN[lang](text), cut: true })),
  )

/** Les morceaux d'un monde (ou de « partout », hors des questions) : ses phrases tirées au sort, et ce que la mascotte dit dans tous les jeux. */
export function worldPack(world) {
  if (FOREIGN[world]) return foreignPack(world)
  // Une description se lit d'un trait, sans la couper.
  if (world === 'album') return once(phrasesOf(world).flat().map((text) => ({ text })))
  const texts = [...cutPhrases(phrasesOf(world)).values()].map((text) => {
    const word = text.replace(/[\s.,!?…:;]+$/, '')
    if (/^\d+$/.test(word)) return { text: word, spoken: `Écoute bien ce nombre : ${word}.`, cut: true }
    // Un mot seul est dit trop vite.
    return /^\S{1,14}$/.test(word) || word.length < 9 ? alone(word) : { text }
  })
  // Les écrans partagent leurs paquets : « partout » ne répète pas « accueil ».
  if (world === 'accueil') return shared(texts)
  const pieces = shared([...COMMON.map((text) => ({ text })), ...texts])
  if (world !== 'partout') return pieces
  const atHome = new Set(worldPack('accueil').map((p) => p.file))
  return pieces.filter((p) => !atHome.has(p.file))
}

if (process.argv[1]?.endsWith('morceaux.mjs')) {
  const [, , name] = process.argv
  console.log(JSON.stringify(name ? worldPack(name) : letterPack(), null, 1))
}
