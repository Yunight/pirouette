// Les morceaux de phrases à enregistrer pour les jeux qui ont une voix enregistrée.
// Lancer « node scripts/voix/morceaux.mjs > morceaux.json », puis voir enregistrer.py.
import { SYLLABLE_WORDS } from '../../src/data/words.js'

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

if (process.argv[1]?.endsWith('morceaux.mjs')) console.log(JSON.stringify(syllablePieces(), null, 1))
