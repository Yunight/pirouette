import { game, quiz, sequence } from './kit.js'
import { pick, sample, rand } from '../../lib/utils.js'

const animals = {
  '🐰': 'Le lapin',
  '🐵': 'Le singe',
  '🐶': 'Le chien',
  '🐱': 'Le chat',
  '🐭': 'La souris',
  '🐻': 'L’ours',
}
const food = { '🍎': 'une pomme', '🍌': 'une banane', '🍐': 'une poire', '🍓': 'une fraise', '🍒': 'des cerises' }
const actors = Object.keys(animals),
  fruits = Object.keys(food)

function sentence(l) {
  const [a, b] = sample(actors, 2),
    [x, y] = sample(fruits, 2)
  const verb = l < 5 ? 'a' : 'mange'
  const parts = [animals[a], verb, food[x]]
  const text = parts.join(' ')
  if (l >= 7) {
    const order = l >= 9 ? text.split(' ') : parts
    return sequence(text, 'Reconstruis la phrase. ' + text + '.', a + ' ' + x, order, l % 2 === 0 ? ['dort'] : [])
  }
  const q = quiz(
    text,
    'Trouve la bonne image. ' + text + '.',
    '',
    a + x,
    [b + x, a + y, b + y],
    1 + Math.ceil(l / 2),
    (v) => Array.from(v).join(' '),
  )
  q.hint = 'Cherche d’abord ' + animals[a].toLowerCase() + ', puis ' + food[x] + '.'
  return q
}
const scene = {
  ...animals,
  ...food,
  '🌻': 'un tournesol',
  '🌲': 'un sapin',
  '🚗': 'une voiture',
  '🚲': 'un vélo',
  '🏠': 'une maison',
  '☀️': 'le soleil',
}
function search(l) {
  const row = sample(Object.keys(scene), 4 + l)
  const relative = l > 5
  const i = rand(0, row.length - 1)
  const j = i % 3 === 0 ? i + 1 : i - 1
  const clue =
    relative && j < row.length
      ? 'ce qui est juste ' + (j > i ? 'à gauche' : 'à droite') + ' du dessin suivant | ' + scene[row[j]]
      : scene[row[i]].toLowerCase()
  const prompt = 'Montre-moi ' + clue + '.'
  return {
    key: row.join(''),
    type: 'custom',
    prompt,
    speech: prompt,
    mount({ visual }, api) {
      visual.innerHTML = `<div class="search-board">${row.map((x) => `<button aria-label="${scene[x]}">${x}</button>`).join('')}</div>`
      visual.querySelectorAll('button').forEach(
        (b, k) =>
          (b.onclick = () => {
            if (api.locked()) return
            if (k === i) api.correct(b)
            else api.wrong(b, 'Tu as trouvé ' + scene[row[k]].toLowerCase() + '. ' + prompt)
          }),
      )
    },
  }
}
export default [
  game(
    'lettres',
    'phrase',
    'Ma première phrase',
    '📖',
    'violet',
    'Comprendre et reconstruire une courte phrase.',
    ['Deux scènes', 'Trois scènes', 'Quatre scènes', 'Groupes de mots', 'Mots séparés'],
    sentence,
  ),
  game(
    'logique',
    'recherche',
    'Cherche et trouve',
    '🕵️',
    'teal',
    'Comprendre une consigne et repérer un élément.',
    ['Cinq ou six dessins', 'Sept ou huit dessins', 'Neuf ou dix dessins', 'À côté du modèle', 'Gauche ou droite'],
    search,
  ),
]
