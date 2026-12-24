// Les images de la méthode de Singapour : le cadre à 10, le lien des nombres (le tout et ses parties)
// et le modèle en barres. Chaque jeu passe du concret (des objets) à l'imagé puis à l'abstrait (des nombres).

/** Un cadre à 5 ou à 10 cases, rempli ligne par ligne. color : 'red' ou 'blue'. */
export function tenFrame(n, size = 10, color = 'red') {
  return `<div class="frame frame-${size}" role="img" aria-label="${n} jetons">${Array.from(
    { length: size },
    (_, i) => `<span class="frame-cell">${i < n ? `<i class="frame-token token-${color}"></i>` : ''}</span>`,
  ).join('')}</div>`
}

/** L'écart entre deux objets pour que k objets tiennent dans un rond de rayon r. */
function stepFor(k, r) {
  const cols = Math.ceil(Math.sqrt(k))
  const rows = Math.ceil(k / cols)
  return Math.min((1.45 * r) / cols, (1.45 * r) / rows)
}

/**
 * Des objets rangés dans un rond du lien des nombres (x, y : son centre, r : son rayon).
 * step : l'écart entre deux objets, le même dans tous les ronds pour que les objets aient tous la même taille.
 */
function objectsIn(k, e, x, y, r, step = stepFor(k, r)) {
  const cols = Math.ceil(Math.sqrt(k))
  const rows = Math.ceil(k / cols)
  const out = []
  for (let i = 0; i < k; i++) {
    const row = Math.floor(i / cols)
    const inRow = Math.min(cols, k - row * cols)
    const cx = x + (i % cols - (inRow - 1) / 2) * step
    const cy = y + (row - (rows - 1) / 2) * step
    out.push(`<text x="${cx}" y="${cy}" font-size="${step * 0.92}" dominant-baseline="central" text-anchor="middle">${e}</text>`)
  }
  return out.join('')
}

/**
 * Le lien des nombres : le tout en haut, ses parties en dessous.
 * whole, parts : des nombres ; missing : 'whole', l'indice de la partie cachée (« ? »), ou 'parts' (toutes les parties).
 * e : l'objet à dessiner dans les ronds (sinon, on écrit les nombres).
 */
export function numberBond({ whole, parts, missing, e = null }) {
  const W = 320
  const top = { x: W / 2, y: 62, r: 54 }
  const xs = parts.length === 3 ? [58, 160, 262] : [80, 240]
  const bottom = parts.map((v, i) => ({ x: xs[i], y: 196, r: parts.length === 3 ? 44 : 50, v }))
  const hidden = (i) => missing === i || missing === 'parts'
  // Le rond le plus rempli fixe la taille des objets pour tous les ronds.
  const step = Math.min(stepFor(whole, top.r), ...bottom.map((c) => stepFor(c.v, c.r)))
  const content = (c, v, hidden, extra = '') => {
    if (hidden) return `<text x="${c.x}" y="${c.y}" class="bond-q" dominant-baseline="central" text-anchor="middle">?</text>`
    if (e) return objectsIn(v, e, c.x, c.y, c.r, step)
    return `<text x="${c.x}" y="${c.y}" class="bond-num ${extra}" dominant-baseline="central" text-anchor="middle">${v}</text>`
  }
  return `<svg class="bond" viewBox="0 0 ${W} 250" role="img" aria-label="Le tout et ses parties">
    ${bottom.map((c) => `<line x1="${top.x}" y1="${top.y}" x2="${c.x}" y2="${c.y}" class="bond-line"/>`).join('')}
    <circle cx="${top.x}" cy="${top.y}" r="${top.r}" class="bond-whole ${missing === 'whole' ? 'bond-missing' : ''}"/>
    ${bottom.map((c, i) => `<circle cx="${c.x}" cy="${c.y}" r="${c.r}" class="bond-part ${hidden(i) ? 'bond-missing' : ''}"/>`).join('')}
    ${content(top, whole, missing === 'whole')}
    ${bottom.map((c, i) => content(c, c.v, hidden(i))).join('')}
  </svg>`
}

/**
 * Une barre du modèle en barres : une suite de morceaux.
 * Chaque morceau : { n, color, units (cases visibles), dashed (cases vides à compter), label }.
 */
export function bar(segments) {
  return `<div class="bar">${segments
    .map((s) => {
      const inside = s.units || s.dashed ? Array.from({ length: s.n }, () => '<i class="bar-unit"></i>').join('') : `<b>${s.label ?? s.n}</b>`
      return `<div class="bar-seg seg-${s.color} ${s.dashed ? 'seg-dashed' : ''} ${s.units || s.dashed ? '' : 'seg-plain'}" style="--n:${s.n}">${inside}</div>`
    })
    .join('')}</div>`
}

/** Une accolade sur une partie de la barre : de la case from, sur n cases, au-dessus ou en dessous. */
export function brace(from, n, label, where = 'above') {
  return `<div class="bar-brace brace-${where}" style="--from:${from}; --n:${n}"><span>${label}</span></div>`
}

/** Une ligne du modèle : qui (emoji + prénom), accolades, barre. */
export function barRow(who, barHtml, braces = '') {
  return `<div class="bar-row">
    <div class="bar-who">${who ? `<span aria-hidden="true">${who.e}</span><small>${who.n}</small>` : ''}</div>
    <div class="bar-track">${braces}${barHtml}</div>
  </div>`
}
