// Les morceaux de phrases à enregistrer pour les jeux qui ont une voix enregistrée.
// Lancer « node scripts/voix/morceaux.mjs > morceaux.json », puis voir enregistrer.py.
import { INITIAL_WORDS, FIRST_SYLLABLE_WORDS, READ_WORDS, SYLLABLE_WORDS } from '../../src/data/words.js'
import { LETTER_NAMES } from '../../src/data/letters.js'
import { SYLLABLES } from '../../src/data/syllables.js'
import { HEADS, REAL, WITHOUT_FIRST, WITHOUT_LAST } from '../../src/games/gs/mots.js'
import { clipKey } from '../../src/lib/clip-key.js'

const NUMBERS = ['', '', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept']

// Un mot seul est dit trop vite : on le fait dire après une petite phrase, que paquet.py coupe ensuite.
const alone = (word) => ({ text: word, spoken: `Écoute bien ce mot : ${word}.`, cut: true })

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
    'Dis…', 'Enlève au début…', 'Enlève à la fin…', 'Que reste-t-il ?', 'Prends…', 'Ajoute devant…', 'sans…', "c'est…",
    'Voici un animal rigolo, le…', "Il a le début d'un animal, et la fin d'un autre.", 'Lesquels ?',
    "c'est le début de…", 'et la fin de…',
  ].map((piece) => (typeof piece === 'string' ? { text: piece } : piece))
}

/** Tous les morceaux, chacun une seule fois. */
export function allPieces() {
  const pieces = new Map()
  for (const piece of [...syllablePieces(), ...letterPieces()]) {
    const key = clipKey(piece.text)
    if (!pieces.has(key)) pieces.set(key, piece)
  }
  return [...pieces.values()]
}

if (process.argv[1]?.endsWith('morceaux.mjs')) console.log(JSON.stringify(allPieces(), null, 1))
