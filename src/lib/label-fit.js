// Coloriage magique : chaque zone porte un numéro.
// Le point prévu pour ce numéro peut tomber sous une forme dessinée par-dessus
// (une pupille, une patte, une fleur…), tout contre un bord, ou sur un autre numéro.
// On cherche alors, dans le dessin affiché, l'endroit visible le plus large de la zone.

const CLEAR = 3.5 // marge visible autour du point (unités du dessin 200 × 200)
const EDGE = 6 // un numéro ne colle pas au bord du dessin
const NEAR_X = 14 // deux numéros plus proches que ça se chevauchent
const NEAR_Y = 10

/**
 * Distance (en cases) de chaque case libre à la case bloquée la plus proche.
 * free : tableau de booléens, cols × rows, ligne après ligne. Le dehors compte comme bloqué.
 * Calcul en deux passes (distance « chanfrein », proche de la vraie distance).
 */
export function clearance(free, cols, rows) {
  const BIG = 1e9
  const d = free.map((f) => (f ? BIG : 0))
  const at = (x, y) => (x < 0 || y < 0 || x >= cols || y >= rows ? 0 : d[y * cols + x])
  const D = 1
  const DD = Math.SQRT2
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const k = y * cols + x
      if (!d[k]) continue
      d[k] = Math.min(d[k], at(x - 1, y) + D, at(x, y - 1) + D, at(x - 1, y - 1) + DD, at(x + 1, y - 1) + DD)
    }
  }
  for (let y = rows - 1; y >= 0; y--) {
    for (let x = cols - 1; x >= 0; x--) {
      const k = y * cols + x
      if (!d[k]) continue
      d[k] = Math.min(d[k], at(x + 1, y) + D, at(x, y + 1) + D, at(x + 1, y + 1) + DD, at(x - 1, y + 1) + DD)
    }
  }
  return d
}

const overlaps = (p, q) => Math.abs(p[0] - q[0]) < NEAR_X && Math.abs(p[1] - q[1]) < NEAR_Y

/** La boîte d'une forme, dans le repère du dessin (en tenant compte de sa rotation). */
function boxOf(el) {
  const b = el.getBBox()
  const m = el.transform.baseVal.consolidate()?.matrix
  const corners = [
    [b.x, b.y],
    [b.x + b.width, b.y],
    [b.x, b.y + b.height],
    [b.x + b.width, b.y + b.height],
  ].map(([x, y]) => (m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : [x, y]))
  const xs = corners.map((c) => c[0])
  const ys = corners.map((c) => c[1])
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
}

/**
 * Déplace les numéros mal placés d'un dessin affiché (svg.drawing avec ses <text data-label>).
 * Les formes sont dans .ink, dans l'ordre du dessin : celles d'après sont par-dessus.
 */
export function fitLabels(svg) {
  const shapes = [...svg.querySelector('.ink').children].map((el) => {
    const m = el.transform.baseVal.consolidate()?.matrix
    return { el, cover: !el.classList.contains('deco'), inv: m ? m.inverse() : null, box: boxOf(el) }
  })
  const point = new DOMPoint()
  const inside = (s, x, y) => {
    if (x < s.box.x0 || x > s.box.x1 || y < s.box.y0 || y > s.box.y1) return false
    point.x = x
    point.y = y
    return s.el.isPointInFill(s.inv ? point.matrixTransform(s.inv) : point)
  }
  // Le point (x, y) montre-t-il la zone i ? (dedans, et rien de dessiné par-dessus)
  const shows = (i, x, y) => {
    if (!inside(shapes[i], x, y)) return false
    for (let j = i + 1; j < shapes.length; j++) if (shapes[j].cover && inside(shapes[j], x, y)) return false
    return true
  }
  const inFrame = (x, y) => x >= EDGE && x <= 200 - EDGE && y >= EDGE && y <= 200 - EDGE

  const labels = [...svg.querySelectorAll('[data-label]')].map((t) => ({
    t,
    i: Number(t.dataset.label),
    p: [Number(t.getAttribute('x')), Number(t.getAttribute('y'))],
  }))
  const crowded = (l, p) => labels.some((o) => o !== l && overlaps(o.p, p))

  for (const l of labels) {
    const [x, y] = l.p
    const fine =
      inFrame(x, y) &&
      [
        [0, 0],
        [CLEAR, 0],
        [-CLEAR, 0],
        [0, CLEAR],
        [0, -CLEAR],
      ].every(([dx, dy]) => shows(l.i, x + dx, y + dy)) &&
      !crowded(l, l.p)
    if (fine) continue

    // Une grille sur la boîte de la zone : où est-elle visible, et avec quelle marge ?
    const b = shapes[l.i].box
    const x0 = Math.max(0, Math.floor(b.x0))
    const y0 = Math.max(0, Math.floor(b.y0))
    const step = Math.max(1, Math.ceil(Math.max(b.x1 - b.x0, b.y1 - b.y0) / 64))
    const cols = Math.max(1, Math.ceil((Math.min(200, b.x1) - x0) / step) + 1)
    const rows = Math.max(1, Math.ceil((Math.min(200, b.y1) - y0) / step) + 1)
    const free = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = x0 + c * step
        const py = y0 + r * step
        free.push(inFrame(px, py) && shows(l.i, px, py))
      }
    }
    const room = clearance(free, cols, rows)
    let best = null
    room.forEach((d, k) => {
      if (!d) return
      const p = [x0 + (k % cols) * step, y0 + Math.floor(k / cols) * step]
      const score = d * step - (crowded(l, p) ? 100 : 0)
      if (!best || score > best.score) best = { p, score }
    })
    if (!best) continue
    l.p = best.p
    l.t.setAttribute('x', best.p[0])
    l.t.setAttribute('y', best.p[1])
  }
}
