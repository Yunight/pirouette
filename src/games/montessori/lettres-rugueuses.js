import { ABC_WORDS, LETTER_NAMES } from '../../data/letters.js'
import { pickAvoiding } from '../../lib/utils.js'

// Les lettres rugueuses de Montessori : on suit la lettre avec le doigt, on entend son nom.
// Sur la tablette, la lettre est « en papier de verre » et le doigt laisse une trace dorée.
const SETS = [
  'AEIOU'.split(''),
  'LMNRSTPB'.split(''),
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  'aeioulmnrst'.split(''),
  '0123456789'.split(''),
]
const DIGITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf']

/** Part de la lettre recouverte par le doigt pour qu'elle soit « bien suivie ». */
export const ENOUGH = 0.7
/** Part du tracé qui doit être sur la lettre (sinon, c'est un gribouillage). */
export const ON_LETTER = 0.5

/** Ce que dit Pirouette pour un signe : le nom de la lettre ou du chiffre. */
export function glyphName(g) {
  if (/\d/.test(g)) return DIGITS[Number(g)]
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

/** Fraction du tracé qui tombe sur la lettre. */
export function precision(letterMask, traceMask) {
  let traced = 0
  let onLetter = 0
  for (let i = 0; i < traceMask.length; i++) {
    if (!traceMask[i]) continue
    traced++
    if (letterMask[i]) onLetter++
  }
  return traced ? onLetter / traced : 0
}

export default {
  id: 'lettres-rugueuses',
  world: 'montessori',
  title: 'Les lettres rugueuses',
  icon: '✍️',
  tile: 'tile-sun',
  levels: 5,
  skill: 'Suivre le tracé d’une lettre ou d’un chiffre avec le doigt en disant son nom (lettres rugueuses de Montessori).',
  levelInfo: [
    'Les voyelles : A, E, I, O, U',
    'Des consonnes faciles : L, M, N, R, S…',
    'Toutes les lettres capitales',
    'Des lettres minuscules : a, e, l, m…',
    'Les chiffres rugueux : de 0 à 9',
  ],
  intro: 'Suis la lettre avec ton doigt, doucement, comme si elle était en papier rugueux.',

  makeQuestion(level, ctx) {
    const g = pickAvoiding(SETS[level - 1], ctx.recent)
    const digit = level === 5
    const name = glyphName(g)
    const word = digit ? null : ABC_WORDS[g.toUpperCase()]

    return {
      type: 'custom',
      key: g,
      answer: g,
      prompt: digit ? 'Suis le chiffre avec ton doigt' : 'Suis la lettre avec ton doigt',
      speech: digit ? `Suis le chiffre | ${name}, avec ton doigt.` : `Suis la lettre | ${name}, avec ton doigt.`,
      again: digit ? `Le chiffre | ${name}.` : `La lettre | ${name}.`,
      success: digit ? `Bravo ! C'est le chiffre ${name} !` : `Bravo ! C'est la lettre ${name}, comme dans ${word[0]} !`,

      mount(zones, api) {
        zones.visual.innerHTML = `
          <div class="rough">
            <canvas class="rough-canvas" aria-label="${digit ? 'Le chiffre' : 'La lettre'} ${g}, à suivre avec le doigt"></canvas>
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
        const letterMask = new Uint8Array(GRID * GRID)
        let trace = new Uint8Array(GRID * GRID)
        function measureLetter() {
          const shape = document.createElement('canvas')
          shape.width = shape.height = GRID
          const s2 = shape.getContext('2d')
          s2.font = font(GRID * 0.78)
          s2.textAlign = 'center'
          s2.textBaseline = 'middle'
          s2.fillText(g, GRID / 2, GRID * 0.53)
          const px = s2.getImageData(0, 0, GRID, GRID).data
          for (let i = 0; i < letterMask.length; i++) letterMask[i] = px[i * 4 + 3] > 120 ? 1 : 0
        }

        function paintLetter() {
          ctx2.clearRect(0, 0, size, size)
          ctx2.font = font(size * 0.78)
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

        const brush = size * 0.05 // rayon du doigt : à peu près l'épaisseur du trait
        let last = null
        let done = false
        const at = (e) => {
          const r = canvas.getBoundingClientRect()
          return { x: ((e.clientX - r.left) / r.width) * size, y: ((e.clientY - r.top) / r.height) * size }
        }
        function mark(p) {
          const cx = (p.x / size) * GRID
          const cy = (p.y / size) * GRID
          const rad = (brush / size) * GRID
          for (let y = Math.floor(cy - rad); y <= cy + rad; y++)
            for (let x = Math.floor(cx - rad); x <= cx + rad; x++)
              if (x >= 0 && y >= 0 && x < GRID && y < GRID && (x - cx) ** 2 + (y - cy) ** 2 <= rad * rad) trace[y * GRID + x] = 1
        }
        function draw(p) {
          ctx2.strokeStyle = '#f5b700'
          ctx2.lineWidth = brush * 2
          ctx2.lineCap = ctx2.lineJoin = 'round'
          ctx2.beginPath()
          ctx2.moveTo((last ?? p).x, (last ?? p).y)
          ctx2.lineTo(p.x, p.y)
          ctx2.stroke()
          // Marque aussi les points entre deux mouvements du doigt.
          const from = last ?? p
          const steps = Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / (brush / 2)) || 1
          for (let i = 1; i <= steps; i++) mark({ x: from.x + ((p.x - from.x) * i) / steps, y: from.y + ((p.y - from.y) * i) / steps })
          last = p
          const c = coverage(letterMask, trace)
          meter.style.width = `${Math.min(100, (c / ENOUGH) * 100)}%`
          if (c >= ENOUGH && !done) {
            if (precision(letterMask, trace) >= ON_LETTER) {
              done = true
              api.correct(canvas)
            } else {
              last = null
              erase()
              api.say('Oups ! Reste bien sur la lettre. On recommence !')
            }
          }
        }

        canvas.addEventListener('pointerdown', (e) => {
          if (api.locked()) return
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
        }
        canvas.addEventListener('pointerup', lift)
        canvas.addEventListener('pointercancel', lift)
        function erase() {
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
