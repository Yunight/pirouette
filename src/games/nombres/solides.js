// Les solides : reconnaître et nommer le cube, la boule, le cylindre et la pyramide
// (attendu de grande section, BO n°19 du 7 mai 2026), puis le pavé et le cône.
// Chaque solide est dessiné en SVG, ses faces en couleurs pleines : on voit tout de
// suite qu'il n'est pas plat, comme le carré ou le rond du jeu des formes.
import { pick, pickAvoiding, sample, shuffle } from '../../lib/utils.js'
import { shapeSvg } from './formes.js'

/** Les quatre solides que le programme de GS demande de reconnaître. */
export const GS_SOLIDS = ['cube', 'boule', 'cylindre', 'pyramide']
export const SOLIDS = ['cube', 'pave', 'boule', 'cylindre', 'cone', 'pyramide']
/** Ce qui roule : la boule, le cylindre (couché) et le cône (en tournant en rond). */
export const ROLLS = { cube: false, pave: false, boule: true, cylindre: true, cone: true, pyramide: false }

export const NAMES = {
  cube: 'le cube',
  pave: 'le pavé',
  boule: 'la boule',
  cylindre: 'le cylindre',
  cone: 'le cône',
  pyramide: 'la pyramide',
}
const FEMININE = new Set(['boule', 'pyramide'])
// Le solide qui ressemble le plus à chacun : on les met ensemble pour bien les distinguer.
const TWIN = { cube: 'pave', pave: 'cube', cone: 'pyramide', pyramide: 'cone', boule: 'cylindre', cylindre: 'boule' }

const FACTS = {
  cube: 'Le cube a 6 faces : ce sont 6 carrés !',
  pave: 'Le pavé a 6 faces en rectangle, comme une boîte !',
  boule: 'La boule est ronde de partout : elle roule dans tous les sens !',
  cylindre: 'Le cylindre a deux faces toutes rondes, en haut et en bas !',
  cone: 'Le cône a une pointe, et une face toute ronde !',
  pyramide: 'La pyramide a une pointe, et des faces en triangle !',
}
const ROLL_FACTS = {
  boule: 'La boule roule dans tous les sens !',
  cylindre: 'Couché, le cylindre roule tout droit !',
  cone: 'Le cône roule en tournant en rond autour de sa pointe !',
  cube: "Le cube n'a que des faces plates : il ne roule pas, il glisse !",
  pave: "Le pavé n'a que des faces plates : il ne roule pas !",
  pyramide: "La pyramide n'a que des faces plates : elle ne roule pas !",
}

// Les formes planes (dessinées par le jeu des formes) et le solide qui leur ressemble.
const FLAT_NAMES = { carre: 'le carré', cercle: 'le rond', triangle: 'le triangle', rectangle: 'le rectangle' }
const FLAT_TWIN = { carre: 'cube', cercle: 'boule', triangle: 'pyramide', rectangle: 'pave' }

const COLORS = ['#ff6b6b', '#4dabf7', '#ffd43b', '#51cf66', '#b197fc', '#ff922b', '#f783ac', '#22b8cf']
const EDGE = 'rgb(0 0 0 / .2)'

// ---------- Petits outils de dessin ----------

const r1 = (n) => Math.round(n * 10) / 10
const pts = (list) => list.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')
/** Une face plate : on la marque (data-face) pour pouvoir compter les faces dessinées. */
const face = (points, fill) => `<polygon data-face points="${pts(points)}" fill="${fill}"/>`
const poly = (points, fill, extra = '') => `<polygon points="${pts(points)}" fill="${fill}"${extra}/>`
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
// Un point d'une face à quatre coins [a, b, c, d] : u va de a vers b, v de a vers d.
const at = ([a, b, c, d], u, v) => lerp(lerp(a, b, u), lerp(d, c, u), v)
const band = (q, u0, u1, v0, v1) => [at(q, u0, v0), at(q, u1, v0), at(q, u1, v1), at(q, u0, v1)]

/** t > 0 : plus clair ; t < 0 : plus foncé. */
export function tint(hex, t) {
  const n = parseInt(hex.slice(1), 16)
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(t > 0 ? c + (255 - c) * t : c * (1 + t)))
  return `#${ch.map((c) => c.toString(16).padStart(2, '0')).join('')}`
}
const shades = (c) => ({ front: c, top: tint(c, 0.4), side: tint(c, -0.22) })

function svg(body, { mirror = false, cls = 'shape solid', view = '0 0 100 100' } = {}) {
  const flip = mirror ? ' transform="matrix(-1 0 0 1 100 0)"' : ''
  return `<svg viewBox="${view}" class="${cls}" aria-hidden="true"><g stroke="${EDGE}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"${flip}>${body}</g></svg>`
}

// ---------- Les solides ----------

// Cube et pavé : une face de devant, le dessus et un côté. Chaque boîte est centrée.
const BOX = {
  cube: { x: 17, y: 35, w: 46, h: 46, dx: 20, dy: -16 },
  large: { x: 11, y: 43, w: 58, h: 30, dx: 20, dy: -16 },
  haut: { x: 26, y: 29, w: 30, h: 56, dx: 18, dy: -14 },
  brique: { x: 28, y: 36, w: 28, h: 50, dx: 16, dy: -12 },
}
function boxFaces({ x, y, w, h, dx, dy }) {
  return {
    front: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]],
    top: [[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y]],
    side: [[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]],
  }
}
const box = (g, c) => {
  const f = boxFaces(g)
  return face(f.front, c.front) + face(f.top, c.top) + face(f.side, c.side)
}

// La boule : une ombre en croissant et un reflet, sinon on dirait un rond tout plat.
function ball(c, deco = '') {
  return (
    `<circle cx="50" cy="50" r="36" fill="${c}" stroke="none"/>${deco}` +
    '<path d="M81.2,32 A36,36 0 0 1 32,81.2 A44,44 0 0 0 81.2,32 Z" fill="#000" fill-opacity=".14" stroke="none"/>' +
    '<ellipse cx="37" cy="35" rx="10" ry="6.5" transform="rotate(-35 37 35)" fill="#fff" fill-opacity=".55" stroke="none"/>' +
    '<circle cx="50" cy="50" r="36" fill="none"/>'
  )
}

// Le cylindre debout : le corps, un reflet, une ombre à droite, et la face ronde du dessus.
function cylinderUp(c, { cx = 50, rx = 26, ry = 9, top = 24, bottom = 78, topFill, deco = '' } = {}) {
  const L = cx - rx
  const R = cx + rx
  const yAt = (x) => r1(bottom + ry * Math.sqrt(1 - ((x - cx) / rx) ** 2))
  const body = `M${L},${top} L${L},${bottom} A${rx},${ry} 0 0 0 ${R},${bottom} L${R},${top} Z`
  const s0 = r1(L + rx * 0.28)
  const s1 = r1(L + rx * 0.55)
  const d0 = r1(R - rx * 0.35)
  return (
    `<path d="${body}" fill="${c}" stroke="none"/>` +
    `<path d="M${s0},${top} L${s0},${yAt(s0)} L${s1},${yAt(s1)} L${s1},${top} Z" fill="#fff" fill-opacity=".22" stroke="none"/>` +
    `<path d="M${d0},${top} L${d0},${yAt(d0)} A${rx},${ry} 0 0 0 ${R},${bottom} L${R},${top} Z" fill="#000" fill-opacity=".1" stroke="none"/>` +
    deco +
    `<path d="${body}" fill="none"/>` +
    `<ellipse data-face cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" fill="${topFill ?? tint(c, 0.4)}"/>`
  )
}

// Le cylindre couché : on voit la face ronde du bout.
function cylinderSide(c, endFill) {
  const body = 'M78,26 L22,26 A9,24 0 0 0 22,74 L78,74 Z'
  return (
    `<path d="${body}" fill="${c}" stroke="none"/>` +
    '<path d="M15.6,33 L78,33 L78,39 L14,39 Z" fill="#fff" fill-opacity=".22" stroke="none"/>' +
    '<path d="M14.2,62 L78,62 L78,74 L22,74 A9,24 0 0 1 14.2,62 Z" fill="#000" fill-opacity=".1" stroke="none"/>' +
    `<path d="${body}" fill="none"/>` +
    `<ellipse data-face cx="78" cy="50" rx="9" ry="24" fill="${endFill ?? tint(c, 0.4)}"/>`
  )
}

// Le cône debout, la pointe en haut.
function coneUp(c, deco = '') {
  const body = 'M50,13 L20,78 A30,10 0 0 0 80,78 Z'
  return (
    `<path d="${body}" fill="${c}" stroke="none"/>` +
    '<path d="M50,14 L31,85.5 L39,87.3 Z" fill="#fff" fill-opacity=".22" stroke="none"/>' +
    '<path d="M50,14 L66,86.5 A30,10 0 0 0 80,78 Z" fill="#000" fill-opacity=".1" stroke="none"/>' +
    deco +
    `<path d="${body}" fill="none"/>`
  )
}

// Le cône couché, la pointe à gauche : on voit sa face ronde.
function coneSide(c, baseFill) {
  return (
    `<path d="M14,50 L74,20 L74,80 Z" fill="${c}"/>` +
    '<path d="M14,50 L74,26 L74,34 Z" fill="#fff" fill-opacity=".22" stroke="none"/>' +
    '<path d="M14,50 L74,68 L74,80 Z" fill="#000" fill-opacity=".1" stroke="none"/>' +
    `<ellipse data-face cx="74" cy="50" rx="10" ry="30" fill="${baseFill ?? tint(c, 0.4)}"/>`
  )
}

// La pyramide à base carrée : on voit deux faces en triangle.
const PYR = { apex: [50, 12], left: [12, 72], front: [44, 86], right: [88, 70] }
const pyramidFaces = () => ({
  left: [PYR.apex, PYR.left, PYR.front],
  right: [PYR.apex, PYR.front, PYR.right],
})
function pyramid(c, { leftFill, rightFill, deco = '' } = {}) {
  const f = pyramidFaces()
  return face(f.left, leftFill ?? c) + face(f.right, rightFill ?? tint(c, -0.22)) + deco
}

/** Les façons de poser chaque solide (niveaux 2 et suivants). */
export const VIEWS = {
  cube: ['cube'],
  pave: ['large', 'haut'],
  boule: ['boule'],
  cylindre: ['debout', 'couche'],
  cone: ['debout', 'couche'],
  pyramide: ['pyramide'],
}

export function solidSvg(solid, color, { view, mirror = false } = {}) {
  const v = view ?? VIEWS[solid][0]
  const body = {
    cube: () => box(BOX.cube, shades(color)),
    pave: () => box(BOX[v], shades(color)),
    boule: () => ball(color),
    cylindre: () => (v === 'couche' ? cylinderSide(color) : cylinderUp(color)),
    cone: () => (v === 'couche' ? coneSide(color) : coneUp(color)),
    pyramide: () => pyramid(color),
  }[solid]()
  return svg(body, { mirror })
}

// Posé dans un sens ou dans l'autre, couché ou debout.
const anyView = (solid) => ({ view: pick(VIEWS[solid]), mirror: Math.random() < 0.5 })

// ---------- Les objets du quotidien ----------

const pip = ([x, y], rr) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${rr}" fill="#fff" stroke="none"/>`

function die() {
  const f = boxFaces(BOX.cube)
  const front = [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]]
  const side = [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]]
  return (
    box(BOX.cube, shades('#ff6b6b')) +
    front.map(([u, v]) => pip(at(f.front, u, v), 4.2)).join('') +
    pip(at(f.top, 0.5, 0.5), 3.4) +
    side.map(([u, v]) => pip(at(f.side, u, v), 3.4)).join('')
  )
}

function gift() {
  const f = boxFaces(BOX.cube)
  const ribbon = '#ffd43b'
  const [bx, by] = at(f.top, 0.5, 0.5)
  return (
    box(BOX.cube, shades('#b197fc')) +
    poly(band(f.front, 0.42, 0.58, 0, 1), ribbon) +
    poly(band(f.top, 0, 1, 0.42, 0.58), tint(ribbon, 0.3)) +
    poly(band(f.top, 0.42, 0.58, 0, 1), tint(ribbon, 0.3)) +
    poly(band(f.side, 0.42, 0.58, 0, 1), tint(ribbon, -0.15)) +
    `<ellipse cx="${r1(bx - 7)}" cy="${r1(by - 5)}" rx="8" ry="5" transform="rotate(-25 ${r1(bx - 7)} ${r1(by - 5)})" fill="#fcc419"/>` +
    `<ellipse cx="${r1(bx + 7)}" cy="${r1(by - 5)}" rx="8" ry="5" transform="rotate(25 ${r1(bx + 7)} ${r1(by - 5)})" fill="#fcc419"/>`
  )
}

function juiceBox() {
  const f = boxFaces(BOX.brique)
  const [cx, cy] = at(f.front, 0.5, 0.52)
  const [sx, sy] = at(f.top, 0.5, 0.65)
  return (
    box(BOX.brique, shades('#ff922b')) +
    poly(band(f.front, 0.12, 0.88, 0.3, 0.74), '#fff', ' stroke="none"') +
    `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="7" fill="#ff922b" stroke="none"/>` +
    `<ellipse cx="${r1(cx + 3)}" cy="${r1(cy - 8)}" rx="3.5" ry="2" fill="#51cf66" stroke="none"/>` +
    `<path d="M${r1(sx)},${r1(sy)} L${r1(sx)},${r1(sy - 14)} L${r1(sx + 7)},${r1(sy - 19)}" stroke="#f783ac" stroke-width="3.5" fill="none"/>`
  )
}

function shoeBox() {
  const g = BOX.large
  const f = boxFaces(g)
  const c = '#22b8cf'
  return (
    box(g, { front: c, top: tint(c, 0.3), side: tint(c, -0.25) }) +
    poly(band(f.front, 0, 1, 0, 0.3), tint(c, -0.15)) +
    poly(band(f.side, 0, 1, 0, 0.3), tint(c, -0.38))
  )
}

function beachBall() {
  return ball(
    '#ff6b6b',
    '<path d="M50,14 C24,26 24,74 50,86 C36,70 36,30 50,14 Z" fill="#4dabf7" stroke="none"/>' +
      '<path d="M50,14 C76,26 76,74 50,86 C64,70 64,30 50,14 Z" fill="#ffd43b" stroke="none"/>' +
      '<ellipse cx="50" cy="17" rx="7" ry="3" fill="#fff" stroke="none"/>',
  )
}

function orange() {
  const dots = [[40, 56], [58, 44], [62, 62], [46, 70], [34, 44], [52, 30]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#e8590c" stroke="none"/>`)
    .join('')
  return (
    ball('#ff922b', dots) +
    '<path d="M50,15 L48,8" stroke="#8d6e63" stroke-width="3" fill="none"/>' +
    '<path d="M50,14 C55,4 67,5 70,9 C63,14 56,16 50,14 Z" fill="#51cf66"/>'
  )
}

function tinCan() {
  const label = '<path d="M24,46 A26,9 0 0 0 76,46 L76,56 A26,9 0 0 1 24,56 Z" fill="#fff" stroke="none"/>'
  const rim = '<path d="M24,74 A26,9 0 0 0 76,74 L76,78 A26,9 0 0 1 24,78 Z" fill="#ced4da" stroke="none"/>'
  return (
    cylinderUp('#ff6b6b', { topFill: '#dee2e6', deco: label + rim }) +
    '<ellipse cx="50" cy="24" rx="20" ry="6" fill="none" stroke="#adb5bd" stroke-width="2"/>'
  )
}

function candle() {
  return (
    cylinderUp('#f783ac', { rx: 15, ry: 5, top: 38, bottom: 86 }) +
    '<path d="M50,38 L50,30" stroke="#495057" stroke-width="2.5"/>' +
    '<path d="M50,8 C58,18 58,26 50,30 C42,26 42,18 50,8 Z" fill="#ffd43b" stroke="#ff922b" stroke-width="2"/>' +
    '<path d="M50,18 C53,23 53,26 50,28 C47,26 47,23 50,18 Z" fill="#fff" stroke="none"/>'
  )
}

// Le cornet de glace, vide : la pointe en bas, on voit l'ouverture toute ronde.
function waffleCone() {
  const L = (t) => [28 + 22 * t, 48 + 44 * t]
  const R = (t) => [72 - 22 * t, 48 + 44 * t]
  const lines = [
    [L(0.05), R(0.45)],
    [L(0.3), R(0.75)],
    [R(0.05), L(0.45)],
    [R(0.3), L(0.75)],
  ]
    .map(([a, b]) => `<path d="M${pts([a])} L${pts([b])}" stroke="#d08a2e" stroke-width="2" fill="none"/>`)
    .join('')
  return (
    '<path d="M28,48 L50,92 L72,48 Z" fill="#f4b860"/>' +
    lines +
    '<ellipse data-face cx="50" cy="48" rx="22" ry="7" fill="#c47a1e"/>' +
    '<ellipse cx="50" cy="49.5" rx="17" ry="4.5" fill="#8f5513" stroke="none"/>'
  )
}

function partyHat() {
  const dots = [[42, 66], [56, 58], [48, 46], [60, 76], [38, 80], [51, 32]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#ffd43b" stroke="none"/>`)
    .join('')
  return (
    coneUp('#b197fc', dots) +
    '<circle cx="45" cy="11" r="5" fill="#ff6b6b"/><circle cx="55" cy="11" r="5" fill="#ff6b6b"/><circle cx="50" cy="7" r="5" fill="#ff6b6b"/>'
  )
}

function tent() {
  const d1 = lerp(PYR.left, PYR.front, 0.38)
  const d2 = lerp(PYR.left, PYR.front, 0.82)
  const top = lerp(lerp(d1, d2, 0.5), PYR.apex, 0.48)
  return (
    pyramid('#51cf66') +
    poly([d1, top, d2], tint('#51cf66', -0.5)) +
    `<path d="M${pts([PYR.apex])} L50,2" stroke="#495057" stroke-width="2.5"/>` +
    '<polygon points="50,2 62,5.5 50,9" fill="#ff6b6b" stroke="none"/>'
  )
}

function egyptPyramid() {
  const c = '#f2c14e'
  const lines = [0.2, 0.4, 0.6, 0.8]
    .flatMap((t) => [
      [lerp(PYR.left, PYR.apex, t), lerp(PYR.front, PYR.apex, t)],
      [lerp(PYR.front, PYR.apex, t), lerp(PYR.right, PYR.apex, t)],
    ])
    .map(([a, b]) => `<path d="M${pts([a])} L${pts([b])}" stroke="${tint(c, -0.35)}" stroke-width="1.6" fill="none"/>`)
    .join('')
  return pyramid(c, { rightFill: tint(c, -0.2), deco: lines })
}

/**
 * Les objets du quotidien et le solide auquel ils ressemblent.
 * the : ce qu'on dit dans la question (« À quel solide ressemble… ? »).
 * easy : au niveau 6, un objet bien connu par solide.
 */
export const OBJECTS = {
  ballon: { solid: 'boule', the: 'le ballon', easy: true, draw: beachBall, success: "Le ballon est rond de partout : c'est une boule !" },
  orange: { solid: 'boule', the: "l'orange", draw: orange, success: "L'orange est ronde de partout : c'est une boule !" },
  de: { solid: 'cube', the: 'le dé', easy: true, draw: die, success: "Le dé a 6 faces toutes carrées : c'est un cube !" },
  cadeau: { solid: 'cube', the: 'le cadeau', draw: gift, success: "Toutes les faces du cadeau sont des carrés : c'est un cube !" },
  brique: { solid: 'pave', the: 'la brique de jus', easy: true, draw: juiceBox, success: "La brique de jus a des faces en rectangle : c'est un pavé !" },
  boite: { solid: 'pave', the: 'la boîte à chaussures', draw: shoeBox, success: "La boîte à chaussures a des faces en rectangle : c'est un pavé !" },
  conserve: { solid: 'cylindre', the: 'la boîte de conserve', easy: true, draw: tinCan, success: "La boîte de conserve est un cylindre : couchée, elle roule !" },
  bougie: { solid: 'cylindre', the: 'la bougie', draw: candle, success: "La bougie est un cylindre : un rond en haut, un rond en bas !" },
  cornet: { solid: 'cone', the: 'le cornet de glace', easy: true, draw: waffleCone, success: "Le cornet de glace est un cône : il a une pointe !" },
  chapeau: { solid: 'cone', the: 'le chapeau de fête', draw: partyHat, success: "Le chapeau de fête est un cône, avec sa pointe en haut !" },
  tente: { solid: 'pyramide', the: 'la tente', easy: true, draw: tent, success: "La tente a une pointe et des faces en triangle : c'est une pyramide !" },
  egypte: { solid: 'pyramide', the: "ce monument d'Égypte", draw: egyptPyramid, success: "Ce sont les pyramides d'Égypte : des pyramides géantes, en pierre !" },
}

export const objectSvg = (id) => svg(OBJECTS[id].draw())

// ---------- Les faces ----------

// Niveau 8 : ce qu'on voit d'un solide. De face et à hauteur des yeux, on ne voit que deux faces.
const EYE_LEVEL = {
  cube: [
    [[14, 32], [50, 26], [50, 82], [14, 74]],
    [[50, 26], [86, 32], [86, 74], [50, 82]],
  ],
  pave: [
    [[8, 37], [62, 30], [62, 74], [8, 66]],
    [[62, 30], [92, 35], [92, 69], [62, 74]],
  ],
}
export const FACE_VIEWS = {
  'cube-3': { solid: 'cube', faces: 3, draw: ([a, b, c]) => box(BOX.cube, { front: a, top: b, side: c }) },
  'cube-2': { solid: 'cube', faces: 2, draw: ([a, b]) => face(EYE_LEVEL.cube[0], a) + face(EYE_LEVEL.cube[1], b) },
  'pave-3': { solid: 'pave', faces: 3, draw: ([a, b, c]) => box(BOX.large, { front: a, top: b, side: c }) },
  'pave-3-haut': { solid: 'pave', faces: 3, draw: ([a, b, c]) => box(BOX.haut, { front: a, top: b, side: c }) },
  'pave-2': { solid: 'pave', faces: 2, draw: ([a, b]) => face(EYE_LEVEL.pave[0], a) + face(EYE_LEVEL.pave[1], b) },
  'pyramide-2': { solid: 'pyramide', faces: 2, draw: ([a, b]) => pyramid(a, { rightFill: b }) },
}
export const TOTAL_FACES = { cube: 6, pave: 6, pyramide: 5 }

// Niveau 9 : le solide déplié (son patron). Une couleur par face.
function cubeNet(colors) {
  const s = 16
  const x0 = 18
  const y0 = 26
  const top = pick([0, 1, 2, 3])
  const bottom = pick([0, 1, 2, 3])
  const cells = [[top, 0], [0, 1], [1, 1], [2, 1], [3, 1], [bottom, 2]]
  return cells
    .map(([c, rr], i) => face([[x0 + c * s, y0 + rr * s], [x0 + (c + 1) * s, y0 + rr * s], [x0 + (c + 1) * s, y0 + (rr + 1) * s], [x0 + c * s, y0 + (rr + 1) * s]], colors[i]))
    .join('')
}
function paveNet(colors) {
  const [a, b, c] = [22, 14, 10] // longueur, hauteur, profondeur
  const x0 = 18
  const y0 = 33 + c
  const widths = [c, a, c, a]
  const xs = [x0, x0 + c, x0 + c + a, x0 + 2 * c + a]
  const rect = (x, y, w, h, fill) => face([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill)
  const lid = pick([1, 3]) // le dessous, sous l'une des deux grandes faces
  return (
    widths.map((w, i) => rect(xs[i], y0, w, b, colors[i])).join('') +
    rect(xs[1], y0 - c, a, c, colors[4]) +
    rect(xs[lid], y0 + b, a, c, colors[5])
  )
}
function pyramidNet(colors) {
  const sq = [[38, 38], [62, 38], [62, 62], [38, 62]]
  return (
    face(sq, colors[0]) +
    face([[38, 38], [50, 16], [62, 38]], colors[1]) +
    face([[62, 38], [84, 50], [62, 62]], colors[2]) +
    face([[62, 62], [50, 84], [38, 62]], colors[3]) +
    face([[38, 62], [16, 50], [38, 38]], colors[4])
  )
}
const NETS = { cube: cubeNet, pave: paveNet, pyramide: pyramidNet }
const NET_FACTS = {
  cube: 'Le cube a 6 faces : ce sont 6 carrés pareils !',
  pave: 'Le pavé a 6 faces : ce sont des rectangles !',
  pyramide: 'La pyramide a 5 faces : un carré, et 4 triangles !',
}

// Niveau 10 : on pose une face sur la feuille et on trace son tour.
const G = { front: '#e9ecef', top: '#f8f9fa', side: '#ced4da' }
export const TRACE = {
  cube: { shape: 'carre', draw: (c) => box(BOX.cube, { ...G, front: c }), success: 'On dessine un carré ! Les faces du cube sont des carrés.' },
  pave: { shape: 'rectangle', draw: (c) => box(BOX.large, { ...G, front: c }), success: 'On dessine un rectangle ! Le pavé a des faces en rectangle.' },
  'pave-haut': { shape: 'rectangle', draw: (c) => box(BOX.haut, { ...G, front: c }), success: 'On dessine un rectangle, tout debout !' },
  cylindre: { shape: 'cercle', draw: (c) => cylinderUp('#dee2e6', { topFill: c }), success: 'On dessine un rond ! La face du cylindre est toute ronde.' },
  'cylindre-couche': { shape: 'cercle', draw: (c) => cylinderSide('#dee2e6', c), success: 'On dessine un rond ! Le bout du cylindre est tout rond.' },
  cone: { shape: 'cercle', draw: (c) => coneSide('#dee2e6', c), success: 'On dessine un rond ! La face du cône est toute ronde.' },
  pyramide: { shape: 'triangle', draw: (c) => pyramid('#dee2e6', { leftFill: c, rightFill: G.side }), success: 'On dessine un triangle ! La pyramide a des faces en triangle.' },
}

const ARROW =
  '<svg viewBox="0 0 40 24" class="unfold-arrow" aria-hidden="true"><path d="M3,12 H31 M23,4 L33,12 L23,20" fill="none" stroke="#7a55f0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'

// ---------- Le jeu ----------

const solidChoices = (list, { turned }) => {
  const colors = sample(COLORS, list.length)
  return list.map((s, i) => ({ value: s, label: solidSvg(s, colors[i], turned ? anyView(s) : {}), aria: NAMES[s] }))
}

export default {
  id: 'solides',
  world: 'nombres',
  title: 'Les solides',
  icon: '🎲',
  tile: 'tile-teal',
  levels: 10,
  skill: 'Reconnaître et nommer le cube, la boule, le cylindre et la pyramide, puis le pavé et le cône ; trier ce qui roule ; ne pas confondre le carré et le cube ; compter les faces.',
  levelInfo: [
    'Le cube, la boule, le cylindre ou la pyramide (3 à la fois)',
    'Les 4 solides, couchés ou tournés',
    'Avec le pavé et le cône (5 solides)',
    'Ça roule ou ça ne roule pas ?',
    'L’intrus tout plat : le carré n’est pas un cube',
    'Les objets : le ballon, le dé, la boîte de conserve…',
    'Encore des objets, avec les 6 solides',
    'Combien de faces vois-tu ?',
    'Le solide déplié : combien de faces en tout ?',
    'On trace le tour d’une face : quelle forme ?',
  ],
  intro: "On joue avec les solides : des formes qu'on peut prendre dans la main !",

  makeQuestion(level, ctx) {
    if (level === 4) return rolling(ctx)
    if (level === 5) return flatOne(ctx)
    if (level === 6 || level === 7) return objects(level, ctx)
    if (level === 8) return seenFaces(ctx)
    if (level === 9) return unfolded(ctx)
    if (level === 10) return trace(ctx)
    return findSolid(level, ctx)
  },
}

// Niveaux 1 à 3 : touche le solide qu'on nomme.
function findSolid(level, ctx) {
  const pool = level === 3 ? SOLIDS : GS_SOLIDS
  const target = pickAvoiding(pool, ctx.recent)
  let list
  if (level === 1) list = [target, ...sample(GS_SOLIDS.filter((s) => s !== target), 2)]
  else if (level === 2) list = GS_SOLIDS
  else {
    // 5 solides sur 6 : on garde toujours celui qui ressemble le plus à la réponse.
    const left = pick(SOLIDS.filter((s) => s !== target && s !== TWIN[target]))
    list = SOLIDS.filter((s) => s !== left)
  }
  const name = NAMES[target]
  return {
    key: target,
    kind: 'shape',
    prompt: `Touche ${name} !`,
    speech: `Touche | ${name} !`,
    again: `Touche ${name} !`,
    choices: solidChoices(shuffle(list), { turned: level > 1 }),
    answer: target,
    success: FACTS[target],
  }
}

// Niveau 4 : un seul solide roule (ou un seul ne roule pas).
function rolling(ctx) {
  const target = pickAvoiding(SOLIDS, ctx.recent)
  const rolls = ROLLS[target]
  const others = SOLIDS.filter((s) => ROLLS[s] !== rolls)
  const what = rolls ? 'qui roule' : 'qui ne roule pas'
  return {
    key: target,
    kind: 'shape',
    prompt: `Touche le solide ${what} !`,
    speech: `Touche le solide | ${what} !`,
    again: `Touche le solide ${what} !`,
    choices: solidChoices(shuffle([target, ...others]), { turned: true }),
    answer: target,
    success: ROLL_FACTS[target],
  }
}

// Niveau 5 : quatre solides et une forme toute plate, à côté du solide qui lui ressemble.
function flatOne(ctx) {
  const flat = pickAvoiding(Object.keys(FLAT_TWIN), ctx.recent)
  const twin = FLAT_TWIN[flat]
  const solids = shuffle([twin, ...sample(SOLIDS.filter((s) => s !== twin), 3)])
  const colors = sample(COLORS, 5)
  const items = shuffle([...solids.map((s) => ({ value: s, solid: s })), { value: 'plat', flat }])
  const she = FEMININE.has(twin)
  const twinName = NAMES[twin].replace(/^./, (c) => c.toUpperCase())
  return {
    key: flat,
    kind: 'shape',
    prompt: 'Touche la forme toute plate : ce n’est pas un solide !',
    speech: "Trouve l'intrus ! | Touche la forme toute plate : ce n'est pas un solide !",
    again: 'Touche la forme toute plate !',
    choices: items.map((it, i) =>
      it.flat
        ? { value: it.value, label: shapeSvg(it.flat, colors[i]), aria: FLAT_NAMES[it.flat] }
        : { value: it.value, label: solidSvg(it.solid, colors[i], anyView(it.solid)), aria: NAMES[it.solid] },
    ),
    answer: 'plat',
    success: `C'est ${FLAT_NAMES[flat]} : il est tout plat. ${twinName}, ${she ? 'elle' : 'lui'}, est un solide : on peut ${she ? 'la' : 'le'} prendre dans la main !`,
  }
}

// Niveaux 6 et 7 : un objet de tous les jours, et le solide auquel il ressemble.
function objects(level, ctx) {
  const ids = Object.keys(OBJECTS).filter((id) => level === 7 || OBJECTS[id].easy)
  const id = pickAvoiding(ids, ctx.recent)
  const o = OBJECTS[id]
  const list = level === 7 ? SOLIDS : [o.solid, ...sample(SOLIDS.filter((s) => s !== o.solid), 3)]
  return {
    key: id,
    kind: 'shape',
    prompt: `À quel solide ressemble ${o.the} ?`,
    speech: `Regarde bien. | À quel solide ressemble ${o.the} ?`,
    again: `À quel solide ressemble ${o.the} ?`,
    visual: `<div class="shape-solo pop-in">${objectSvg(id)}</div>`,
    choices: solidChoices(shuffle(list), { turned: false }),
    answer: o.solid,
    success: o.success,
  }
}

// Niveau 8 : combien de faces voit-on ? Chaque face a sa couleur.
function seenFaces(ctx) {
  const id = pickAvoiding(Object.keys(FACE_VIEWS), ctx.recent)
  const v = FACE_VIEWS[id]
  const total = TOTAL_FACES[v.solid]
  return {
    key: id,
    kind: 'number',
    prompt: 'Combien de faces vois-tu ?',
    speech: 'Compte les faces que tu vois ! | Combien de faces vois-tu ?',
    again: 'Combien de faces vois-tu ?',
    visual: `<div class="shape-solo pop-in">${svg(v.draw(sample(COLORS, 3)))}</div>`,
    choices: [1, 2, 3, 4].map((n) => ({ value: n, label: String(n) })),
    answer: v.faces,
    success: `Tu vois ${v.faces} faces ! Les autres sont cachées derrière : ${NAMES[v.solid]} en a ${total} en tout.`,
  }
}

// Niveau 9 : le solide déplié. On compte toutes ses faces, même celles qu'on ne voyait pas.
function unfolded(ctx) {
  const solid = pickAvoiding(Object.keys(NETS), ctx.recent)
  const color = pick(COLORS)
  const net = svg(NETS[solid](sample(COLORS, 6)), { cls: 'net', view: solid === 'pyramide' ? '13 13 74 74' : '15 20 70 60' })
  const name = NAMES[solid]
  return {
    key: solid,
    kind: 'number',
    prompt: `On a déplié ${name}. Combien de faces a-t-${FEMININE.has(solid) ? 'elle' : 'il'} ?`,
    speech: `On a déplié ${name} ! | Compte ses faces : combien y en a-t-il ?`,
    again: 'Compte les faces : combien y en a-t-il ?',
    visual: `<div class="solid-unfold pop-in">${solidSvg(solid, color)}${ARROW}${net}</div>`,
    choices: [4, 5, 6, 7].map((n) => ({ value: n, label: String(n) })),
    answer: TOTAL_FACES[solid],
    success: NET_FACTS[solid],
  }
}

// Niveau 10 : la face en couleur, posée sur une feuille : quelle forme dessine-t-on en traçant son tour ?
function trace(ctx) {
  const shape = pickAvoiding(['carre', 'rectangle', 'cercle', 'triangle'], ctx.recent)
  const id = pick(Object.keys(TRACE).filter((k) => TRACE[k].shape === shape))
  const t = TRACE[id]
  const flats = shuffle(['cercle', 'carre', 'triangle', 'rectangle'])
  const colors = sample(COLORS, 5)
  return {
    key: shape,
    kind: 'shape',
    traced: id,
    prompt: 'On pose la face en couleur sur une feuille, et on trace tout autour. Quelle forme on dessine ?',
    speech: "Regarde la face en couleur. | On la pose sur une feuille, et on trace tout autour. Quelle forme on dessine ?",
    again: 'Quelle forme on dessine ?',
    visual: `<div class="shape-solo pop-in">${svg(t.draw(colors[4]))}</div>`,
    choices: flats.map((s, i) => ({ value: s, label: shapeSvg(s, colors[i]), aria: FLAT_NAMES[s] })),
    answer: shape,
    success: t.success,
  }
}
