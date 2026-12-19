export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

/**
 * Nom des lettres tel qu'on les dit en français, écrit pour la synthèse vocale.
 * Uniquement des écritures qu'une voix sait lire : de vrais mots qui ont le bon son
 * (« elle » pour L, « aime » pour M…) ou des écritures régulières (« bé », « zède »).
 * Jamais d'écriture inventée comme « èl » : certaines voix l'épellent (« e accent grave, l »).
 * Q s'écrit « cu » (comme dans « cube ») : « ku » était lu à l'anglaise, « cou ».
 */
export const LETTER_NAMES = {
  A: 'a', B: 'bé', C: 'cé', D: 'dé', E: 'euh', F: 'effe', G: 'gé', H: 'hache', I: 'i',
  J: 'ji', K: 'ka', L: 'elle', M: 'aime', N: 'haine', O: 'o', P: 'pé', Q: 'cu', R: 'erre',
  S: 'esse', T: 'thé', U: 'u', V: 'vé', W: 'double vé', X: 'ixe', Y: 'i grec', Z: 'zède',
}

/** Lettres capitales faciles à confondre entre elles. */
export const CONFUSABLE_UPPER = [
  ['E', 'F'], ['M', 'N', 'W'], ['O', 'Q', 'C', 'G'], ['P', 'R', 'B', 'D'],
  ['V', 'U', 'Y'], ['I', 'L', 'T', 'J'], ['K', 'X'], ['S', 'Z'], ['H', 'A'],
]

/** Lettres script (minuscules) faciles à confondre : le fameux b / d / p / q. */
export const CONFUSABLE_LOWER = [
  ['b', 'd', 'p', 'q'], ['n', 'u', 'm', 'h'], ['i', 'l', 'j', 't'], ['a', 'o', 'e', 'c'],
  ['v', 'w', 'y'], ['f', 't'], ['s', 'z'], ['g', 'q'], ['k', 'x'], ['r', 'n'],
]

/** Lettres dont la minuscule ressemble à la majuscule (niveau 1 des jumelles). */
export const SAME_SHAPE = ['C', 'O', 'S', 'U', 'V', 'W', 'X', 'Z', 'K', 'P']

export function confusableWith(letter, lower = false) {
  const groups = lower ? CONFUSABLE_LOWER : CONFUSABLE_UPPER
  const l = lower ? letter.toLowerCase() : letter
  const out = new Set()
  for (const g of groups) if (g.includes(l)) g.forEach((x) => x !== l && out.add(x.toUpperCase()))
  return [...out]
}

/** Un mot exemple par lettre, pour l'abécédaire. */
export const ABC_WORDS = {
  A: ['avion', '✈️'], B: ['ballon', '🎈'], C: ['cadeau', '🎁'], D: ['dauphin', '🐬'],
  E: ['éléphant', '🐘'], F: ['fraise', '🍓'], G: ['gâteau', '🎂'], H: ['hibou', '🦉'],
  I: ['île', '🏝️'], J: ['jus', '🧃'], K: ['koala', '🐨'], L: ['lapin', '🐰'],
  M: ['maison', '🏠'], N: ['nuage', '☁️'], O: ['orange', '🍊'], P: ['pomme', '🍎'],
  Q: ['quatre', '4️⃣'], R: ['robot', '🤖'], S: ['soleil', '☀️'], T: ['tortue', '🐢'],
  U: ['usine', '🏭'], V: ['vache', '🐄'], W: ['wagon', '🚃'], X: ['xylophone', '🎶'],
  Y: ['yoyo', '🪀'], Z: ['zèbre', '🦓'],
}
