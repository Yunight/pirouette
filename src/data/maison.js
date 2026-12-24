const option = (name, icon, color, accent) => ({ name, icon, color, accent })

export const featherColors = [
  option('Violet', '', '#8b6cff', '#6f4ef0'),
  option('Framboise', '', '#ec6493', '#c64473'),
  option('Bleu', '', '#63a6ef', '#3579c9'),
  option('Menthe', '', '#48bd9d', '#258f7c'),
  option('Abricot', '', '#f29051', '#cb5d35'),
  option('Neige', '', '#f1f1fc', '#b9c4ea'), option('Sapin', '', '#438d71', '#28674f'),
  option('Caramel', '', '#be8058', '#925435'), option('Prune', '', '#aa6dba', '#783e91'),
]

// Le bout des ailes et des aigrettes.
export const tipColors = [
  option('Turquoise', '', '#2ac5d8', '#1ba3b8'), option('Rose', '', '#ff86b3', '#e0618f'),
  option('Doré', '', '#ffc83d', '#e8a020'), option('Vert pomme', '', '#8fd14f', '#6aad2f'),
  option('Rouge', '', '#f4566a', '#cf3a4f'), option('Blanc', '', '#f1f1fc', '#c9d1ee'),
]

export const hats = [
  option('Sans chapeau', '✕'), option('Couronne', '👑'), option('Bonnet', '🧢'),
  option('Magicien', '🪄'), option('Béret', '🎨'), option('Oreilles', '🐰'), option('Étoile', '⭐'),
  option('Bonnet de Noël', '🎅'), option('Bois de renne', '🦌'), option('Chapeau de lutin', '🎄'),
  option('Cache-oreilles', '❄️'), option('Pirate', '🏴‍☠️'), option('Exploratrice', '🧭'),
  option('Fleurs', '🌸'), option('Casquette', '🧢'), option('Diadème', '💎'), option('Cuisine', '🍳'),
]

export const glasses = [
  option('Sans lunettes', '✕'), option('Rondes', '👓'), option('Cœurs', '💗'), option('Soleil', '🕶️'),
  option('Étoilées', '🌟'), option('Givrées', '❄️'), option('Plongée', '🐠'), option('Aviateur', '✈️'),
  option('Super-héros', '⭐'),
]

export const collars = [
  option('Sans accessoire', '✕'), option('Nœud', '🎀'), option('Écharpe', '🧣'),
  option('Médaille', '🏅'), option('Fleur', '🌼'),
  option('Écharpe de Noël', '🧣'), option('Grelot', '🔔'), option('Nœud doré', '🎀'),
  option('Flocon', '❄️'), option('Foulard', '🧣'), option('Jumelles', '🔭'), option('Perles', '📿'),
  option('Collier de fleurs', '🌺'),
]

export const walls = [
  option('Lilas', '', '#ddd4fc', '#b9a2ec'), option('Rose', '', '#f9d5e7', '#ea9ebc'),
  option('Menthe', '', '#d2f3e7', '#91d7c3'), option('Ciel', '', '#d1eaff', '#92bce8'),
  option('Abricot', '', '#ffe3bd', '#eab782'),
  option('Noël', '🎄', '#cce5d2', '#72a48b'), option('Givre', '❄️', '#cce2f7', '#9ebddb'),
]

export const floors = [
  option('Miel', '', '#efbd8e', '#d79a68'), option('Bois clair', '', '#f3dbc0', '#dec09e'),
  option('Chocolat', '', '#b7886d', '#956b57'), option('Sable rose', '', '#efc3b9', '#dba39b'),
  option('Chêne', '', '#c69a7c', '#9d6d51'),
]

export const beds = [
  option('Lilas', '🛏️', '#9675e5', '#c7b5fb'), option('Cerise', '🛏️', '#da6684', '#ffc2d1'),
  option('Océan', '🛏️', '#508cdb', '#a8d7fa'), option('Forêt', '🛏️', '#409978', '#afe5b7'),
  option('Carreaux de Noël', '🎁', '#a52f46', '#ee868b'), option('Flocons', '❄️', '#709ad4', '#bddaf1'),
]

export const rugs = [
  option('Nuage', '', '#fff1de', '#f8ccaa'), option('Pêche', '', '#ffc6a5', '#f78e81'),
  option('Lagune', '', '#9de3d5', '#58bcae'), option('Lavande', '', '#d5b9fc', '#b382eb'),
  option('Sans tapis', '✕', 'transparent', 'transparent'),
  option('Rouge de fête', '', '#c34457', '#f9d895'), option('Flocon', '❄️', '#d6edff', '#89b6e4'),
]

export const skies = [
  option('Soleil', '☀️', '#a1d9fa', '#fdd473'), option('Coucher de soleil', '🌅', '#e9a1ca', '#ffc894'),
  option('Nuit', '🌙', '#444785', '#d0ccff'),
  option('Neige', '❄️', '#799ac9', '#fdedbb'),
]

// Les douze premiers indices correspondent aux objets de l’ancienne maison.
const everydayDecorations = [
  option('Plante', '🪴'), option('Nounours', '🧸'), option('Chaise', '🪑'), option('Petit lit', '🛏️'),
  option('Arbre', '🌳'), option('Gâteau', '🍰'), option('Palette', '🎨'), option('Livres', '📚'),
  option('Télescope', '🔭'), option('Planète', '🪐'), option('Fontaine', '⛲'), option('Château', '🏰'),
  option('Lampe', '🏮'), option('Ballon', '🎈'), option('Fleurs', '🌷'), option('Petit train', '🚂'),
  option('Dinosaure', '🦕'), option('Cadeau', '🎁'),
]

const festiveDecorations = [
  { ...option('Sapin de Noël', '🎄'), art: 'tree' }, option('Bonhomme de neige', '⛄'),
  { ...option('Couronne de Noël', '🌿'), art: 'wreath' }, option('Chaussette de Noël', '🧦'),
  option('Renard', '🦊'), option('Pain d’épices', '🍪'), option('Bougie', '🕯️'), option('Cloche', '🔔'),
  option('Luge', '🛷'), option('Flocon de neige', '❄️'), option('Petit renne', '🦌'), option('Étoile dorée', '🌟'),
]

export const decorations = [...everydayDecorations, ...festiveDecorations]
export const decorationOrder = [
  ...festiveDecorations.map((_, i) => everydayDecorations.length + i),
  ...everydayDecorations.map((_, i) => i),
]

export const clothes = [
  option('Sans vêtement', '✕'), option('Pull de Noël', '🧶', '#bb344b', '#f5e1be'),
  option('Manteau de Noël', '🎅', '#d43847', '#fff1da'), option('Veste de lutin', '🎄', '#3e9067', '#ecc662'),
  option('Cape de neige', '❄️', '#9da9ee', '#dcf2ff'), option('Salopette', '👖', '#4571af', '#a5c7e9'),
  option('Cape de roi', '👑', '#d7303a', '#ffe9d8'), option('Super-héros', '⭐', '#3f7df0', '#ffc42e'),
  option('Robe de princesse', '👗', '#f55d92', '#ffc9d6'), option('Pirate', '🏴‍☠️', '#4a5fd0', '#ffe9d8'),
  option('Astronaute', '🚀', '#f2effa', '#ff8c1f'), option('Exploratrice', '🧭', '#d6ad78', '#8a5a3c'),
  option('Tutu', '🩰', '#4fd0c4', '#a8f0e8'),
]

export const roomPresets = [
  { ...option('Noël', '🎄'), values: { wall: 5, floor: 4, bed: 4, rug: 5, sky: 3 } },
  { ...option('Hiver', '❄️'), values: { wall: 6, floor: 1, bed: 5, rug: 6, sky: 3 } },
  { ...option('Lilas', '🪻'), values: { wall: 0, floor: 0, bed: 0, rug: 0, sky: 0 } },
]

export const outfitPresets = [
  { ...option('Père Noël', '🎅'), values: { feathers: 0, hat: 7, glasses: 1, collar: 7, clothes: 2 } },
  { ...option('Renne', '🦌'), values: { feathers: 7, hat: 8, glasses: 0, collar: 6, clothes: 1 } },
  { ...option('Lutin', '🎄'), values: { feathers: 1, hat: 9, glasses: 4, collar: 7, clothes: 3 } },
  { ...option('Hibou des neiges', '❄️'), values: { feathers: 5, hat: 10, glasses: 5, collar: 8, clothes: 4 } },
  { ...option('Exploratrice', '🧭'), values: { feathers: 0, hat: 12, glasses: 0, collar: 10, clothes: 11 } },
  { ...option('Super-héros', '⭐'), values: { feathers: 2, hat: 0, glasses: 8, collar: 0, clothes: 7 } },
  { ...option('Pirate', '🏴‍☠️'), values: { feathers: 1, hat: 11, glasses: 0, collar: 0, clothes: 9 } },
  { ...option('Astronaute', '🚀'), values: { feathers: 0, hat: 0, glasses: 7, collar: 0, clothes: 10 } },
  { ...option('Reine', '👑'), values: { feathers: 0, hat: 1, glasses: 0, collar: 0, clothes: 6 } },
  { ...option('Princesse', '👗'), values: { feathers: 1, hat: 15, glasses: 0, collar: 11, clothes: 8 } },
  { ...option('Danseuse', '🩰'), values: { feathers: 8, hat: 13, glasses: 0, collar: 0, clothes: 12 } },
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
