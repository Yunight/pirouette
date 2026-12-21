// Les réglettes Cuisenaire : une couleur par longueur, de 1 (le cube blanc) à 10 (l'orange).
// Elles n'ont pas de graduations : pour savoir combien vaut une réglette, on la compare aux autres
// ou on la mesure avec des cubes blancs. Toutes partagent la même unité (--cz-u) pour qu'on puisse
// comparer une réglette de la consigne avec celles des réponses.

export const CZ = [
  null,
  { n: 'blanche', p: 'blanches', c: '#f6f2e7' },
  { n: 'rouge', p: 'rouges', c: '#e53935' },
  { n: 'vert clair', p: 'vert clair', c: '#7cc243' },
  { n: 'rose', p: 'roses', c: '#d86cc8' },
  { n: 'jaune', p: 'jaunes', c: '#ffd21f' },
  { n: 'vert foncé', p: 'vert foncé', c: '#2e7d32' },
  { n: 'noire', p: 'noires', c: '#2b2b2b' },
  { n: 'marron', p: 'marron', c: '#8d5524' },
  { n: 'bleue', p: 'bleues', c: '#1e5fd0' },
  { n: 'orange', p: 'orange', c: '#ff8a00' },
]

/** « la rouge », « la vert clair »… et « l'orange » (on élide devant une voyelle). */
export const theRod = (n) => (/^[aeiou]/.test(CZ[n].n) ? `l'${CZ[n].n}` : `la ${CZ[n].n}`)

/** « la rouge, la blanche et la rose » ; marche aussi pour des nombres : « 2, 1 et 4 ». */
export const listOf = (items) => (items.length < 2 ? String(items[0] ?? '') : `${items.slice(0, -1).join(', ')} et ${items.at(-1)}`)

/** Une réglette de longueur n. */
export const cz = (n, cls = '') => `<span class="cz cz-${n} ${cls}" style="--n:${n}" aria-hidden="true"></span>`

/** Une ligne de cubes blancs, pour mesurer. */
export const cubes = (n) => `<span class="cz-cubes" style="--n:${n}" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`

/** Une place vide : de la bonne longueur (on peut mesurer à l'œil), ou juste un « ? ». */
export const czSlot = (n, sized = true) =>
  `<span class="cz-slot ${sized ? '' : 'cz-slot-free'}" style="--n:${sized ? n : 1.6}">?</span>`

/** Une ligne de réglettes collées. */
export const czRow = (html, cls = '') => `<div class="cz-row ${cls}">${html}</div>`

/** Une réponse « réglette ». */
export const rodChoice = (n, cls = '') => ({ value: n, label: cz(n, cls), aria: `La réglette ${CZ[n].n}` })

/** Une pastille de couleur, toutes de la même taille : on ne peut pas tricher avec la longueur. */
export const swatch = (n) => ({ value: n, label: `<span class="cz-swatch cz-${n}" aria-hidden="true"></span>`, aria: `La couleur ${CZ[n].n}` })
