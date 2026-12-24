import { game, quiz } from './kit.js'
import { icon } from '../../components/icon.js'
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
  const direct = l === 1
  const prompt = direct ? 'Touche une flèche pour aller vers l’étoile.' : 'Choisis les flèches pour aller vers l’étoile.'
  return {
    type: 'custom',
    key: [size, start, end, ...walls].join('-'),
    prompt,
    speech: direct ? prompt : prompt + ' Puis touche le bouton triangle.',
    mount({ visual, choices }, api) {
      let pos = start,
        running = false
      const steps = []
      const draw = () =>
        (visual.innerHTML = `<div class="robot-grid" style="--n:${size}">${range(0, size * size - 1)
          .map((i) => `<span>${i === pos ? '<b class="robot-player">🤖</b>' : i === end ? '⭐' : walls.includes(i) ? '🌳' : ''}</span>`)
          .join('')}</div>`)
      draw()
      const arrows = Object.keys(moves)
      const directions = ['Monter', 'Descendre', 'Aller à gauche', 'Aller à droite']
      choices.innerHTML = `<div class="robot-plan" data-plan></div><div class="gs-row robot-steps">${arrows
        .map((arrow, i) => `<button class="btn btn-lg btn-circle" aria-label="${directions[i]}">${arrow}</button>`)
        .join('')}
        ${direct ? '' : `<button class="btn btn-lg btn-circle" aria-label="Annuler la dernière flèche" data-undo>${icon('undo')}</button><button class="btn btn-lg btn-circle btn-primary" aria-label="Faire avancer le robot" data-go>${icon('play')}</button>`}</div>`
      const plan = choices.querySelector('[data-plan]')
      const go = choices.querySelector('[data-go]')
      const undo = choices.querySelector('[data-undo]')
      const update = () => {
        if (direct) return
        plan.innerHTML = route.map((_, i) => `<span>${steps[i] ?? ''}</span>`).join('')
        go.disabled = undo.disabled = steps.length === 0
        api.instruction(steps.length === route.length ? 'Touche ▶ pour faire avancer le robot.' : prompt)
      }
      const run = async (button) => {
        running = true
        for (const step of steps) {
          const [dx, dy] = moves[step]
          const x = (pos % size) + dx
          const y = Math.floor(pos / size) + dy
          if (x < 0 || y < 0 || x >= size || y >= size || walls.includes(y * size + x)) break
          const from = pos
          pos = y * size + x
          draw()
          const grid = visual.querySelector('.robot-grid')
          api.travel?.(grid.children[from], grid.querySelector('.robot-player'), .34)
          await api.sleep(430)
          if (!button.isConnected) return
          if (pos === end) return api.correct(button)
        }
        api.wrong(button, direct ? 'Essaie une flèche qui va vers l’étoile.' : 'Enlève une flèche avec ↩ ou change le chemin.')
        pos = start
        draw()
        running = false
      }
      update()
      choices.querySelectorAll('.robot-steps button').forEach((button, i) => {
        button.onclick = () => {
          if (api.locked() || running) return
          if (direct) {
            steps[0] = arrows[i]
            return run(button)
          }
          if (button === go) return run(button)
          if (button === undo) steps.pop()
          else if (steps.length < route.length) steps.push(arrows[i])
          update()
        }
      })
    },
  }
}
// Ce qui est au milieu : le chat ne se cache pas toujours près de la même chose.
const MARKS = [['🏠', 'à la maison'], ['🌳', 'à l’arbre'], ['🚗', 'à la voiture'], ['🎁', 'au cadeau'], ['🪑', 'à la chaise']]
const places = ['au-dessus', 'en dessous', 'à gauche', 'à droite']
function space(l) {
  const at = rand(0, l < 3 ? 1 : 3)
  const [mark, name] = pick(MARKS)
  const positions = [1, 7, 3, 5]
  const model = range(0, 8)
    .map((i) => `<span>${i === 4 ? mark : i === positions[at] ? '🐱' : ''}</span>`)
    .join('')
  const q = quiz(
    at + name,
    `Où est le chat par rapport ${name} ?`,
    `<div class="robot-grid" style="--n:3">${model}</div>`,
    at,
    l < 3 ? [0, 1] : [0, 1, 2, 3],
    Math.min(4, 2 + Math.floor(l / 3)),
    (i) => (l < 7 ? Object.keys(moves)[i] : `${Object.keys(moves)[i]}<small>${places[i]}</small>`),
  )
  q.speech = 'Où est le chat, par rapport | ' + name + ' ? | ' + q.choices.map((c) => places[c.value]).join(' | ')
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
    ['Une flèche pour avancer', 'Deux flèches puis le bouton triangle', 'Premiers obstacles', 'Chercher un détour', 'Grille de quatre', 'Plusieurs déplacements', 'Détours sur quatre cases', 'Grille de cinq', 'Chemin plus long', 'Plus d’obstacles'],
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
