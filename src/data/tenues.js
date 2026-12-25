// Les morceaux dessinés de Pirouette (scripts/dessins/mascotte.py), et leur place sur elle.
// Les unités sont celles de son dessin : 120 de large, 124 de haut. Pour chaque habit : [largeur, milieu, bas, hauteur],
// dans l'ordre de hats, glasses, collars et clothes (src/data/maison.js), sans le premier choix, qui est « rien ».
const files = import.meta.glob('../dessins/pirouette/*.webp', { eager: true, query: '?no-inline', import: 'default' })

/** L'adresse d'un morceau : « tete-0 », « chapeau-3 »… */
export const piece = (name) => files[`../dessins/pirouette/${name}.webp`]

/** Les adresses de tous les morceaux. */
export const pieceUrls = Object.values(files)

const hats = [
  [44, 60, 26], [82, 60, 37], [80, 60, 33], [66, 57, 29], [62, 60, 42.5], [58, 60, 44.5], [82, 61, 33], [74, 60, 42.5],
  [78, 61, 33], [116, 60, 66], [84, 60, 34], [92, 60, 34], [76, 60, 44], [76, 60, 35], [66, 60, 39.5], [62, 60, 25],
]
const glasses = [
  [64, 60, 63], [66, 60, 63], [64, 60, 63], [74, 60, 62], [66, 60, 63], [70, 60, 65], [70, 60, 65], [70, 60, 65],
]
const collars = [
  [36, 60, 93], [50, 60, 104], [36, 60, 98], [38, 60, 98], [50, 60, 104], [40, 60, 97], [36, 60, 92], [30, 60, 99],
  [44, 60, 103], [32, 60, 100], [44, 60, 96], [52, 60, 101],
]
const clothes = [
  [58, 60, 111], [62, 60, 112], [58, 60, 111], [68, 60, 112], [57, 60, 111], [70, 60, 113], [68, 60, 112], [64, 60, 113],
  [58, 60, 111], [58, 60, 111], [58, 60, 111], [68, 60, 112],
]
const places = { chapeau: hats, lunettes: glasses, cou: collars, habit: clothes }

// Les capes passent par-dessus les ailes.
export const isCape = (index) => [4, 6, 7].includes(index)

// Les serre-tête passent derrière la tête : leur arceau en dépasse à peine.
export const isHeadband = (index) => [5, 6, 8, 13, 15].includes(index)

const image = (name, x, y, w, h) =>
  `<image href="${piece(name)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`

const ratios = {
  chapeau: [0.749, 0.84, 0.867, 0.642, 0.992, 0.93, 0.667, 0.714, 0.822, 0.706, 0.607, 0.613, 0.694, 0.774, 0.758, 0.693],
  lunettes: [0.515, 0.482, 0.501, 0.533, 0.518, 0.566, 0.605, 0.578],
  cou: [0.638, 0.792, 0.691, 0.706, 0.801, 0.618, 0.608, 0.985, 0.838, 0.95, 0.635, 0.663],
  habit: [0.886, 0.834, 0.895, 0.757, 0.957, 0.753, 0.827, 0.84, 0.922, 0.928, 0.934, 0.775],
}

/** Un habit à sa place (rien pour le choix 0). */
export function garment(kind, index) {
  const place = places[kind][index - 1]
  if (!place) return ''
  const [w, middle, bottom, h = w * ratios[kind][index - 1]] = place
  return image(`${kind}-${index}`, middle - w / 2, +(bottom - h).toFixed(2), w, +h.toFixed(2))
}

export const owlPiece = {
  head: (color) => image(`tete-${color}`, 21.9, 1, 76.3, 76.3),
  body: (color) => image(`corps-${color}`, 21.9, 65.6, 76.3, 53.4),
  tufts: (tip) => image(`aigrettes-${tip}`, 21.9, 1, 76.3, 21.6),
  wing: (color, tip) => image(`aile-${color}`, 13, 70, 28, 33.6) + image(`bouts-${tip}`, 13, 70, 28, 33.6),
  mouth: () => image('bouche', 52, 50.5, 16, 18.9),
  beak: () => image('bec', 52, 50.5, 16, 18.9),
  closedBeak: () => image('bec-ferme', 52, 50.5, 16, 14.6),
}
