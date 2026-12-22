// Les plaques à trous (inspirées de Numicon) : chaque nombre a sa forme. Les trous vont par deux ;
// un nombre impair a un trou tout seul qui dépasse. On reconnaît 7 sans compter, à sa forme.
// Les plaques partagent une unité (--np-u) : une plaque de 10 est deux fois plus longue que celle de 5.

export const NP_COLORS = [null, '#ff8c1a', '#56c2f0', '#86cf45', '#ffd23f', '#2f6fd6', '#9b5de5', '#f4f3ec', '#e63946', '#8d5a3b', '#ff6fae']
const GREY = '#a59eb0'
const S = 20 // une case
const PAD = 2

/** Les cases d'une plaque de n trous qui commence à la case start : (colonne, ligne). */
const cell = (i) => [Math.floor(i / 2), i % 2]

/**
 * Le dessin d'une plaque, ou de plusieurs plaques collées : parts = [n, n, …].
 * Les plaques se suivent case par case ; on met les paires d'abord pour que tout s'emboîte
 * (une plaque impaire posée après une autre impaire se retourne).
 */
function shapes(parts, { grey, holes, start = 0 }) {
  const out = { strokes: [], fills: [], holes: [] }
  for (const n of parts) {
    const color = grey ? GREY : NP_COLORS[Math.min(n, 10)]
    const rects = []
    const first = start
    const last = start + n - 1
    // Une case seule au début (en bas) si la plaque commence au milieu d'une colonne.
    let from = first
    if (first % 2 === 1) {
      const [c] = cell(first)
      rects.push([c * S, S, S + (n > 1 ? 2 * 6 : 0), S])
      from++
    }
    // Les colonnes pleines.
    const fullFrom = from
    const fullTo = last % 2 === 0 ? last - 1 : last
    if (fullTo > fullFrom) {
      const c0 = cell(fullFrom)[0]
      const c1 = cell(fullTo)[0]
      rects.push([c0 * S, 0, (c1 - c0 + 1) * S, 2 * S])
    }
    // Une case seule à la fin (en haut).
    if (last % 2 === 0 && last >= from) {
      const [c] = cell(last)
      const grow = last > from ? 2 * 6 : 0
      rects.push([c * S - grow, 0, S + grow, S])
    }
    for (const [x, y, w, h] of rects) {
      const r = `x="${x + PAD + 1}" y="${y + PAD + 1}" width="${w - 2}" height="${h - 2}" rx="6"`
      out.strokes.push(`<rect ${r} fill="none" stroke="rgb(0 0 0 / 0.35)" stroke-width="3.2"/>`)
      out.fills.push(`<rect ${r} fill="${color}"/>`)
    }
    if (holes) {
      for (let i = first; i <= last; i++) {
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
