// Les plaques à trous (inspirées de Numicon) : chaque nombre a sa forme. Les trous vont par deux ;
// un nombre impair a un trou tout seul qui dépasse. On reconnaît 7 sans compter, à sa forme.
// Les plaques partagent une unité (--np-u) : une plaque de 10 est deux fois plus longue que celle de 5.

export const NP_COLORS = [null, '#ff8c1a', '#56c2f0', '#86cf45', '#ffd23f', '#2f6fd6', '#9b5de5', '#f4f3ec', '#e63946', '#8d5a3b', '#ff6fae']
const GREY = '#a59eb0'
const S = 20 // une case
const PAD = 2

/** La place de la case i : [colonne, ligne]. */
const cell = (i) => [Math.floor(i / 2), i % 2]

/** Un tracé fermé dont tous les coins sont arrondis. */
function rounded(points, radius) {
  const toward = ([x, y], [u, v]) => {
    const far = Math.hypot(u - x, v - y)
    const k = Math.min(radius, far / 2) / far
    return `${+(x + (u - x) * k).toFixed(2)} ${+(y + (v - y) * k).toFixed(2)}`
  }
  return `${points
    .map((p, i) => `${i ? 'L' : 'M'}${toward(p, points.at(i - 1))}Q${p.join(' ')} ${toward(p, points[(i + 1) % points.length])}`)
    .join('')}Z`
}

/**
 * Le contour d'une plaque, de la case first à la case last, d'un seul trait : ni bosse ni couture.
 * Une plaque impaire a une case seule, au début (en bas) ou à la fin (en haut), jamais les deux.
 */
function contour(first, last) {
  const [c0, low] = cell(first)
  const [c1, end] = cell(last)
  const x = (c, inset) => c * S + PAD + inset
  const y = (r, inset) => r * S + PAD + inset
  const left = x(c0, 1)
  const right = x(c1 + 1, -1)
  if (first === last) return rounded([[left, y(low, 1)], [right, y(low, 1)], [right, y(low + 1, -1)], [left, y(low + 1, -1)]], 6)
  return rounded(
    [
      ...(low ? [[left, y(1, 1)], [x(c0 + 1, 1), y(1, 1)], [x(c0 + 1, 1), y(0, 1)]] : [[left, y(0, 1)]]),
      [right, y(0, 1)],
      ...(end ? [[right, y(2, -1)]] : [[right, y(1, -1)], [x(c1, -1), y(1, -1)], [x(c1, -1), y(2, -1)]]),
      [left, y(2, -1)],
    ],
    6
  )
}

/**
 * Le dessin d'une plaque, ou de plusieurs plaques collées : parts = [n, n, …].
 * Les plaques se suivent case par case ; on met les paires d'abord pour que tout s'emboîte
 * (une plaque impaire posée après une autre impaire se retourne).
 */
function shapes(parts, { grey, holes, start = 0 }) {
  const out = { strokes: [], fills: [], holes: [] }
  for (const n of parts) {
    const color = grey ? GREY : NP_COLORS[Math.min(n, 10)]
    const last = start + n - 1
    const d = contour(start, last)
    out.strokes.push(`<path d="${d}" fill="none" stroke="${grey ? '#6f667c' : '#a6a29b'}" stroke-width="3.2"/>`)
    out.fills.push(`<path d="${d}" fill="${color}"/>`)
    if (holes) {
      for (let i = start; i <= last; i++) {
        const [c, row] = cell(i)
        out.holes.push(`<circle cx="${c * S + S / 2 + PAD}" cy="${row * S + S / 2 + PAD}" r="5.6" class="np-hole"/>`)
      }
    }
    start += n
  }
  return out
}

/**
 * Une plaque (ou des plaques collées) en SVG.
 * grey : la plaque grise du sac à toucher ; holes : avec les trous ; turn : 0, 90, 180 ou 270 degrés.
 */
export function plate(parts, { grey = false, holes = true, turn = 0, cls = '' } = {}) {
  const list = (Array.isArray(parts) ? parts : [parts]).filter((n) => n > 0)
  const ordered = [...list.filter((n) => n % 2 === 0), ...list.filter((n) => n % 2 === 1)]
  const total = list.reduce((a, b) => a + b, 0)
  const cols = Math.ceil(total / 2)
  const W = cols * S + 2 * PAD
  const H = 2 * S + 2 * PAD
  const s = shapes(ordered, { grey, holes })
  const side = turn === 90 || turn === 270
  const transform = { 0: '', 90: `translate(${H} 0) rotate(90)`, 180: `translate(${W} ${H}) rotate(180)`, 270: `translate(0 ${W}) rotate(270)` }[turn]
  const [vw, vh] = side ? [H, W] : [W, H]
  return `<svg class="np ${cls}" viewBox="0 0 ${vw} ${vh}" style="--cols:${side ? 2 : cols}; --rows:${side ? cols : 2}" aria-hidden="true">
    <g transform="${transform}">${s.strokes.join('')}${s.fills.join('')}${s.holes.join('')}</g></svg>`
}

/** Une réponse « plaque ». */
export const plateChoice = (n, opts) => ({ value: n, label: plate(n, opts), aria: `La plaque de ${n}` })

/**
 * La forme vide d'une plaque, avec une plaque posée dessus. Ce qui reste vide a toujours la forme
 * de la plaque qui manque : 7 = 3 + 4, la plaque de 3 se pose à la fin (sinon le vide serait en zigzag).
 */
export function outline(total, placed) {
  const cols = Math.ceil(total / 2)
  const W = cols * S + 2 * PAD
  const H = 2 * S + 2 * PAD
  const ghost = shapes([total], { grey: true, holes: true })
  const rest = total - placed
  const on = shapes([placed], { grey: false, holes: true, start: rest % 2 === 0 ? rest : 0 })
  return `<svg class="np np-outline" viewBox="0 0 ${W} ${H}" style="--cols:${cols}; --rows:2" aria-hidden="true">
    <g class="np-ghost">${ghost.fills.join('')}${ghost.holes.join('')}</g>${on.strokes.join('')}${on.fills.join('')}${on.holes.join('')}</svg>`
}
