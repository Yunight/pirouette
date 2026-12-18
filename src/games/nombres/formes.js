import { pick, pickAvoiding, rand, sample, shuffle } from '../../lib/utils.js'

const SHAPES = ['cercle', 'carre', 'triangle', 'rectangle']
const NAMES = { cercle: 'le rond', carre: 'le carré', triangle: 'le triangle', rectangle: 'le rectangle' }
const FACTS = {
  cercle: "Le rond est tout rond : il n'a pas de coin !",
  carre: 'Le carré a 4 côtés, tous pareils !',
  triangle: 'Le triangle a 3 côtés et 3 pointes !',
  rectangle: 'Le rectangle a 4 côtés : 2 longs et 2 courts !',
}
const COLORS = ['#ff6b6b', '#4dabf7', '#ffd43b', '#51cf66', '#b197fc', '#ff922b', '#f783ac', '#22b8cf']

export function shapeSvg(shape, color, { rot = 0, scale = 1, squat = false } = {}) {
  const body = {
    cercle: '<circle cx="50" cy="50" r="38"/>',
    carre: '<rect x="16" y="16" width="68" height="68" rx="3"/>',
    triangle: '<polygon points="50,12 90,84 10,84"/>',
    rectangle: squat ? '<rect x="10" y="27" width="80" height="46" rx="3"/>' : '<rect x="5" y="31" width="90" height="38" rx="3"/>',
  }[shape]
  return `<svg viewBox="0 0 100 100" class="shape" aria-hidden="true"><g fill="${color}" stroke="rgb(0 0 0 / .18)" stroke-width="3" stroke-linejoin="round" transform="translate(50 50) rotate(${rot}) scale(${scale}) translate(-50 -50)">${body}</g></svg>`
}

export default {
  id: 'formes',
  world: 'nombres',
  title: 'Les formes',
  icon: '🔺',
  tile: 'tile-violet',
  levels: 3,
  skill: 'Reconnaître et nommer le carré, le rectangle, le triangle et le cercle, même tournés.',
  levelInfo: ['3 formes bien droites', '4 formes de tailles variées', '4 formes tournées dans tous les sens'],
  intro: 'Ouvre grand les yeux, on cherche des formes !',

  makeQuestion(level, ctx) {
    const target = pickAvoiding(SHAPES, ctx.recent)
    const n = level === 1 ? 3 : 4
    const list = shuffle([target, ...sample(SHAPES.filter((s) => s !== target), n - 1)])
    const colors = sample(COLORS, n)
    const opts = () =>
      level === 1
        ? {}
        : level === 2
          ? { scale: rand(70, 100) / 100 }
          : { rot: pick([15, 30, 45, 60, 90, 120, 160, 200, 250, 315]), scale: rand(70, 92) / 100, squat: true }
    const name = level > 1 && target === 'cercle' ? 'le cercle' : NAMES[target]
    return {
      key: target,
      kind: 'shape',
      prompt: `Touche ${name} !`,
      speech: `Touche ${name} !`,
      choices: list.map((s, i) => ({ value: s, label: shapeSvg(s, colors[i], opts()), aria: NAMES[s] })),
      answer: target,
      success: level === 3 && target === 'carre' ? `Même tourné, c'est toujours un carré ! ${FACTS.carre}` : FACTS[target],
    }
  },
}
