import { handUrl } from '../../data/mains.js'

// Les images de la méthode heuristique (MHM) : des mains qui montrent les nombres avec les doigts,
// des faces de dé, des dominos. On manipule, on dit avec des mots, puis on calcule dans sa tête.

/** Une main qui montre k doigts (0 à 5), dans l'ordre où on compte en France : le pouce d'abord. mirror : l'autre main. */
export const hand = (k, { mirror = false, friend = false } = {}) =>
  `<img class="hand ${mirror ? 'is-mirror' : ''}" src="${handUrl(`${friend ? 'ami-' : ''}${k}`)}" width="272" height="320" data-up="${k}" alt="" draggable="false">`

/** Deux mains pour montrer n (jusqu'à 10) : 5 sur la première, le reste sur la seconde. */
export function hands(n, { split = null, cls = '', friend = false } = {}) {
  const [a, b] = split ?? (n <= 5 ? [n, 0] : [5, n - 5])
  return `<span class="hands ${cls}" role="img" aria-label="${n} doigts">${hand(a, { mirror: true, friend })}${n > 5 || split ? hand(b, { friend }) : ''}</span>`
}

// Les points d'un dé, sur une grille de 3 × 3.
const PIPS = {
  0: [],
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
}

/** Une face de dé (de 0 à 6 points). */
export const die = (n, cls = '') =>
  `<span class="die ${cls}" role="img" aria-label="${n} points">${Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[n].includes(i) ? 'on' : ''}"></i>`).join('')}</span>`

/** Un domino : deux moitiés de dé. */
export const domino = (a, b, cls = '') => `<span class="domino ${cls}" role="img" aria-label="${a} et ${b}">${die(a, 'die-half')}<b></b>${die(b, 'die-half')}</span>`
