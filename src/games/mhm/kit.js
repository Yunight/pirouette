// Les images de la méthode heuristique (MHM) : des mains qui montrent les nombres avec les doigts,
// des faces de dé, des dominos. On manipule, on dit avec des mots, puis on calcule dans sa tête.

// Les doigts levés, dans l'ordre où on compte en France : le pouce d'abord, puis l'index…
const FINGERS = [
  // [x, hauteur levé] pour l'index, le majeur, l'annulaire et l'auriculaire.
  [27, 40],
  [41, 46],
  [55, 42],
  [68, 32],
]

/** Une main qui montre k doigts (0 à 5). mirror : la main gauche. */
export function hand(k, { mirror = false, color = '#ffd2a6', cls = '' } = {}) {
  const up = (i) => k > i // i = 0 : le pouce
  const fingers = FINGERS.map(([x, h], i) => {
    const raised = up(i + 1)
    const top = raised ? 62 - h : 52
    return `<rect x="${x - 6}" y="${top}" width="12" height="${raised ? h + 10 : 16}" rx="6" class="${raised ? 'f-up' : 'f-down'}"/>`
  }).join('')
  const thumb = up(0)
    ? '<rect x="2" y="56" width="30" height="12" rx="6" transform="rotate(-35 18 62)" class="f-up"/>'
    : '<rect x="16" y="66" width="22" height="11" rx="5.5" class="f-down"/>'
  return `<svg class="hand ${cls}" viewBox="0 0 90 110" style="--skin:${color}" aria-hidden="true">
    <g ${mirror ? 'transform="translate(90 0) scale(-1 1)"' : ''}>
      ${fingers}
      <rect x="18" y="56" width="58" height="48" rx="18" class="palm"/>
      ${thumb}
    </g>
  </svg>`
}

/** Deux mains pour montrer n (jusqu'à 10) : 5 sur la première, le reste sur la seconde. */
export function hands(n, { split = null, cls = '' } = {}) {
  const [a, b] = split ?? (n <= 5 ? [n, 0] : [5, n - 5])
  return `<span class="hands ${cls}" role="img" aria-label="${n} doigts">${hand(a, { mirror: true })}${n > 5 || split ? hand(b) : ''}</span>`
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
