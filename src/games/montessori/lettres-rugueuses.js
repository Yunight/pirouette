import { ABC_WORDS, LETTER_NAMES } from '../../data/letters.js'
import { SYLLABLES } from '../../data/syllables.js'
import { pickAvoiding } from '../../lib/utils.js'

// Les lettres rugueuses de Montessori : on suit la lettre avec le doigt, on entend son nom.
// Sur la tablette, la lettre est « en papier de verre » et le doigt laisse une trace dorée.
const SETS = [
  'AEIOU'.split(''),
  'LMNRSTPB'.split(''),
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  'aeioulmnrst'.split(''),
  '0123456789'.split(''),
  'bcdfghjkpqvwxyz'.split(''),
  'bdpqmnuh'.split(''),
  Array.from({ length: 11 }, (_, i) => String(10 + i)),
  SYLLABLES.filter((x) => !x.includes('é')),
  ['sac', 'bol', 'mur', 'fil', 'sel', 'bus', 'lit', 'riz', 'nez', 'roi'],
]
const DIGITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf']
const TEENS = ['dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt']
/** Les petits mots du niveau 10, avec leur image. */
const WORD_PICS = { sac: '👜', bol: '🥣', mur: '🧱', fil: '🧵', sel: '🧂', bus: '🚌', lit: '🛏️', riz: '🍚', nez: '👃', roi: '🤴' }

/**
 * Part de la lettre qu'il faut avoir remplie de doré. On ne valide pas dès qu'un trait est fini :
 * l'enfant doit avoir comblé (presque) tout le gris, même pour un E qui se trace en quatre fois.
 */
export const FILLED = 0.9
/** Points gris « en plein trait » tolérés (au-delà, il reste un bout de lettre à suivre). */
export const MAX_HOLES = 4
/** Gribouillage loin de la lettre toléré, en part de la taille de la lettre. */
export const MAX_SCRIBBLE = 0.5
/** Temps sans toucher l'écran après lequel on regarde si la lettre est finie. */
export const WAIT_MS = 1200

/** Ce que dit Pirouette pour un signe : le nom de la lettre ou du chiffre. */
export function glyphName(g) {
  if (/^\d\d$/.test(g)) return TEENS[Number(g) - 10]
  if (/\d/.test(g)) return DIGITS[Number(g)]
  // Une syllabe ou un petit mot : on le lit, tout simplement.
  if (g.length > 1) return g
  return LETTER_NAMES[g.toUpperCase()]
}

/** Fraction des points de la lettre que le doigt a recouverts. */
export function coverage(letterMask, traceMask) {
  let inside = 0
  let covered = 0
  for (let i = 0; i < letterMask.length; i++) {
    if (!letterMask[i]) continue
    inside++
    if (traceMask[i]) covered++
  }
  return inside ? covered / inside : 0
}

/**
 * Points gris en plein milieu d'un bout de lettre non suivi : un point gris dont les quatre voisins
 * sont gris aussi. Un fin liseré gris au bord du trait (doigt un peu à côté) n'en compte pas ;
 * le bout d'un trait oublié, si.
 */
export function holes(letterMask, traceMask, grid = 64) {
  const grey = (x, y) => x >= 0 && y >= 0 && x < grid && y < grid && letterMask[y * grid + x] && !traceMask[y * grid + x]
  let n = 0
  for (let y = 0; y < grid; y++)
    for (let x = 0; x < grid; x++)
      if (grey(x, y) && grey(x - 1, y) && grey(x + 1, y) && grey(x, y - 1) && grey(x, y + 1)) n++
  return n
}

/** La lettre est-elle entièrement remplie ? */
export function isFilled(letterMask, traceMask, grid = 64) {
  return coverage(letterMask, traceMask) >= FILLED && holes(letterMask, traceMask, grid) <= MAX_HOLES
}

/**
 * Part de gribouillage : les points tracés loin de la lettre (à plus d'un doigt de ses bords),
 * comptés par rapport à la taille de la lettre. Pour combler le gris, le doigt déborde forcément
 * un peu : ce débordement-là ne compte pas. Barbouiller tout l'écran, si.
 */
export function scribble(letterMask, traceMask, grid = 64, reach = 5) {
  let letter = 0
  let far = 0
  for (let y = 0; y < grid; y++)
    for (let x = 0; x < grid; x++) {
      if (letterMask[y * grid + x]) letter++
      if (!traceMask[y * grid + x]) continue
      let near = false
      for (let dy = -reach; dy <= reach && !near; dy++)
        for (let dx = -reach; dx <= reach && !near; dx++) {
          const nx = x + dx
          const ny = y + dy
          near = dx * dx + dy * dy <= reach * reach && nx >= 0 && ny >= 0 && nx < grid && ny < grid && letterMask[ny * grid + nx] === 1
        }
      if (!near) far++
    }
  return letter ? far / letter : 0
}

export default {
  id: 'lettres-rugueuses',
  world: 'montessori',
  title: 'Les lettres rugueuses',
  icon: '✍️',
  tile: 'tile-sun',
  levels: 10,
  skill: 'Suivre le tracé d’une lettre ou d’un chiffre avec le doigt en disant son nom (lettres rugueuses de Montessori).',
  levelInfo: [
    'Les voyelles : A, E, I, O, U',
    'Des consonnes faciles : L, M, N, R, S…',
    'Toutes les lettres capitales',
    'Des lettres minuscules : a, e, l, m…',
    'Les chiffres rugueux : de 0 à 9',
    'Les autres minuscules : b, c, d, f, g…',
    'Les lettres qui se ressemblent : b, d, p, q…',
    'Les nombres de 10 à 20',
    'Des syllabes : ma, lo, pi…',
    'Des petits mots : sac, bol, lit…',
  ],
  intro: 'Suis la lettre avec ton doigt, doucement, comme si elle était en papier rugueux.',

  makeQuestion(level, ctx) {
    const g = pickAvoiding(SETS[level - 1], ctx.recent)
    const digit = level === 5 || level === 8
    const name = glyphName(g)
    const kind = digit ? (g.length > 1 ? 'nombre' : 'chiffre') : level === 9 ? 'syllabe' : level === 10 ? 'mot' : 'lettre'
    const word = kind === 'lettre' ? ABC_WORDS[g.toUpperCase()] : null
    const what = { nombre: 'le nombre', chiffre: 'le chiffre', syllabe: 'la syllabe', mot: 'le mot', lettre: 'la lettre' }[kind]

    return {
      type: 'custom',
      key: g,
      answer: g,
      prompt: kind === 'mot' ? `Suis le mot avec ton doigt ${WORD_PICS[g]}` : `Suis ${what} avec ton doigt`,
      speech: `Suis ${what} | ${name}, avec ton doigt.`,
      again: `${what.replace(/^./, (c) => c.toUpperCase())} | ${name}.`,
      success:
        kind === 'lettre'
          ? `Bravo ! C'est la lettre ${name}, comme dans ${word[0]} !`
          : kind === 'mot' || kind === 'syllabe'
            ? `Bravo ! Tu as écrit | ${name} !`
            : `Bravo ! C'est ${what} ${name} !`,

      mount(zones, api) {
        zones.visual.innerHTML = `
          <div class="rough">
            <canvas class="rough-canvas" aria-label="${what.replace(/^./, (c) => c.toUpperCase())} ${g}, à suivre avec le doigt"></canvas>
            <div class="rough-meter" aria-hidden="true"><i></i></div>
          </div>`
        zones.choices.innerHTML = `<div class="flex justify-center"><button type="button" class="btn btn-xl rounded-full shadow-pop bg-white border-0 text-xl" data-erase>🧽 Effacer</button></div>`
        const canvas = zones.visual.querySelector('canvas')
        const meter = zones.visual.querySelector('.rough-meter i')
        const ctx2 = canvas.getContext('2d')
        const size = Math.round(canvas.getBoundingClientRect().width) || 320
        const ratio = Math.min(2, window.devicePixelRatio || 1)
        canvas.width = canvas.height = size * ratio
        ctx2.scale(ratio, ratio)

        // La forme de la lettre, sur une grille de 64 × 64, pour mesurer ce que le doigt a suivi.
        const GRID = 64
        const font = (px) => `700 ${px}px Andika, "Fredoka Variable", sans-serif`
        // Une syllabe ou un mot doit tenir en entier : on réduit la taille jusqu'à ce qu'il rentre.
        // Le résultat est une part de la taille du cadre, la même pour le dessin et pour la mesure.
        let scale = 0.78
        function fitScale(c2, box) {
          scale = 0.78
          c2.font = font(box * scale)
          while (scale > 0.25 && c2.measureText(g).width > box * 0.88) {
            scale *= 0.94
            c2.font = font(box * scale)
          }
          return scale
        }
        const letterMask = new Uint8Array(GRID * GRID)
        let trace = new Uint8Array(GRID * GRID)
        function measureLetter() {
          const shape = document.createElement('canvas')
          shape.width = shape.height = GRID
          const s2 = shape.getContext('2d')
          s2.font = font(GRID * fitScale(s2, GRID))
          s2.textAlign = 'center'
          s2.textBaseline = 'middle'
          s2.fillText(g, GRID / 2, GRID * 0.53)
          const px = s2.getImageData(0, 0, GRID, GRID).data
          for (let i = 0; i < letterMask.length; i++) letterMask[i] = px[i * 4 + 3] > 120 ? 1 : 0
        }

        function paintLetter() {
          ctx2.clearRect(0, 0, size, size)
          ctx2.font = font(size * fitScale(ctx2, size))
          ctx2.textAlign = 'center'
          ctx2.textBaseline = 'middle'
          // Le « papier de verre » : une lettre grise piquetée de grains.
          ctx2.fillStyle = '#8f8a83'
          ctx2.fillText(g, size / 2, size * 0.53)
          ctx2.globalCompositeOperation = 'source-atop'
          for (let i = 0; i < 1400; i++) {
            ctx2.fillStyle = i % 2 ? 'rgb(255 255 255 / 0.25)' : 'rgb(40 30 20 / 0.25)'
            ctx2.fillRect(Math.random() * size, Math.random() * size, 2, 2)
          }
          ctx2.globalCompositeOperation = 'source-over'
        }
        // La police des lettres peut arriver un peu après : on dessine dès qu'elle est là.
        const ready = document.fonts?.load(font(64), g) ?? Promise.resolve()
        measureLetter()
        paintLetter()
        ready.then(() => {
          if (trace.some(Boolean)) return
          measureLetter()
          paintLetter()
        }, () => {})

        // Rayon du doigt : à peu près l'épaisseur du trait (plus fin pour un mot entier).
        const brush = () => size * 0.05 * Math.max(0.6, scale / 0.78)
        let last = null
        let done = false
        let wait = null
        let hinted = false
        const at = (e) => {
          const r = canvas.getBoundingClientRect()
          return { x: ((e.clientX - r.left) / r.width) * size, y: ((e.clientY - r.top) / r.height) * size }
        }
        function mark(p) {
          const cx = (p.x / size) * GRID
          const cy = (p.y / size) * GRID
          const rad = (brush() / size) * GRID
          for (let y = Math.floor(cy - rad); y <= cy + rad; y++)
            for (let x = Math.floor(cx - rad); x <= cx + rad; x++)
              if (x >= 0 && y >= 0 && x < GRID && y < GRID && (x - cx) ** 2 + (y - cy) ** 2 <= rad * rad) trace[y * GRID + x] = 1
        }
        function draw(p) {
          ctx2.strokeStyle = '#f5b700'
          ctx2.lineWidth = brush() * 2
          ctx2.lineCap = ctx2.lineJoin = 'round'
          ctx2.beginPath()
          ctx2.moveTo((last ?? p).x, (last ?? p).y)
          ctx2.lineTo(p.x, p.y)
          ctx2.stroke()
          // Marque aussi les points entre deux mouvements du doigt.
          const from = last ?? p
          const steps = Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / (brush() / 2)) || 1
          for (let i = 1; i <= steps; i++) mark({ x: from.x + ((p.x - from.x) * i) / steps, y: from.y + ((p.y - from.y) * i) / steps })
          last = p
          showProgress()
        }
        // La jauge n'est pleine que quand toute la lettre est remplie.
        function showProgress() {
          const c = Math.min(1, coverage(letterMask, trace) / FILLED)
          meter.style.width = `${(isFilled(letterMask, trace, GRID) ? 1 : Math.min(c, 0.95)) * 100}%`
        }

        // On ne dit jamais « bravo » pendant que le doigt trace : on attend qu'il se lève et
        // qu'il reste levé un moment (le E, le A, le 4… se tracent en plusieurs fois).
        function check() {
          wait = null
          if (done || api.locked() || !canvas.isConnected) return
          if (!isFilled(letterMask, trace, GRID)) {
            // Presque fini mais il reste du gris : on le dit une fois, doucement.
            if (!hinted && coverage(letterMask, trace) >= 0.75) {
              hinted = true
              api.say('Encore un petit bout ! Remplis bien tout le gris.')
            }
            return
          }
          if (scribble(letterMask, trace, GRID) > MAX_SCRIBBLE) {
            erase()
            api.say('Oups ! Reste bien sur la lettre. On recommence !')
            return
          }
          done = true
          api.correct(canvas)
        }

        canvas.addEventListener('pointerdown', (e) => {
          if (api.locked()) return
          clearTimeout(wait)
          canvas.setPointerCapture?.(e.pointerId)
          last = null
          draw(at(e))
        })
        canvas.addEventListener('pointermove', (e) => {
          if (last && !api.locked()) draw(at(e))
        })
        const lift = () => {
          if (last) api.sfx.pop()
          last = null
          clearTimeout(wait)
          wait = setTimeout(check, WAIT_MS)
        }
        canvas.addEventListener('pointerup', lift)
        canvas.addEventListener('pointercancel', lift)
        function erase() {
          clearTimeout(wait)
          trace = new Uint8Array(GRID * GRID)
          meter.style.width = '0%'
          paintLetter()
        }
        zones.choices.querySelector('[data-erase]').addEventListener('click', () => {
          if (!api.locked()) erase()
        })
      },
    }
  },
}
