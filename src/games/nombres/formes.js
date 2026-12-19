import { pick, pickAvoiding, rand, sample, shuffle } from '../../lib/utils.js'

const BASIC = ['cercle', 'carre', 'triangle', 'rectangle']
// Les formes de chaque niveau : les niveaux 4 et 5 ajoutent le losange, l'ovale puis l'hexagone.
export const SHAPES_BY_LEVEL = {
  1: BASIC,
  2: BASIC,
  3: BASIC,
  4: [...BASIC, 'losange', 'ovale'],
  5: [...BASIC, 'losange', 'ovale', 'hexagone'],
  6: [...BASIC, 'losange', 'ovale', 'hexagone', 'pentagone', 'demi-cercle'],
}
const ALL = SHAPES_BY_LEVEL[6]
for (const level of [7, 8, 9, 10]) SHAPES_BY_LEVEL[level] = ALL

// Le nombre de côtés des formes qui en ont (niveau 7).
const SIDES = { triangle: 3, carre: 4, rectangle: 4, losange: 4, pentagone: 5, hexagone: 6 }

const PLURAL = {
  cercle: 'ronds',
  carre: 'carrés',
  triangle: 'triangles',
  rectangle: 'rectangles',
  losange: 'losanges',
  ovale: 'ovales',
  hexagone: 'hexagones',
  pentagone: 'pentagones',
  'demi-cercle': 'demi-cercles',
}

// Devinettes du niveau 10 : on ne dit pas le nom de la forme.
const RIDDLES = {
  cercle: "Je suis tout rond, et je n'ai pas de coin.",
  carre: "J'ai 4 côtés, tous pareils, et 4 coins bien droits.",
  triangle: "J'ai 3 côtés et 3 pointes.",
  rectangle: "J'ai 4 côtés : 2 longs et 2 courts.",
  losange: "J'ai 4 côtés pareils, et je suis tout étiré, comme un cerf-volant.",
  ovale: 'Je suis un rond allongé, comme un œuf.',
  hexagone: "J'ai 6 côtés, comme les petites cases des abeilles.",
  pentagone: "J'ai 5 côtés, comme la maison que tu dessines.",
  'demi-cercle': 'Je suis un rond coupé en deux.',
}
const NAMES = {
  cercle: 'le rond',
  carre: 'le carré',
  triangle: 'le triangle',
  rectangle: 'le rectangle',
  losange: 'le losange',
  ovale: "l'ovale",
  hexagone: "l'hexagone",
  pentagone: 'le pentagone',
  'demi-cercle': 'le demi-cercle',
}
const FACTS = {
  cercle: "Le rond est tout rond : il n'a pas de coin !",
  carre: 'Le carré a 4 côtés, tous pareils !',
  triangle: 'Le triangle a 3 côtés et 3 pointes !',
  rectangle: 'Le rectangle a 4 côtés : 2 longs et 2 courts !',
  losange: 'Le losange a 4 côtés pareils, comme un carré tout étiré !',
  ovale: "L'ovale est un rond allongé, comme un œuf !",
  hexagone: "L'hexagone a 6 côtés, comme les petites cases des abeilles !",
  pentagone: 'Le pentagone a 5 côtés, comme la maison que tu dessines !',
  'demi-cercle': "Le demi-cercle, c'est un rond coupé en deux !",
}
const COLORS = ['#ff6b6b', '#4dabf7', '#ffd43b', '#51cf66', '#b197fc', '#ff922b', '#f783ac', '#22b8cf']

export function shapeSvg(shape, color, { rot = 0, scale = 1, squat = false } = {}) {
  const body = {
    cercle: '<circle cx="50" cy="50" r="38"/>',
    carre: '<rect x="16" y="16" width="68" height="68" rx="3"/>',
    triangle: '<polygon points="50,12 90,84 10,84"/>',
    rectangle: squat ? '<rect x="10" y="27" width="80" height="46" rx="3"/>' : '<rect x="5" y="31" width="90" height="38" rx="3"/>',
    losange: '<polygon points="50,6 80,50 50,94 20,50"/>',
    ovale: '<ellipse cx="50" cy="50" rx="44" ry="28"/>',
    hexagone: '<polygon points="28,12 72,12 94,50 72,88 28,88 6,50"/>',
    pentagone: '<polygon points="50,8 92,40 76,90 24,90 8,40"/>',
    'demi-cercle': '<path d="M8,70 A42,42 0 0 1 92,70 Z"/>',
  }[shape]
  return `<svg viewBox="0 0 100 100" class="shape" aria-hidden="true"><g fill="${color}" stroke="rgb(0 0 0 / .18)" stroke-width="3" stroke-linejoin="round" transform="translate(50 50) rotate(${rot}) scale(${scale}) translate(-50 -50)">${body}</g></svg>`
}

export default {
  id: 'formes',
  world: 'nombres',
  title: 'Les formes',
  icon: '🔺',
  tile: 'tile-violet',
  levels: 10,
  skill: 'Reconnaître et nommer le carré, le rectangle, le triangle et le cercle, même tournés, puis compter leurs côtés.',
  levelInfo: [
    '3 formes bien droites',
    '4 formes de tailles variées',
    '4 formes tournées dans tous les sens',
    'Avec le losange et l’ovale (5 formes)',
    'Avec l’hexagone, tout tourné (6 formes)',
    'Avec le pentagone et le demi-cercle (6 formes)',
    'Combien de côtés ?',
    'Trouve l’intrus',
    'Combien de triangles dans le dessin ?',
    'Devinettes : « J’ai 3 côtés et 3 pointes… »',
  ],
  intro: 'Ouvre grand les yeux, on cherche des formes !',

  makeQuestion(level, ctx) {
    if (level === 7) return countSides(ctx)
    if (level === 8) return oddOneOut(ctx)
    if (level === 9) return countShapes(ctx)
    const shapes = SHAPES_BY_LEVEL[level]
    const target = pickAvoiding(shapes, ctx.recent)
    const n = [3, 4, 4, 5, 6, 6, 0, 0, 0, 6][level - 1]
    const list = shuffle([target, ...sample(shapes.filter((s) => s !== target), n - 1)])
    const colors = sample(COLORS, n)
    const turned = level === 3 || level === 5 || level === 6
    // Un carré tourné d'un demi-angle droit ressemble à un losange : avec le losange, on le tourne peu.
    const angles = (s) =>
      s === 'carre' && shapes.includes('losange') ? [10, 15, 20, 70, 75, 80] : [15, 30, 45, 60, 90, 120, 160, 200, 250, 315]
    const opts = (s) =>
      level === 1
        ? {}
        : !turned
          ? { scale: rand(70, 100) / 100 }
          : { rot: pick(angles(s)), scale: rand(70, 92) / 100, squat: true }
    const name = level > 1 && target === 'cercle' ? 'le cercle' : NAMES[target]
    const riddle = level === 10
    return {
      key: target,
      kind: 'shape',
      prompt: riddle ? `${RIDDLES[target]} Qui suis-je ?` : `Touche ${name} !`,
      speech: riddle ? `Devinette ! | ${RIDDLES[target]} | Qui suis-je ?` : `Touche | ${name} !`,
      again: riddle ? `${RIDDLES[target]} | Qui suis-je ?` : undefined,
      choices: list.map((s, i) => ({ value: s, label: shapeSvg(s, colors[i], opts(s)), aria: NAMES[s] })),
      answer: target,
      success: riddle
        ? `C'est ${name} ! ${FACTS[target]}`
        : turned && target === 'carre' ? `Même tourné, c'est toujours un carré ! ${FACTS.carre}` : FACTS[target],
    }
  },
}

// Le carré n'est tourné qu'un peu, pour ne pas le confondre avec le losange.
const turn = (s) => (s === 'carre' ? pick([0, 10, 80]) : s === 'losange' || s === 'cercle' ? 0 : pick([0, 30, 60, 90, 150, 200, 300]))

// Niveau 7 : combien de côtés a cette forme ?
function countSides(ctx) {
  const target = pickAvoiding(Object.keys(SIDES), ctx.recent)
  const sides = SIDES[target]
  return {
    key: target,
    kind: 'number',
    prompt: 'Combien de côtés a cette forme ?',
    speech: 'Compte les côtés ! | Combien de côtés a cette forme ?',
    visual: `<div class="shape-solo pop-in">${shapeSvg(target, pick(COLORS), { rot: turn(target), squat: true })}</div>`,
    choices: [3, 4, 5, 6].map((v) => ({ value: v, label: String(v) })),
    answer: sides,
    success: FACTS[target],
  }
}

// Niveau 8 : quatre formes pareilles (tailles, couleurs et sens variés), et un intrus.
function oddOneOut(ctx) {
  const target = pickAvoiding(ALL, ctx.recent)
  // Pas d'intrus trop proche : un carré tourné ressemble à un losange, un ovale à un rond.
  const close = { carre: ['losange'], losange: ['carre'], cercle: ['ovale'], ovale: ['cercle'] }
  const odd = pick(ALL.filter((s) => s !== target && !(close[target] ?? []).includes(s)))
  const colors = sample(COLORS, 5)
  const items = shuffle([
    ...Array.from({ length: 4 }, (_, i) => ({ value: `pareil-${i}`, shape: target })),
    { value: 'intrus', shape: odd },
  ])
  return {
    key: target,
    kind: 'shape',
    prompt: 'Quelle forme n’est pas comme les autres ?',
    speech: "Trouve l'intrus ! | Quelle forme n'est pas comme les autres ?",
    again: "Quelle forme n'est pas comme les autres ?",
    choices: items.map((it, i) => ({
      value: it.value,
      label: shapeSvg(it.shape, colors[i], { rot: turn(it.shape), scale: rand(65, 100) / 100, squat: true }),
      aria: NAMES[it.shape],
    })),
    answer: 'intrus',
    success: `C'est ${NAMES[odd]} ! Les autres sont des ${PLURAL[target]}.`,
  }
}

// Niveau 9 : un dessin plein de formes, on compte celles d'une sorte.
function countShapes(ctx) {
  const target = pickAvoiding(['triangle', 'cercle', 'carre', 'rectangle', 'hexagone'], ctx.recent)
  const k = rand(2, 6)
  const others = ALL.filter((s) => s !== target && !(target === 'carre' && s === 'losange') && !(target === 'cercle' && s === 'ovale'))
  // « d'hexagones », mais « de triangles ».
  const of = /^[aeiouh]/.test(PLURAL[target]) ? `d'${PLURAL[target]}` : `de ${PLURAL[target]}`
  const scene = shuffle([...Array(k).fill(target), ...Array.from({ length: rand(4, 6) }, () => pick(others))])
  return {
    key: target,
    kind: 'number',
    prompt: `Combien ${of} vois-tu ?`,
    speech: `Regarde bien le dessin. | Combien ${of} vois-tu ?`,
    again: `Combien ${of} ?`,
    visual: `<div class="shape-scene">${scene.map((s) => shapeSvg(s, pick(COLORS), { rot: turn(s), scale: rand(75, 100) / 100, squat: true })).join('')}</div>`,
    choices: shuffle([k - 1, k, k + 1, k + 2]).map((v) => ({ value: v, label: String(v) })),
    answer: k,
    success: `Il y a ${k} ${PLURAL[target]} !`,
  }
}
