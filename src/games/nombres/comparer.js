import { OBJECTS } from '../../data/objects.js'
import { nb, pick, rand } from '../../lib/utils.js'

export default {
  id: 'comparer',
  world: 'nombres',
  title: 'Le plus, le moins',
  icon: '⚖️',
  tile: 'tile-teal',
  levels: 3,
  skill: 'Comparer deux collections (plus que, moins que), sans se laisser tromper par la taille des objets.',
  levelInfo: ['Grandes différences, « le plus »', '« Le plus » ou « le moins »', 'Écart de 1, objets de tailles trompeuses'],
  intro: 'Regarde bien les deux groupes !',

  makeQuestion(level) {
    const max = level === 1 ? 6 : level === 2 ? 8 : 10
    const minDiff = level === 1 ? 3 : level === 2 ? 2 : 1
    let a
    let b
    do {
      a = rand(1, max)
      b = rand(1, max)
    } while (Math.abs(a - b) < minDiff)
    const more = level === 1 || Math.random() < 0.5
    const obj = pick(OBJECTS)
    const hi = Math.max(a, b)
    const lo = Math.min(a, b)
    // Niveau 3 : le plus petit groupe a les plus gros objets, pour ne pas se fier à la place prise.
    const size = (k) => (level === 3 ? (k === lo ? 'objs-lg' : 'objs-sm') : '')
    const group = (k) =>
      `<span class="objs objs-group ${size(k)}">${`<span class="obj-static">${obj.e}</span>`.repeat(k)}</span>`
    return {
      key: `${a}-${b}`,
      kind: 'group',
      prompt: more ? `Où y a-t-il <b>le plus</b> de ${obj.p} ?` : `Où y a-t-il <b>le moins</b> de ${obj.p} ?`,
      speech: more ? `Où y a-t-il le plus de ${obj.p} ?` : `Où y a-t-il le moins de ${obj.p} ?`,
      choices: [
        { value: 'left', label: group(a), aria: 'groupe de gauche' },
        { value: 'right', label: group(b), aria: 'groupe de droite' },
      ],
      answer: (more ? a > b : a < b) ? 'left' : 'right',
      success: more
        ? `Ici, il y en a ${nb(hi, obj.f)}, et là, ${nb(lo, obj.f)}. ${hi}, c'est plus que ${lo} !`
        : `Ici, il y en a ${nb(lo, obj.f)}, et là, ${nb(hi, obj.f)}. ${lo}, c'est moins que ${hi} !`,
    }
  },
}
