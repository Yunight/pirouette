// La boîte à outils des dessins de l'atelier : des formes qui reviennent souvent
// (nuage, mer, herbe, yeux, étoiles…). Un dessin tient dans un carré de 200 × 200 ;
// une forme = [balise SVG, attributs, couleur prévue, options] (voir drawings.js).

export const FIXED = { fixed: true }
export const DECO = { deco: true }

const r1 = (v) => Math.round(v * 10) / 10

/** Les 10 sommets d'une étoile à 5 branches. */
export function starPoints(cx, cy, r, inner = r * 0.45) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const rr = i % 2 ? inner : r
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]
  })
}

export const pts = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

/** Un nuage dont le coin bas-gauche est en (x, y) ; s = taille (53 × 30 à la taille 1). */
export const cloud = (x, y, s = 1) =>
  `M${x} ${y} a${12 * s} ${12 * s} 0 0 1 ${20 * s} ${-12 * s} a${15 * s} ${15 * s} 0 0 1 ${27 * s} ${2 * s} a${11 * s} ${11 * s} 0 0 1 ${6 * s} ${20 * s} h${-46 * s} a${9 * s} ${9 * s} 0 0 1 ${-7 * s} ${-10 * s} Z`

/** La mer : des vagues à partir de la hauteur y, jusqu'en bas du dessin. */
export const sea = (y, amp = 8) => {
  let d = `M0 ${y}`
  for (let x = 0; x < 200; x += 50) d += ` Q${x + 25} ${y - amp} ${x + 50} ${y}`
  return `${d} V200 H0 Z`
}

/** Une bande d'arc-en-ciel : demi-anneau de centre (cx, cy), de rayon r et d'épaisseur w. */
export const arcBand = (cx, cy, r, w) =>
  `M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy} L${cx + r - w} ${cy} A${r - w} ${r - w} 0 0 0 ${cx - r + w} ${cy} Z`

/** Une couche de crème qui coule : un bord droit en haut, des festons en bas. */
export const cream = (x, y, w, h, n) => {
  const step = w / n
  let d = `M${x} ${y} h${w} v${h}`
  for (let i = 0; i < n; i++) d += ` q${-step / 2} ${h} ${-step} 0`
  return `${d} Z`
}

/** Des pétales ronds autour de (cx, cy), en une seule zone à colorier. */
export const petals = (cx, cy, r, color, size = r * 0.6, n = 5) => {
  const d = Array.from({ length: n }, (_, k) => {
    const rad = (k * 2 * Math.PI) / n
    const x = cx + r * Math.sin(rad)
    const y = cy - r * Math.cos(rad)
    return `M${(x - size).toFixed(1)} ${y.toFixed(1)} a${size} ${size} 0 1 0 ${2 * size} 0 a${size} ${size} 0 1 0 ${-2 * size} 0`
  }).join(' ')
  return [['path', { d }, color, { l: [cx, r1(cy - r)] }]]
}

/** Une forme toute bouclée (mouton, crinière, feuillage, nuage de fumée) : une ellipse à festons. */
export function fluffy(cx, cy, rx, ry, n = 12) {
  const p = Array.from({ length: n }, (_, k) => {
    const a = (k * 2 * Math.PI) / n - Math.PI / 2
    return [r1(cx + rx * Math.cos(a)), r1(cy + ry * Math.sin(a))]
  })
  let d = `M${p[0][0]} ${p[0][1]}`
  for (let k = 0; k < n; k++) {
    const [x1, y1] = p[k]
    const [x2, y2] = p[(k + 1) % n]
    const rr = r1(Math.hypot(x2 - x1, y2 - y1) * 0.62)
    d += ` A${rr} ${rr} 0 0 1 ${x2} ${y2}`
  }
  return `${d} Z`
}

/** Une moitié d'ellipse hérissée de piquants (dos du hérisson), fermée par le bas. */
export function spiky(cx, cy, rx, ry, n = 9, depth = 0.2) {
  const p = Array.from({ length: 2 * n + 1 }, (_, k) => {
    const a = Math.PI + (k * Math.PI) / (2 * n)
    const f = k % 2 ? 1 + depth : 1
    return [cx + rx * f * Math.cos(a), cy + ry * f * Math.sin(a)]
  })
  return `M${pts(p).replaceAll(' ', ' L')} Z`
}

/** Des rayons en dents de scie autour d'un cercle (soleil, tournesol) : un polygone. */
export function rays(cx, cy, r, inner, n = 12) {
  return pts(
    Array.from({ length: 2 * n }, (_, k) => {
      const a = (k * Math.PI) / n - Math.PI / 2
      const rr = k % 2 ? inner : r
      return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]
    }),
  )
}

/** Une barre épaisse de (x1, y1) à (x2, y2) : un polygone (cadre de vélo, bâton, pale). */
export function bar(x1, y1, x2, y2, w) {
  const len = Math.hypot(x2 - x1, y2 - y1)
  const nx = (-(y2 - y1) / len) * (w / 2)
  const ny = ((x2 - x1) / len) * (w / 2)
  return pts([
    [x1 + nx, y1 + ny],
    [x2 + nx, y2 + ny],
    [x2 - nx, y2 - ny],
    [x1 - nx, y1 - ny],
  ])
}

/** Un ruban qui ondule de (x, y0) jusqu'à y1 (tentacule de méduse, algue). */
export function ribbon(x, y0, y1, w = 8, amp = 7, waves = 2) {
  const n = 16
  const left = []
  const right = []
  for (let k = 0; k <= n; k++) {
    const t = k / n
    const y = y0 + (y1 - y0) * t
    const cx = x + amp * Math.sin(t * waves * 2 * Math.PI)
    const ww = (w / 2) * (1 - 0.5 * t)
    left.push([cx - ww, y])
    right.unshift([cx + ww, y])
  }
  return `M${pts([...left, ...right]).replaceAll(' ', ' L')} Z`
}

/**
 * Un corps en anneaux le long d'une courbe (serpent, chenille) : des morceaux à colorier.
 * at(t) donne le point de la courbe (t de 0 à 1), width(t) la demi-largeur.
 */
export function segments(at, width, n, colors) {
  const normal = (t) => {
    const [x1, y1] = at(Math.max(0, t - 0.01))
    const [x2, y2] = at(Math.min(1, t + 0.01))
    const len = Math.hypot(x2 - x1, y2 - y1)
    return [-(y2 - y1) / len, (x2 - x1) / len]
  }
  return Array.from({ length: n }, (_, k) => {
    const left = []
    const right = []
    for (let j = 0; j <= 6; j++) {
      const t = (k + j / 6) / n
      const [x, y] = at(t)
      const [nx, ny] = normal(t)
      const w = width(t)
      left.push([x + nx * w, y + ny * w])
      right.unshift([x - nx * w, y - ny * w])
    }
    return ['polygon', { points: pts([...left, ...right]) }, colors[k % colors.length]]
  })
}

// ---------- Morceaux tout prêts ----------

/** Deux yeux ronds (blanc et pupille), déjà coloriés. */
export const eyes = (x1, x2, y, r = 7) => [
  ['circle', { cx: x1, cy: y, r }, 'blanc', FIXED],
  ['circle', { cx: x2, cy: y, r }, 'blanc', FIXED],
  ['circle', { cx: r1(x1 + r * 0.15), cy: r1(y + r * 0.1), r: r1(r * 0.52) }, 'noir', FIXED],
  ['circle', { cx: r1(x2 + r * 0.15), cy: r1(y + r * 0.1), r: r1(r * 0.52) }, 'noir', FIXED],
]

/** Deux petits yeux noirs. */
export const dotEyes = (x1, x2, y, r = 4.5) => [
  ['circle', { cx: x1, cy: y, r }, 'noir', FIXED],
  ['circle', { cx: x2, cy: y, r }, 'noir', FIXED],
]

/** Un sourire (simple trait). */
export const smile = (cx, cy, w = 10) => ['path', { d: `M${cx - w} ${cy} q${w} ${w * 0.8} ${2 * w} 0` }, null, DECO]

/** Le sol en bas du dessin (herbe, sable, neige…), à partir de la hauteur y. */
export const ground = (color = 'vert', y = 172) => [
  'path',
  { d: `M0 ${y} Q100 ${y - 14} 200 ${y} V200 H0 Z` },
  color,
  // Le numéro au milieu de la bande, pas collé au bord du bas.
  { l: [26, Math.round((y + 200) / 2)] },
]

/** Un soleil rond. */
export const sun = (cx = 166, cy = 34, r = 20) => ['circle', { cx, cy, r }, 'jaune']

/** Un petit nuage blanc, déjà colorié. */
export const cloudFixed = (x, y, s = 1) => ['path', { d: cloud(x, y, s) }, 'blanc', FIXED]

/** Une étoile à colorier. */
export const star = (cx, cy, r, color = 'jaune') => ['polygon', { points: pts(starPoints(cx, cy, r)) }, color]

/** Une fleur : des pétales et un cœur jaune. */
export const flower = (cx, cy, r, color) => [...petals(cx, cy, r, color, r * 0.62), ['circle', { cx, cy, r: r1(r * 0.6) }, 'jaune']]
