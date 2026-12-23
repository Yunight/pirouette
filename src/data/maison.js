const option = (name, icon, color, accent) => ({ name, icon, color, accent })

export const featherColors = [
  option('Violet', '', '#8b6cff', '#6f4ef0'),
  option('Framboise', '', '#ec6493', '#c64473'),
  option('Bleu', '', '#63a6ef', '#3579c9'),
  option('Menthe', '', '#48bd9d', '#258f7c'),
  option('Abricot', '', '#f29051', '#cb5d35'),
]

export const hats = [
  option('Sans chapeau', '✕'), option('Couronne', '👑'), option('Bonnet', '🧢'),
  option('Magicien', '🪄'), option('Béret', '🎨'), option('Oreilles', '🐰'), option('Étoile', '⭐'),
]

export const glasses = [
  option('Sans lunettes', '✕'), option('Rondes', '👓'), option('Cœurs', '💗'), option('Soleil', '🕶️'),
]

export const collars = [
  option('Sans accessoire', '✕'), option('Nœud', '🎀'), option('Écharpe', '🧣'),
  option('Médaille', '🏅'), option('Fleur', '🌼'),
]

export const walls = [
  option('Lilas', '', '#ddd4fc', '#b9a2ec'), option('Rose', '', '#f9d5e7', '#ea9ebc'),
  option('Menthe', '', '#d2f3e7', '#91d7c3'), option('Ciel', '', '#d1eaff', '#92bce8'),
  option('Abricot', '', '#ffe3bd', '#eab782'),
]

export const floors = [
  option('Miel', '', '#efbd8e', '#d79a68'), option('Bois clair', '', '#f3dbc0', '#dec09e'),
  option('Chocolat', '', '#b7886d', '#956b57'), option('Sable rose', '', '#efc3b9', '#dba39b'),
]

export const beds = [
  option('Lilas', '🛏️', '#9675e5', '#c7b5fb'), option('Cerise', '🛏️', '#da6684', '#ffc2d1'),
  option('Océan', '🛏️', '#508cdb', '#a8d7fa'), option('Forêt', '🛏️', '#409978', '#afe5b7'),
]

export const rugs = [
  option('Nuage', '', '#fff1de', '#f8ccaa'), option('Pêche', '', '#ffc6a5', '#f78e81'),
  option('Lagune', '', '#9de3d5', '#58bcae'), option('Lavande', '', '#d5b9fc', '#b382eb'),
  option('Sans tapis', '✕', 'transparent', 'transparent'),
]

export const skies = [
  option('Soleil', '☀️', '#a1d9fa', '#fdd473'), option('Coucher de soleil', '🌅', '#e9a1ca', '#ffc894'),
  option('Nuit', '🌙', '#444785', '#d0ccff'),
]

// Les douze premiers indices correspondent aux objets de l’ancienne maison.
export const decorations = [
  option('Plante', '🪴'), option('Nounours', '🧸'), option('Chaise', '🪑'), option('Petit lit', '🛏️'),
  option('Arbre', '🌳'), option('Gâteau', '🍰'), option('Palette', '🎨'), option('Livres', '📚'),
  option('Télescope', '🔭'), option('Planète', '🪐'), option('Fontaine', '⛲'), option('Château', '🏰'),
  option('Lampe', '🏮'), option('Ballon', '🎈'), option('Fleurs', '🌷'), option('Petit train', '🚂'),
  option('Dinosaure', '🦕'), option('Cadeau', '🎁'),
]

export const MAX_DECORATIONS = 12

export function optionIndex(options, value) {
  return Number.isInteger(value) && value >= 0 && value < options.length ? value : 0
}

export function decorationPosition(x, y) {
  return {
    x: Math.round(Math.max(8, Math.min(92, x))),
    y: Math.round(Math.max(15, Math.min(88, y))),
  }
}

export function bedroomDecorations(settings) {
  if (Array.isArray(settings.bedroom?.objects)) {
    return settings.bedroom.objects
      .filter((obj) => obj && Number.isInteger(obj.item) && decorations[obj.item] && Number.isFinite(obj.x) && Number.isFinite(obj.y))
      .slice(0, MAX_DECORATIONS)
      .map(({ item, x, y }) => ({ item, ...decorationPosition(x, y) }))
  }

  const previousRoom = settings.rooms?.[0]
  if (!previousRoom) return [{ item: 0, x: 83, y: 62 }, { item: 1, x: 45, y: 79 }]
  return Object.entries(previousRoom).flatMap(([cell, item]) =>
    cell >= 0 && cell < 9 && cell !== '4' && Number.isInteger(item) && item >= 0 && item < 12
      ? [{ item, x: 19 + (Number(cell) % 3) * 31, y: 25 + Math.floor(Number(cell) / 3) * 27 }]
      : [],
  )
}
