import { pick, pickAvoiding, rand, sample, shuffle } from '../../lib/utils.js'

const BASIC = ['cercle', 'carre', 'triangle', 'rectangle']
// Les formes de chaque niveau : les niveaux 4 et 5 ajoutent le losange, l'ovale puis l'hexagone.
export const SHAPES_BY_LEVEL = {
  1: BASIC,
  2: BASIC,
  3: BASIC,
  4: [...BASIC, 'losange', 'ovale'],
  5: [...BASIC, 'losange', 'ovale', 'hexagone'],
}
const NAMES = {
  cercle: 'le rond',
  carre: 'le carré',
  triangle: 'le triangle',
  rectangle: 'le rectangle',
  losange: 'le losange',
  ovale: "l'ovale",
  hexagone: "l'hexagone",
}
const FACTS = {
  cercle: "Le rond est tout rond : il n'a pas de coin !",
  carre: 'Le carré a 4 côtés, tous pareils !',
  triangle: 'Le triangle a 3 côtés et 3 pointes !',
  rectangle: 'Le rectangle a 4 côtés : 2 longs et 2 courts !',
  losange: 'Le losange a 4 côtés pareils, comme un carré tout étiré !',
  ovale: "L'ovale est un rond allongé, comme un œuf !",
  hexagone: "L'hexagone a 6 côtés, comme les petites cases des abeilles !",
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
  }[shape]
  return `<svg viewBox="0 0 100 100" class="shape" aria-hidden="true"><g fill="${color}" stroke="rgb(0 0 0 / .18)" stroke-width="3" stroke-linejoin="round" transform="translate(50 50) rotate(${rot}) scale(${scale}) translate(-50 -50)">${body}</g></svg>`
}

export default {
  id: 'formes',
  world: 'nombres',
  title: 'Les formes',
  icon: '🔺',
  tile: 'tile-violet',
  levels: 5,
  skill: 'Reconnaître et nommer le carré, le rectangle, le triangle et le cercle, même tournés.',
  levelInfo: [
    '3 formes bien droites',
    '4 formes de tailles variées',
    '4 formes tournées dans tous les sens',
    'Avec le losange et l’ovale (5 formes)',
    'Avec l’hexagone, tout tourné (6 formes)',
  ],
  intro: 'Ouvre grand les yeux, on cherche des formes !',

  makeQuestion(level, ctx) {
    const shapes = SHAPES_BY_LEVEL[level]
    const target = pickAvoiding(shapes, ctx.recent)
    const n = [3, 4, 4, 5, 6][level - 1]
    const list = shuffle([target, ...sample(shapes.filter((s) => s !== target), n - 1)])
    const colors = sample(COLORS, n)
    const turned = level === 3 || level === 5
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
    return {
      key: target,
      kind: 'shape',
      prompt: `Touche ${name} !`,
      speech: `Touche | ${name} !`,
      choices: list.map((s, i) => ({ value: s, label: shapeSvg(s, colors[i], opts(s)), aria: NAMES[s] })),
      answer: target,
      success: turned && target === 'carre' ? `Même tourné, c'est toujours un carré ! ${FACTS.carre}` : FACTS[target],
    }
  },
}
