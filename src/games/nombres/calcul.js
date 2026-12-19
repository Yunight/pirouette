// Petits morceaux partagés par les jeux d'opérations (additions, soustractions, paquets, partage).

/** Des objets dessinés côte à côte. cls : « obj-crossed » pour ceux qu'on enlève. */
export const objs = (e, k, cls = '') => Array.from({ length: k }, () => `<span class="obj-static ${cls}">${e}</span>`).join('')

/**
 * Une boîte blanche d'objets. small : objets en petit (par défaut au-delà de 6). Deux boîtes
 * d'une même question doivent avoir la même taille d'objets, sinon on croit qu'ils sont différents.
 */
export const group = (e, k, cls = '', small = k > 6) => `<div class="objs objs-group story-box ${small ? 'objs-sm' : ''} ${cls}">${objs(e, k)}</div>`

/** Le nombre écrit en grand, avec l'objet en petit (calcul « dans la tête »). */
export const numCard = (k, e, cls = '') => `<div class="story-box story-num ${cls}"><b>${k}</b><span>${e}</span></div>`

/** L'opération écrite : « 2 + 1 = ? ». */
export const writtenEq = (...parts) =>
  `<div class="calc-eq" aria-hidden="true">${parts
    .map((p) => (['+', '−', '='].includes(p) ? `<i>${p}</i>` : p === '?' ? '<b>?</b>' : `<span>${p}</span>`))
    .join('')}</div>`
