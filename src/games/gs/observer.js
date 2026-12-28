// Observer et raisonner : les ombres, le petit sudoku, le tableau à deux entrées ; et comparer des grandeurs.
import { game, quiz } from './kit.js'
import { mountSequence, slots } from '../sequence.js'
import { pick, rand, range, sample, shuffle } from '../../lib/utils.js'

const FAMILIES = [
  ['🐶', '🐱', '🐰', '🐘', '🦒', '🐢', '🐌', '🦆'],
  ['🍎', '🍌', '🍐', '🍓', '🍇', '🍍', '🥕', '🍄'],
  ['🚗', '✈️', '🚲', '🚂', '⛵', '🚀', '🚁', '🚜'],
  ['🔑', '✂️', '🔨', '☂️', '🥄', '👓', '🎩', '🧤'],
  // Des animaux qui se ressemblent davantage, pour les derniers niveaux.
  ['🐎', '🐄', '🐑', '🐖', '🦓', '🦌', '🐪', '🐆'],
  ['🐟', '🐬', '🦈', '🐋', '🐙', '🦀', '🐢', '🦞'],
]

// ——— Les ombres ———
function shadows(l) {
  const mixed = l <= 2
  const pool = mixed ? FAMILIES.slice(0, 4).flat() : pick(l < 7 ? FAMILIES.slice(0, 4) : FAMILIES)
  const [good, ...others] = sample(pool, [2, 3, 3, 4, 5, 3, 4, 5, 6, 6][l - 1])
  // À partir du niveau 6, c'est l'inverse : un dessin en couleurs, et des ombres à choisir.
  const reverse = l >= 6 && l !== 9
  const shadow = (e) => `<span class="shade">${e}</span>`
  const prompt = reverse ? 'Où est l’ombre de ce dessin ?' : 'À qui est cette ombre ?'
  const q = quiz(good, prompt, `<div class="gs-picture gs-large">${reverse ? good : shadow(good)}</div>`, good, others, others.length + 1, (e) => (reverse ? shadow(e) : e))
  q.hint = 'Regarde bien le contour.'
  return q
}

// ——— Le petit sudoku ———
/** Une grille n × n où chaque dessin est une seule fois par ligne et par colonne (et par carré de 2 × 2 si n = 4). */
export function latin(n) {
  const base = n === 3 ? [[0, 1, 2], [1, 2, 0], [2, 0, 1]] : [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]]
  // On mélange les lignes et les colonnes sans casser les carrés.
  const order = () => (n === 3 ? shuffle([0, 1, 2]) : shuffle([[0, 1], [2, 3]]).flatMap(shuffle))
  const rows = order()
  const cols = order()
  return rows.flatMap((r) => cols.map((c) => base[r][c]))
}
const neighbours = (n, i) =>
  range(0, n * n - 1).filter((j) => {
    const [r, c, y, x] = [Math.floor(i / n), i % n, Math.floor(j / n), j % n]
    return j !== i && (r === y || c === x || (n === 4 && r >> 1 === y >> 1 && c >> 1 === x >> 1))
  })
/** L'ordre où remplir les cases vides, chacune trouvée à coup sûr ; null s'il faudrait deviner. */
export function solveOrder(n, grid, holes) {
  const left = new Set(holes)
  const order = []
  while (left.size) {
    const next = [...left].find((i) => new Set(neighbours(n, i).filter((j) => !left.has(j)).map((j) => grid[j])).size === n - 1)
    if (next === undefined) return null
    left.delete(next)
    order.push(next)
  }
  return order
}
const SUDOKU = [[3, 1], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [4, 4], [4, 5], [4, 7], [4, 9]]
function sudoku(l) {
  const [n, count] = SUDOKU[l - 1]
  const images = sample(pick(FAMILIES.slice(0, 4)), n)
  const grid = latin(n)
  let order = null
  while (!order) order = solveOrder(n, grid, sample(range(0, n * n - 1), count))
  const prompt = 'Quel dessin manque dans la case jaune ?'
  return {
    type: 'custom',
    key: images.join('') + grid.join('') + order.join('-'),
    prompt,
    speech: 'Chaque dessin est une seule fois par ligne et par colonne. | ' + prompt,
    again: prompt,
    hint: 'Regarde la ligne, puis la colonne.',
    mount({ visual, choices }, api) {
      let step = 0
      visual.innerHTML = `<div class="stage"><div class="sudoku" style="--n:${n}">${grid.map((v, i) => `<span data-cell="${i}">${order.includes(i) ? '' : images[v]}</span>`).join('')}</div></div>`
      const cell = () => visual.querySelector(`[data-cell="${order[step]}"]`)
      cell().classList.add('is-next')
      choices.innerHTML = `<div class="gs-row gs-tools">${images.map((e) => `<button type="button" class="btn tool">${e}</button>`).join('')}</div>`
      const buttons = [...choices.querySelectorAll('button')]
      let misses = 0
      buttons.forEach((b, v) => {
        b.onclick = () => {
          if (api.locked()) return
          if (grid[order[step]] !== v) {
            api.wrong(b, 'Ce dessin est déjà dans la ligne, la colonne ou le carré.')
            if (++misses > 1) buttons[grid[order[step]]].classList.add('is-hint')
            return
          }
          misses = 0
          buttons.forEach((x) => x.classList.remove('is-hint'))
          cell().innerHTML = images[v]
          cell().classList.remove('is-next')
          if (++step === order.length) return api.correct(b)
          cell().classList.add('is-next')
          api.sfx.pop()
        }
      })
    },
  }
}

// ——— Le tableau à deux entrées ———
const INKS = [['rouge', '#ef4b4b'], ['bleu', '#3f8cf4'], ['jaune', '#ffc928'], ['vert', '#3fb667']]
const SHAPES = [
  ['rond', '<circle cx="50" cy="50" r="40"/>'],
  ['carré', '<rect x="13" y="13" width="74" height="74" rx="8"/>'],
  ['triangle', '<path d="M50 10 92 86H8Z" stroke-linejoin="round" stroke-width="8" stroke="currentColor"/>'],
  ['cœur', '<path d="M50 88C-22 42 22-8 50 28 78-8 122 42 50 88Z"/>'],
]
const shape = (s, color) => `<svg class="mini-shape" viewBox="0 0 100 100" fill="currentColor" style="color:${color}" aria-hidden="true">${SHAPES[s][1]}</svg>`
const blot = (color) => `<svg class="mini-shape" viewBox="0 0 100 100" aria-hidden="true"><path d="M52 8c22-4 26 16 38 24s-4 24 0 38-22 12-32 20-24-6-34-10S4 60 10 46 30 12 52 8Z" fill="${color}"/></svg>`
function table(l) {
  const [cols, rows, count, helped] = [[2, 2, 2, 1], [2, 2, 3, 1], [3, 2, 3, 1], [3, 2, 4, 1], [3, 3, 4, 1], [3, 3, 4, 0], [3, 3, 5, 0], [4, 3, 4, 0], [4, 3, 5, 0], [4, 4, 6, 0]][l - 1]
  const S = sample(range(0, 3), cols)
  const C = sample(range(0, 3), rows)
  const at = [rand(0, rows - 1), rand(0, cols - 1)]
  const all = C.flatMap((c) => S.map((s) => `${s}${c}`))
  const good = `${S[at[1]]}${C[at[0]]}`
  // Les pièges : la bonne forme dans une autre couleur, la bonne couleur sur une autre forme.
  const near = all.filter((v) => v !== good && (v[0] === good[0] || v[1] === good[1]))
  const others = sample(near, count - 1)
  const draw = (v) => shape(Number(v[0]), INKS[v[1]][1])
  const name = (v) => `${SHAPES[v[0]][0]} ${INKS[v[1]][0]}`
  const cells = C.map((c, r) => `<b>${blot(INKS[c][1])}</b>${S.map((s, k) => (r === at[0] && k === at[1] ? '<span class="is-next">?</span>' : `<span>${helped ? shape(s, INKS[c][1]) : ''}</span>`)).join('')}`)
  const prompt = 'Que va-t-on mettre dans la case jaune ?'
  return {
    key: good + S.join('') + C.join(''),
    concept: good,
    kind: 'gs',
    prompt,
    speech: 'Regarde la forme en haut, et la couleur à gauche. | ' + prompt,
    again: 'La forme en haut, la couleur à gauche.',
    visual: `<div class="stage"><div class="cross-table" style="--n:${cols + 1};--rows:${rows + 1}"><i></i>${S.map((s) => `<b>${shape(s, '#5b4a6b')}</b>`).join('')}${cells.join('')}</div></div>`,
    choices: shuffle([good, ...others]).map((v) => ({ value: v, label: draw(v), aria: name(v) })),
    answer: good,
    success: `${name(good)} !`,
  }
}

// ——— Petit, moyen, grand ———
const THINGS = [['🐻', 'ours'], ['🎁', 'cadeaux'], ['🎈', 'ballons'], ['🌲', 'sapins'], ['🏠', 'maisons'], ['⭐', 'étoiles'], ['🐟', 'poissons']]
const sized = (e, k, of) => `<span class="sized" style="--k:${(0.36 + (0.64 * (k + 1)) / of).toFixed(2)}">${e}</span>`
const PENS = ['#ef4b4b', '#3f8cf4', '#3fb667', '#a07bf0', '#ff9a3d']
const pencil = (len, color) =>
  `<svg class="pencil" style="--len:${len}" viewBox="0 0 ${len * 20} 20" preserveAspectRatio="none" aria-hidden="true"><rect y="2" width="${len * 20 - 14}" height="16" rx="3" fill="${color}"/><rect y="2" width="8" height="16" rx="3" fill="#ffb3c7"/><path d="M${len * 20 - 14} 2 ${len * 20} 10 ${len * 20 - 14} 18Z" fill="#f4d3a1"/><path d="M${len * 20 - 5} 7.2 ${len * 20} 10 ${len * 20 - 5} 12.8Z" fill="#4a3b52"/></svg>`
const glass = (full) =>
  `<svg class="glass" viewBox="0 0 80 100" aria-hidden="true"><path d="M8 6H72L64 94H16Z" fill="#fff" opacity=".85"/><path d="M${8 + (1 - full) * 8} ${6 + (1 - full) * 88}H${72 - (1 - full) * 8}L64 94H16Z" fill="#ff9d3b"/><path d="M8 6 16 94H64L72 6" fill="none" stroke="#8fb6d8" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>`

function measures(l) {
  // Ranger : du plus petit au plus grand, puis à l'envers.
  if ([4, 7, 10].includes(l)) {
    const n = { 4: 3, 7: 4, 10: 5 }[l]
    const down = l === 10
    const [e, name] = pick(THINGS)
    const order = down ? range(0, n - 1).reverse() : range(0, n - 1)
    const prompt = down ? 'Range du plus grand au plus petit.' : 'Range du plus petit au plus grand.'
    const cards = shuffle(order).map((k) => ({ id: k, html: sized(e, k, n) }))
    return {
      key: name,
      type: 'custom',
      prompt,
      speech: prompt,
      visual: `<div class="gs-board" style="--n:${n}"><div class="gs-row gs-slots">${slots(n, { cls: 'gs-slot', label: () => '?' })}</div></div>`,
      success: 'Tout est bien rangé !',
      mount(zones, api) {
        mountSequence({ zones, api, cards, order, cls: 'gs-cards size-cards', placed: (c) => c.html, wrong: () => (down ? 'Cherche le plus grand de ceux qui restent.' : 'Cherche le plus petit de ceux qui restent.') })
      },
    }
  }
  const most = l === 1 || (l !== 2 && Math.random() < 0.5)
  const ask = (kind, key, values, label, prompt) => {
    const answer = most ? Math.max(...values) : Math.min(...values)
    return { key: key + values.join('-') + most, kind, prompt, speech: prompt, again: prompt, visual: '', choices: values.map((v) => ({ value: v, label: label(v) })), answer, success: 'Tu as bien comparé !' }
  }
  if (l <= 3) {
    const n = l === 3 ? 4 : l + 1
    const [e, name] = pick(THINGS)
    return ask('gs', name, shuffle(range(0, n - 1)), (k) => sized(e, k, n), most ? 'Touche le plus grand.' : 'Touche le plus petit.')
  }
  if (l === 5 || l === 8) {
    const n = l === 5 ? 3 : 4
    const colors = shuffle(PENS)
    // Au niveau 8, les crayons se ressemblent beaucoup et ne partent pas du même bord.
    const lengths = l === 5 ? sample([4, 6, 8, 10], n) : sample(range(6, 10), n)
    const q = ask('pencil', 'crayon', lengths, (v) => `<span class="pencil-row" style="--off:${l === 8 ? rand(0, 10 - v) : 0}">${pencil(v, colors[lengths.indexOf(v)])}</span>`, most ? 'Quel crayon est le plus long ?' : 'Quel crayon est le plus court ?')
    return q
  }
  if (l === 6) return ask('gs', 'verre', sample([0.1, 0.3, 0.5, 0.7, 0.9], 3), (v) => glass(v), most ? 'Quel verre est le plus rempli ?' : 'Quel verre est le moins rempli ?')
  // Mesurer avec une unité : combien de cubes pour faire la longueur du crayon ?
  const length = rand(3, 10)
  const prompt = 'Le crayon est long comme combien de cubes ?'
  const options = shuffle([length, ...sample([length - 2, length - 1, length + 1, length + 2].filter((v) => v > 1 && v < 11), 3)])
  return {
    key: length,
    kind: 'number',
    prompt,
    speech: prompt,
    again: 'Compte les cubes sous le crayon.',
    visual: `<div class="stage"><div class="ruler" style="--len:${length}">${pencil(length, pick(PENS))}<div>${'<i></i>'.repeat(length)}</div></div></div>`,
    choices: options.map((v) => ({ value: v, label: String(v) })),
    answer: length,
    success: `${length} cubes !`,
  }
}

export default [
  game('logique', 'ombres', 'Les ombres', '👥', 'violet', 'Reconnaître un objet à son contour, sans ses couleurs.',
    ['Deux dessins très différents', 'Trois dessins très différents', 'Trois dessins de la même famille', 'Quatre dessins de la même famille', 'Cinq dessins de la même famille', 'Choisir l’ombre parmi trois', 'Choisir l’ombre parmi quatre', 'Choisir l’ombre parmi cinq', 'Six animaux qui se ressemblent', 'Choisir l’ombre parmi six'], shadows),
  game('logique', 'sudoku', 'Le petit sudoku', '🧩', 'sky', 'Raisonner sur des lignes et des colonnes : chaque dessin une seule fois.',
    ['Trois dessins, une case vide', 'Trois dessins, deux cases', 'Trois dessins, trois cases', 'Trois dessins, quatre cases', 'Quatre dessins, deux cases', 'Quatre dessins, trois cases', 'Quatre dessins, quatre cases', 'Quatre dessins, cinq cases', 'Quatre dessins, sept cases', 'Quatre dessins, neuf cases'], sudoku),
  game('logique', 'tableau', 'Le tableau magique', '🔲', 'sun', 'Croiser deux informations dans un tableau à double entrée : la forme et la couleur.',
    ['Quatre cases, deux réponses', 'Quatre cases, trois réponses', 'Six cases, trois réponses', 'Six cases, quatre réponses', 'Neuf cases, quatre réponses', 'Neuf cases vides, quatre réponses', 'Neuf cases vides, cinq réponses', 'Douze cases vides, quatre réponses', 'Douze cases vides, cinq réponses', 'Seize cases vides, six réponses'], table),
  game('nombres', 'mesures', 'Petit, moyen, grand', '📏', 'pink', 'Comparer et ranger des tailles, des longueurs et des contenances, puis mesurer avec une unité.',
    ['Le plus grand des deux', 'Le plus petit des trois', 'Le plus grand ou le plus petit des quatre', 'Ranger trois tailles', 'Le crayon le plus long ou le plus court', 'Le verre le plus rempli ou le moins rempli', 'Ranger quatre tailles', 'Des crayons presque pareils, décalés', 'Mesurer un crayon avec des cubes', 'Ranger cinq tailles, du plus grand au plus petit'], measures),
]
