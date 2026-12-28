import { game, opened, quiz, sequence, doneButton } from './kit.js'
import { models } from '../../data/handwriting.js'
import { ALPHABET, LETTER_NAMES } from '../../data/letters.js'
import { OBJECTS } from '../../data/objects.js'
import { pick, rand, sample, shuffle } from '../../lib/utils.js'
import { icon } from '../../components/icon.js'

const count = (l) => Math.min(5, 2 + Math.floor(l / 3))
/** Le carré serré autour d'une lettre cursive : sans lui, un « a » n'occupe que le quart de sa carte. */
export function frame(lines) {
  // Les modèles n'emploient que M, L, C, Q (des paires de nombres) et V, H, v pour de petits traits droits.
  const pairs = lines.flatMap((d) => [...d.matchAll(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]))
  const [xs, ys] = [0, 1].map((k) => pairs.map((p) => p[k]))
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const side = Math.max(right - left, bottom - top, 100) + 16
  return [(left + right - side) / 2, (top + bottom - side) / 2, side]
}
function glyph(c, form) {
  if (form === 0) return c
  if (form === 1) return c.toLowerCase()
  const lines = models.lower[c.toLowerCase()]
  const [x, y, side] = frame(lines)
  return `<svg class="script-glyph" viewBox="${x} ${y} ${side} ${side}" stroke="currentColor" stroke-width="${side * 0.075}" fill="none" stroke-linecap="round" stroke-linejoin="round">${lines.map((d) => `<path d="${d}"/>`).join('')}</svg>`
}
function scripts(l) {
  const target = pick(ALPHABET)
  const from = l < 4 ? 0 : l < 7 ? 1 : 2
  const to = l <= 2 ? 1 : l <= 6 ? 2 : l % 2
  const q = quiz(target, 'Retrouve la même lettre.', `<span class="big-letter">${glyph(target, from)}</span>`, target, ALPHABET, count(l), (c) =>
    glyph(c, to),
  )
  q.speech += ' Cherche la lettre ' + LETTER_NAMES[target]
  q.concept = target
  return q
}
const objects = OBJECTS.map((x) => x.e)
/** « le ballon », « la pomme », « l’étoile ». */
const noun = (x) => {
  const { s, f } = OBJECTS.find((o) => o.e === x)
  return /^[aeiouéèêœ]/.test(s) ? `l’${s}` : `${f ? 'la' : 'le'} ${s}`
}
function jacques(l) {
  const cards = sample(objects, Math.min(5, 2 + Math.floor(l / 2)))
  const order = cards.slice(0, 1 + Math.floor(l / 3))
  const skip = l >= 5 ? cards.at(-1) : null
  const prompt = 'Jacques a dit : touche ' + order.map(noun).join(', puis ') + '.'
  const q = sequence(order.join(''), prompt, l < 4 ? order.join(' ') : '👂', order, cards.slice(order.length), 0, noun)
  if (skip)
    q.speech = 'Si je ne dis pas Jacques a dit, ne touche pas ! | Touche ' + noun(skip) + '. | ' + prompt
  return q
}
const dictionary = [
  ['🦉', 'chouette', 'un oiseau qui vit la nuit'],
  ['🐘', 'éléphant', 'un animal avec une trompe'],
  ['🦒', 'girafe', 'un animal au très long cou'],
  ['🐌', 'escargot', 'un petit animal qui porte sa coquille'],
  ['🚲', 'vélo', 'un véhicule à deux roues avec des pédales'],
  ['🚂', 'train', 'un véhicule qui roule sur des rails'],
  ['✈️', 'avion', 'un appareil avec deux grandes ailes qui transporte des voyageurs dans le ciel'],
  ['⛵', 'voilier', 'un bateau poussé par le vent'],
  ['🥄', 'cuillère', 'un ustensile pour manger la soupe'],
  ['🔑', 'clé', 'un objet pour ouvrir une serrure'],
  ['✂️', 'ciseaux', 'un outil pour découper du papier'],
  ['🧤', 'gants', 'ce qui garde les mains au chaud'],
  ['🧦', 'chaussettes', 'ce que tu enfiles avant tes chaussures'],
  ['☂️', 'parapluie', 'un objet qui protège de la pluie'],
  ['🔨', 'marteau', 'un outil pour enfoncer des clous'],
  ['🦔', 'hérisson', 'un petit animal couvert de piquants'],
  ['🌋', 'volcan', 'une montagne qui peut cracher du feu'],
  ['🧹', 'balai', 'un objet pour nettoyer le sol'],
  ['🐝', 'abeille', 'un insecte qui fabrique le miel'],
  ['🚁', 'hélicoptère', 'un appareil qui vole avec une grande hélice'],
  ['🪜', 'échelle', 'un objet pour grimper plus haut'],
  ['🦘', 'kangourou', 'un animal qui saute et porte son petit dans une poche'],
  ['🕯️', 'bougie', 'un objet en cire que l’on allume'],
  ['🔭', 'télescope', 'un instrument pour observer les étoiles'],
  ['🏝️', 'île', 'une terre entourée d’eau'],
  ['🧭', 'boussole', 'un objet qui montre le nord'],
  ['🌉', 'pont', 'une construction pour traverser une rivière'],
  ['🦇', 'chauve-souris', 'un animal qui vole et dort la tête en bas'],
  ['👨‍⚕️', 'médecin', 'une personne qui soigne les malades'],
  ['🗺️', 'carte', 'un dessin qui montre les pays'],
  ['⏳', 'sablier', 'un objet qui mesure le temps avec du sable'],
  ['🥁', 'tambour', 'un instrument sur lequel on tape'],
]
function vocab(l) {
  const pool = opened(dictionary, l)
  const [img, word, clue] = pick(pool)
  const q = quiz(
    word,
    'Trouve ' + (l < 5 ? 'le dessin du mot « ' + word + ' »' : clue) + '.',
    '',
    img,
    pool.map((x) => x[0]),
    count(l),
  )
  q.success = word + '. C’est ' + clue + '.'
  q.concept = word
  q.hint = clue
  return q
}
// De vrais bruits (src/data/bruits/), des plus familiers aux plus difficiles.
export const NOISES = [
  ['chien', '🐶', 'le chien'], ['chat', '🐱', 'le chat'], ['vache', '🐮', 'la vache'], ['bebe', '👶', 'le bébé'], ['coq', '🐓', 'le coq'],
  ['mouton', '🐑', 'le mouton'], ['train', '🚂', 'le train'], ['cochon', '🐷', 'le cochon'], ['cloche', '🔔', 'la cloche'], ['porte', '🚪', 'la porte'],
  ['pluie', '🌧️', 'la pluie'], ['reveil', '⏰', 'le réveil'], ['helicoptere', '🚁', 'l’hélicoptère'], ['pompiers', '🚒', 'les pompiers'],
]
function loto(l) {
  const pool = NOISES.slice(0, Math.min(NOISES.length, 4 + l))
  const [id, emoji, name] = pick(pool)
  const q = quiz(
    emoji,
    'Écoute, puis choisis le dessin.',
    `<button type="button" class="listen-btn" data-sound aria-label="Écouter">${icon('sound')}</button>`,
    emoji,
    pool.map((x) => x[1]),
    count(l),
  )
  q.speech = 'Touche le haut-parleur au milieu. Retrouve ce bruit.'
  q.onMount = ({ visual }, api) => {
    const button = visual.querySelector('[data-sound]')
    // Sans le son, le nom du bruit s'écrit à la place du haut-parleur.
    const write = () => {
      button.textContent = name
      button.classList.add('listen-word')
    }
    button.onclick = async () => {
      if (api.locked()) return
      const { playNoise } = await import('../../lib/noises.js')
      if (api.sound && (await playNoise(id))) return
      if (!button.isConnected) return
      write()
      api.say(name)
    }
    if (!api.sound) write()
  }
  q.success = name
  q.hint = name
  if (l < 3) q.prompt += ' ' + name
  return q
}

function differences(l) {
  const n = 3 + Math.floor(l / 2)
  const [extra, ...row] = sample(objects, n + 1)
  const i = rand(0, n - 1)
  const prompt = 'Touche le dessin différent dans la deuxième grille.'
  return {
    type: 'custom',
    key: row.join(''),
    prompt,
    speech: prompt,
    mount({ visual }, api) {
      visual.innerHTML = `<div class="compare-pairs" style="--n:${n > 5 ? Math.ceil(n / 2) : n}">
        <div>${row.map((x) => `<span>${x}</span>`).join('')}</div>
        <div>${row.map((x, k) => `<button>${k === i ? extra : x}</button>`).join('')}</div></div>`
      visual.querySelectorAll('button').forEach(
        (b, k) =>
          (b.onclick = () => {
            if (api.locked()) return
            if (k === i) api.correct(b)
            else api.wrong(b, 'Compare les deux dessins à la même place.')
          }),
      )
    },
  }
}
const parts = [
  '0,0 100,0 50,50',
  '0,0 50,50 0,100',
  '100,0 100,50 75,25',
  '75,25 100,50 75,75 50,50',
  '25,75 50,50 75,75',
  '0,100 25,75 75,75 50,100',
  '50,100 100,50 100,100',
]
const paints = ['#ff936d', '#66bafc', '#9c75ee', '#f7c744', '#4db893', '#ee7baf', '#6b80de']
function tangram(l) {
  const missing = shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, Math.min(7, l))
  const prompt = 'Touche une pièce, puis sa place dans le carré.'
  return {
    key: missing.join(),
    type: 'custom',
    prompt,
    speech: prompt,
    mount({ visual, choices }, api) {
      visual.innerHTML = `<svg class="tangram" viewBox="0 0 100 100">${parts.map((p, i) => `<polygon points="${p}" stroke="#fff" fill="${missing.includes(i) ? '#d8ccf5' : paints[i]}"/>`).join('')}</svg>`
      choices.innerHTML = `<div class="gs-row tangram-tray">${missing.map((i) => `<button class="btn" aria-label="Pièce ${i + 1}"><svg viewBox="0 0 100 100"><polygon points="${parts[i]}" fill="${paints[i]}"/></svg></button>`).join('')}</div>`
      const buttons = [...choices.querySelectorAll('button')]
      let active = 0,
        left = buttons.length
      function select(i) {
        active = i
        buttons.forEach((b, k) => b.classList.toggle('is-picked', i === k))
      }
      buttons.forEach((b, k) => {
        const poly = b.querySelector('polygon'),
          box = poly.getBBox()
        const side = Math.max(box.width, box.height) + 6
        poly.parentElement.setAttribute(
          'viewBox',
          `${box.x + (box.width - side) / 2} ${box.y + (box.height - side) / 2} ${side} ${side}`,
        )
        b.onclick = () => select(k)
      })
      select(0)
      visual.querySelectorAll('polygon').forEach(
        (poly, i) =>
          (poly.onclick = () => {
            if (api.locked() || !missing.includes(i)) return
            if (i !== missing[active]) return api.wrong(null, 'Cherche la même forme dans le même sens.')
            poly.setAttribute('fill', paints[i])
            buttons[active].disabled = true
            if (--left === 0) return api.correct(visual)
            api.sfx.pop()
            select(buttons.findIndex((b) => !b.disabled))
          }),
      )
    },
  }
}
// Une couleur par tour : [face, dessus, côté]. Le bouton qui la construit a la même.
const CUBES = [
  ['#8061e9', '#c6b5ff', '#503eae'],
  ['#f58a1f', '#ffc987', '#b85c08'],
  ['#1fa7a0', '#8fe3dc', '#0f716c'],
]
const COLORS = ['violette', 'orange', 'turquoise']
function cubes(l) {
  const n = l < 4 ? 2 : 3
  const heights = Array.from({ length: n }, () => rand(1, 2 + Math.floor(l / 3)))
  const tower = (values) =>
    `<svg viewBox="0 0 160 160" class="cube-art">${values.map((h, i) => Array.from({ length: h }, (_, j) => `<g transform="translate(${10 + 46 * i},${124 - j * 26})"><path d="M0 0H32V26H0Z" fill="${CUBES[i][0]}"/><path d="M0 0L12 -8H44L32 0Z" fill="${CUBES[i][1]}"/><path d="M32 0L44 -8V18L32 26Z" fill="${CUBES[i][2]}"/></g>`).join('')).join('')}</svg>`
  const prompt = 'Construis les mêmes tours. Touche le bouton de la tour pour ajouter un cube.'
  return {
    key: heights.join(),
    type: 'custom',
    prompt,
    speech: prompt + ' Après la plus haute tour, on repart de zéro.',
    mount({ visual, choices }, api) {
      const built = heights.map(() => 0)
      visual.innerHTML = `<div class="cube-board"><div>${tower(heights)}</div><div data-built></div></div>`
      const draw = () => (visual.querySelector('[data-built]').innerHTML = tower(built))
      draw()
      choices.innerHTML = `<div class="gs-row gs-tools">${built.map((_, i) => `<button class="btn tool cube-add" style="--c:${CUBES[i][0]}" aria-label="Un cube de plus sur la tour ${COLORS[i]}"><svg viewBox="-3 -11 50 40" aria-hidden="true"><path d="M0 0H32V26H0Z" fill="${CUBES[i][0]}"/><path d="M0 0L12 -8H44L32 0Z" fill="${CUBES[i][1]}"/><path d="M32 0L44 -8V18L32 26Z" fill="${CUBES[i][2]}"/><path d="M16 6V20M9 13H23" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></svg></button>`).join('')}${doneButton('Valider')}</div>`
      choices.querySelectorAll('button').forEach(
        (b, i) =>
          (b.onclick = () => {
            if (api.locked()) return
            if (i < n) {
              built[i] = (built[i] + 1) % 6
              draw()
              api.sfx.pop()
            } else if (built.every((v, k) => v === heights[k])) api.correct(b)
            else api.wrong(b, 'Compare la hauteur de chaque tour.')
          }),
      )
    },
  }
}
export default [
  ['lettres', 'trois-ecritures', 'Trois écritures', '✍️', scripts, 'Reconnaître capitales, script et cursive.'],
  ['lettres', 'jacques', 'Jacques a dit', '👂', jacques, 'Mémoriser une consigne en plusieurs étapes.'],
  ['lettres', 'dictionnaire', 'Mes mots', '📚', vocab, 'Associer un mot ou une définition à son image.'],
  ['logique', 'loto-sonore', 'Loto sonore', '🔊', loto, 'Reconnaître un bruit de la vie de tous les jours.'],
  ['logique', 'differences', 'La différence', '🔍', differences, 'Comparer deux grilles de dessins.'],
  ['logique', 'tangram', 'Tangram', '🧩', tangram, 'Reconstituer un carré avec sept pièces.'],
  ['logique', 'cubes', 'Les tours', '🧱', cubes, 'Reproduire des empilements de cubes.'],
].map(([world, id, title, icon, make, skill], i) =>
  game(
    world,
    id,
    title,
    icon,
    ['pink', 'mint', 'sky', 'violet', 'sun', 'coral', 'teal'][i],
    skill,
    ['Découverte', 'Observer', 'Comparer', 'Mémoriser', 'Défi'],
    make,
  ),
)
