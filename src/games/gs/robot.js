import { game, quiz, picture } from './kit.js'
import { pick, rand, sample, shuffle, range } from '../../lib/utils.js'

const moves = { '⬆️': [0, -1], '⬇️': [0, 1], '⬅️': [-1, 0], '➡️': [1, 0] }
export function board(l) {
  const size = 3 + Math.floor(l / 4)
  const start = pick([0, size - 1, size * (size - 1), size * size - 1])
  const distance = Math.min(2 * (size - 1), 1 + Math.floor(l * 0.75))
  const dx = rand(Math.max(0, distance - size + 1), Math.min(size - 1, distance))
  const route = shuffle([
    ...Array(dx).fill(start % size === 0 ? '➡️' : '⬅️'),
    ...Array(distance - dx).fill(start < size ? '⬇️' : '⬆️'),
  ])
  const path = [start]
  for (const step of route) {
    const [x, y] = moves[step]
    path.push(path.at(-1) + x + y * size)
  }
  const walls = sample(
    range(0, size * size - 1).filter((i) => !path.includes(i)),
    Math.max(0, l - 2),
  )
  return { size, start, end: path.at(-1), route, walls }
}
function robot(l) {
  const { size, start, end, route, walls } = board(l)
  const prompt = 'Guide le robot vers l’étoile.'
  return {
    type: 'custom',
    key: [size, start, end, ...walls].join('-'),
    prompt,
    speech: prompt + ' Choisis les flèches, puis touche le triangle.',
    mount({ visual, choices }, api) {
      let pos = start,
        running = false
      const steps = []
      const draw = () =>
        (visual.innerHTML = `<div class="robot-grid" style="--n:${size}">${range(0, size * size - 1)
          .map((i) => `<span>${i === pos ? '<b class="robot-player">🤖</b>' : i === end ? '⭐' : walls.includes(i) ? '🌳' : ''}</span>`)
          .join('')}</div>`)
      draw()
      choices.innerHTML = `<div class="gs-row text-xl" data-plan></div><div class="gs-row robot-steps">${Object.keys(
        moves,
      )
        .map((x) => `<button class="btn btn-lg btn-circle">${x}</button>`)
        .join('')}
        <button class="btn btn-lg btn-circle" aria-label="Annuler">↩</button><button class="btn btn-lg btn-circle btn-primary" aria-label="Avancer">▶</button></div>`
      const plan = choices.querySelector('[data-plan]')
      const update = () => (plan.textContent = steps.join('') + ' · '.repeat(route.length - steps.length))
      update()
      choices.querySelectorAll('button').forEach(
        (b, i) =>
          (b.onclick = async () => {
            if (api.locked() || running) return
            if (i < 5) {
              if (i === 4) steps.pop()
              else if (steps.length < route.length) steps.push(Object.keys(moves)[i])
              update()
              return
            }
            if (!steps.length) return api.say('Touche une flèche.')
            running = true
            for (const step of steps) {
              const [dx, dy] = moves[step],
                x = (pos % size) + dx,
                y = Math.floor(pos / size) + dy
              if (x < 0 || y < 0 || x >= size || y >= size || walls.includes(y * size + x)) break
              const from = pos
              pos = y * size + x
              draw()
              const board = visual.querySelector('.robot-grid')
              api.travel?.(board.children[from], board.querySelector('.robot-player'), .34)
              await api.sleep(430)
              if (!b.isConnected) return
              if (pos === end) return api.correct(b)
            }
            api.wrong(b, 'Regarde le chemin. Change les flèches et réessaie.')
            pos = start
            draw()
            running = false
          }),
      )
    },
  }
}
const places = ['au-dessus', 'en dessous', 'à gauche', 'à droite']
function space(l) {
  const at = rand(0, l < 3 ? 1 : 3)
  const positions = [1, 7, 3, 5]
  const model = range(0, 8)
    .map((i) => `<span>${i === 4 ? '🏠' : i === positions[at] ? '🐱' : ''}</span>`)
    .join('')
  const q = quiz(
    at,
    'Où est le chat par rapport à la maison ?',
    `<div class="robot-grid" style="--n:3">${model}</div>`,
    at,
    l < 3 ? [0, 1] : [0, 1, 2, 3],
    Math.min(4, 2 + Math.floor(l / 3)),
    (i) => (l < 7 ? Object.keys(moves)[i] : `${Object.keys(moves)[i]}<small>${places[i]}</small>`),
  )
  q.speech += ' | ' + q.choices.map((c) => places[c.value]).join(' | ')
  q.success = places[at]
  return q
}
export default [
  game(
    'logique',
    'robot',
    'Le robot',
    '🤖',
    'sky',
    'Prévoir une suite de déplacements sur une grille.',
    ['Grille de trois', 'Premiers obstacles', 'Détours', 'Grille de quatre', 'Grille de cinq'],
    robot,
  ),
  game(
    'logique',
    'position',
    'Où est le chat ?',
    '🐱',
    'sun',
    'Situer un objet par rapport à un autre.',
    ['En haut, en bas', 'Gauche et droite', 'Trois directions', 'Quatre directions', 'Mots de position'],
    space,
  ),
]
