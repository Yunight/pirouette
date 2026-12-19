import { OBJECTS } from '../../data/objects.js'
import { nb, pick, rand, shuffle } from '../../lib/utils.js'

export default {
  id: 'comparer',
  world: 'nombres',
  title: 'Le plus, le moins',
  icon: '⚖️',
  tile: 'tile-teal',
  levels: 10,
  skill: 'Comparer deux collections (plus que, moins que), sans se laisser tromper par la taille des objets.',
  levelInfo: [
    'Grandes différences, « le plus »',
    '« Le plus » ou « le moins »',
    'Écart de 1, objets de tailles trompeuses',
    'Jusqu’à 12, écart de 1 ou 2, tailles trompeuses',
    'Jusqu’à 15, écart de 1, objets en vrac',
    'Jusqu’à 20, écart de 1, en vrac et trompeurs',
    'Trois groupes : où y en a-t-il le plus ?',
    'Deux nombres écrits jusqu’à 20 : le plus grand ?',
    'Deux nombres écrits jusqu’à 50',
    'Trois nombres jusqu’à 99 (attention à 35 et 53 !)',
  ],
  intro: 'Regarde bien les deux groupes !',

  makeQuestion(level) {
    if (level === 7) return threeGroups()
    if (level >= 8) return writtenNumbers(level)
    const max = [6, 8, 10, 12, 15, 20][level - 1]
    const minDiff = [3, 2, 1, 1, 1, 1][level - 1]
    const maxDiff = [max, max, max, 2, 1, 1][level - 1]
    let a
    let b
    do {
      a = rand(level >= 4 ? 5 : 1, max)
      b = rand(level >= 4 ? 5 : 1, max)
    } while (Math.abs(a - b) < minDiff || Math.abs(a - b) > maxDiff)
    const more = level === 1 || Math.random() < 0.5
    const obj = pick(OBJECTS)
    const hi = Math.max(a, b)
    const lo = Math.min(a, b)
    // Niveau 3 : le plus petit groupe a les plus gros objets, pour ne pas se fier à la place prise.
    const size = (k) => (level >= 3 ? (k === lo ? 'objs-lg' : 'objs-sm') : '')
    // Niveau 5 : les objets sont posés en vrac (tournés, décalés), plus durs à comparer d'un coup d'œil.
    const messy = () => (level >= 5 ? ` style="rotate:${rand(-30, 30)}deg;translate:0 ${rand(-6, 6)}px"` : '')
    const group = (k) =>
      `<span class="objs objs-group ${size(k)}">${Array.from({ length: k }, () => `<span class="obj-static"${messy()}>${obj.e}</span>`).join('')}</span>`
    return {
      key: `${a}-${b}`,
      kind: 'group',
      prompt: more ? `Où y a-t-il <b>le plus</b> de ${obj.p} ?` : `Où y a-t-il <b>le moins</b> de ${obj.p} ?`,
      speech: more ? `Où y a-t-il | le plus de ${obj.p} ?` : `Où y a-t-il | le moins de ${obj.p} ?`,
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

// Niveau 7 : trois groupes d'objets, tous différents.
function threeGroups() {
  const counts = shuffle([...new Set(Array.from({ length: 12 }, () => rand(2, 12)))]).slice(0, 3)
  while (counts.length < 3) counts.push(counts.length + 13) // n'arrive presque jamais
  const more = Math.random() < 0.5
  const obj = pick(OBJECTS)
  const target = more ? Math.max(...counts) : Math.min(...counts)
  const group = (k) =>
    `<span class="objs objs-group objs-sm">${Array.from({ length: k }, () => `<span class="obj-static" style="rotate:${rand(-30, 30)}deg">${obj.e}</span>`).join('')}</span>`
  return {
    key: counts.join('-'),
    kind: 'group',
    prompt: more ? `Où y a-t-il <b>le plus</b> de ${obj.p} ?` : `Où y a-t-il <b>le moins</b> de ${obj.p} ?`,
    speech: more ? `Trois groupes ! Où y a-t-il | le plus de ${obj.p} ?` : `Trois groupes ! Où y a-t-il | le moins de ${obj.p} ?`,
    choices: counts.map((k, i) => ({ value: k, label: group(k), aria: `groupe ${i + 1}` })),
    answer: target,
    success: `Il y en a ${nb(target, obj.f)} : c'est ${more ? 'le plus' : 'le moins'} !`,
  }
}

// Niveaux 8 à 10 : des nombres écrits, sans objets à compter.
function writtenNumbers(level) {
  const max = level === 8 ? 20 : level === 9 ? 50 : 99
  const count = level === 10 ? 3 : 2
  const set = new Set()
  if (level === 10) {
    // Le piège des chiffres inversés : 35 et 53.
    let a
    do a = rand(12, 98)
    while (a % 10 === 0 || a % 11 === 0)
    set.add(a).add(Number(String(a).split('').reverse().join('')))
  }
  while (set.size < count) set.add(rand(level === 8 ? 1 : 10, max))
  const values = shuffle([...set])
  const more = Math.random() < 0.5
  const target = more ? Math.max(...values) : Math.min(...values)
  return {
    key: values.join('-'),
    kind: 'number',
    prompt: more ? 'Quel est <b>le plus grand</b> nombre ?' : 'Quel est <b>le plus petit</b> nombre ?',
    speech: more ? 'Quel est | le plus grand nombre ?' : 'Quel est | le plus petit nombre ?',
    choices: values.map((v) => ({ value: v, label: String(v) })),
    answer: target,
    success: `${target}, c'est ${more ? 'le plus grand' : 'le plus petit'} !`,
  }
}
