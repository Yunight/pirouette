import { sample, shuffle } from '../lib/utils.js'

// Syllabes simples « consonne + voyelle », faciles à lire et à dire pour la voix.
const CONSONANTS = ['b', 'd', 'f', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v']
const VOWELS = ['a', 'i', 'o', 'u', 'é']
export const SYLLABLES = CONSONANTS.flatMap((c) => VOWELS.map((v) => c + v))

// Consonnes qui se ressemblent à l'oreille ou à l'œil (b/d/p, m/n, f/v…).
const NEAR = { b: 'dp', d: 'bt', p: 'bt', t: 'dp', f: 'vt', v: 'fb', m: 'n', n: 'mr', l: 'rt', r: 'ln', s: 'f' }

/** Des syllabes pièges : même consonne et autre voyelle, ou même voyelle et consonne voisine. */
export function lookalikeSyllables(s) {
  const [c, v] = [s[0], s.slice(1)]
  const sameC = VOWELS.filter((x) => x !== v).map((x) => c + x)
  const sameV = (NEAR[c] ?? '').split('').map((x) => x + v)
  return shuffle([...sameV, ...sameC]).filter((x) => SYLLABLES.includes(x) && x !== s)
}

/** n - 1 autres syllabes, avec `traps` syllabes pièges. */
export function otherSyllables(s, n, traps = 0) {
  const near = lookalikeSyllables(s).slice(0, traps)
  const rest = sample(SYLLABLES.filter((x) => x !== s && !near.includes(x)), n - 1 - near.length)
  return [...near, ...rest]
}

/** n - 1 autres mots ; avec `close`, des mots qui commencent par la même lettre ou ont la même longueur. */
export function otherWords(word, pool, n, close = false) {
  const others = pool.filter((x) => x.w !== word.w)
  if (!close) return sample(others, n - 1)
  const score = (x) => (x.w[0] === word.w[0] ? 2 : 0) + (Math.abs(x.w.length - word.w.length) <= 1 ? 1 : 0) + Math.random()
  return [...others].sort((a, b) => score(b) - score(a)).slice(0, n - 1)
}
