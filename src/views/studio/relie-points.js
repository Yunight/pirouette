// Relie les points : toucher (ou suivre du doigt) 1, 2, 3… pour faire apparaître un dessin.
import { COLORS, DOT_FIGURES } from '../../data/drawings.js'
import { store } from '../../lib/store.js'
import { say } from '../../lib/speech.js'
import { sfx } from '../../lib/sound.js'
import { burst } from '../../lib/fx.js'
import { pickAvoiding } from '../../lib/utils.js'
import { ALPHABET, LETTER_NAMES } from '../../data/letters.js'
import { levelStars } from '../../components/ui.js'
import { lifecycle, showDone, studioTop } from './common.js'
import { icon } from '../../components/icon.js'

export const FIGURE_EMOJI = {
  maison: '🏠', couronne: '👑', bateau: '⛵', glace: '🍦', poisson: '🐟', etoile: '⭐',
  fusee: '🚀', chat: '🐱', coeur: '❤️', sapin: '🎄', papillon: '🦋', chateau: '🏰',
  'cerf-volant': '🪁', diamant: '💎', tente: '⛺', fleche: '➡️', voiture: '🚗', cadeau: '🎁',
  lune: '🌙', tulipe: '🌷', pomme: '🍎', lapin: '🐰', avion: '✈️', robot: '🤖', dinosaure: '🦕',
  eclair: '⚡', drapeau: '🚩', chapeau: '🎩', tasse: '☕', cloche: '🔔', crayon: '✏️', goutte: '💧',
  champignon: '🍄', sucette: '🍭', bonbon: '🍬', feuille: '🍃', tortue: '🐢', baleine: '🐳', oiseau: '🐦',
  nounours: '🧸', souris: '🐭', hibou: '🦉', pingouin: '🐧', ballon: '🎈', camion: '🚚', train: '🚂',
  tshirt: '👕', robe: '👗', gateau: '🎂', sablier: '⏳', soleil: '☀️', nuage: '☁️', montagne: '⛰️',
  igloo: '🛖', bonhomme: '⛄', poire: '🍐', banane: '🍌', carotte: '🥕', chien: '🐶', renard: '🦊',
  grenouille: '🐸', coccinelle: '🐞',
}

/**
 * Les figures d'un niveau : jusqu'à 8 points, puis 12, puis 20.
 * Niveau 4 : de 2 en 2 (jusqu'à 32). Niveau 5 : l'alphabet (jusqu'à T). Niveau 6 : de 5 en 5.
 * Niveau 7 : de 10 en 10 (jusqu'à 100). Niveau 8 : à rebours. Niveau 9 : les minuscules.
 * Niveau 10 : de 11 jusqu'à 30.
 */
export function figuresFor(level) {
  const [min, max] = [[1, 8], [9, 12], [13, 20], [9, 16], [8, 20], [8, 12], [5, 10], [10, 20], [8, 20], [12, 20]][level - 1] ?? [1, 8]
  return DOT_FIGURES.filter((f) => f.pts.length >= min && f.pts.length <= max)
}

/** Ce qui est écrit à côté du point k (sur n points), et ce que dit la voix. */
export function dotLabel(level, k, n = 0) {
  const num = (v) => ({ text: String(v), said: String(v) })
  if (level === 4) return num((k + 1) * 2)
  if (level === 5) return { text: ALPHABET[k], said: LETTER_NAMES[ALPHABET[k]] }
  if (level === 6) return num((k + 1) * 5)
  if (level === 7) return num((k + 1) * 10)
  if (level === 8) return num(n - k)
  if (level === 9) return { text: ALPHABET[k].toLowerCase(), said: LETTER_NAMES[ALPHABET[k]] }
  if (level === 10) return num(k + 11)
  return num(k + 1)
}

/** Les niveaux où l'on relie des lettres plutôt que des nombres. */
const LETTER_LEVELS = [5, 9]

/**
 * Où écrire le numéro d'un point : dans l'angle libre, à l'opposé des deux traits
 * qui partent de ce point (sinon le numéro serait coupé par un trait).
 */
export function labelSpot(pts, k, dist = 6.5) {
  const n = pts.length
  const [x, y] = pts[k]
  const unit = ([dx, dy]) => {
    const len = Math.hypot(dx, dy) || 1
    return [dx / len, dy / len]
  }
  const a = unit([x - pts[(k - 1 + n) % n][0], y - pts[(k - 1 + n) % n][1]])
  const b = unit([x - pts[(k + 1) % n][0], y - pts[(k + 1) % n][1]])
  let d = [a[0] + b[0], a[1] + b[1]]
  if (Math.hypot(...d) < 0.2) {
    // Trois points alignés : on s'écarte du centre de la figure.
    const cx = pts.reduce((s, p) => s + p[0], 0) / n
    const cy = pts.reduce((s, p) => s + p[1], 0) / n
    d = [x - cx, y - cy]
  }
  const [ux, uy] = unit(d)
  return [x + ux * dist, y + uy * dist]
}

let lastFigure = null
const HIT = 7.5 // rayon (en unités du dessin) dans lequel un toucher attrape un point

export function renderDots(app, game) {
  const life = lifecycle()

  function start() {
    const level = store.practice ?? store.game(game.id).level
    const fig = pickAvoiding(figuresFor(level), [lastFigure], (f) => f.id)
    lastFigure = fig.id
    const n = fig.pts.length
    const label = (k) => dotLabel(level, k, n)
    const letters = LETTER_LEVELS.includes(level)
    const first = label(0)
    const last = label(n - 1)
    let next = 0
    let hintTimer = null
    let tracing = null // id du doigt qui trace

    const ptsAttr = (list) => list.map(([x, y]) => `${x},${y}`).join(' ')

    app.innerHTML = `
      <div class="screen studio dots-screen">
        ${studioTop(game, { right: `<button type="button" aria-label="Choisir le niveau" class="level-chip">${levelStars(level, game.levels)}</button>` })}
        <div class="dots-board">
          <svg class="dots-svg ${letters ? 'is-letters' : ''}" viewBox="-10 -10 120 120" role="img" aria-label="Relie les points de ${first.text} à ${last.text}">
            <polygon class="dots-fill" points="${ptsAttr(fig.pts)}" fill="${COLORS[fig.color].hex}" />
            <polyline class="dots-line" points="" data-line />
            <line class="dots-rubber" data-rubber x1="0" y1="0" x2="0" y2="0" />
            ${fig.pts
              .map(([x, y], k) => {
                const [lx, ly] = labelSpot(fig.pts, k)
                return `<g class="pt" data-k="${k}">
                  <circle class="dot-hit" cx="${x}" cy="${y}" r="${HIT}" />
                  <circle class="dot-core" cx="${x}" cy="${y}" r="2.4" />
                  <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}">${label(k).text}</text>
                </g>`
              })
              .join('')}
          </svg>
          <div class="dots-reveal" data-reveal hidden></div>
        </div>
      </div>`

    const svg = app.querySelector('.dots-svg')
    const line = svg.querySelector('[data-line]')
    const rubber = svg.querySelector('[data-rubber]')
    const dotEl = (k) => svg.querySelector(`.pt[data-k="${k}"]`)
    const done = []

    function hintLater() {
      life.clear(hintTimer)
      svg.querySelectorAll('.is-next').forEach((d) => d.classList.remove('is-next'))
      if (next === 0) dotEl(0).classList.add('is-next')
      else hintTimer = life.later(() => dotEl(next)?.classList.add('is-next'), 5000)
    }

    function toSvg(e) {
      const m = svg.getScreenCTM()
      if (!m) return null
      return new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    }

    function nearest(p) {
      let best = -1
      let bestD = HIT
      fig.pts.forEach(([x, y], k) => {
        const d = Math.hypot(p.x - x, p.y - y)
        if (d <= bestD) {
          best = k
          bestD = d
        }
      })
      return best
    }

    function connect(k) {
      done.push(fig.pts[k])
      line.setAttribute('points', ptsAttr(done))
      const el = dotEl(k)
      el.classList.add('is-done')
      el.classList.remove('is-next')
      sfx.pop()
      say(label(k).said, { rate: 1.1 })
      next++
      if (next === n) finish()
      else hintLater()
    }

    function finish() {
      life.clear(hintTimer)
      tracing = null
      rubber.style.display = 'none'
      line.setAttribute('points', ptsAttr([...done, fig.pts[0]]))
      svg.classList.add('is-complete')
      const reveal = app.querySelector('[data-reveal]')
      reveal.hidden = false
      reveal.innerHTML = `<span class="dots-emoji">${FIGURE_EMOJI[fig.id] ?? '🎉'}</span><span>C'est ${fig.name} !</span>`
      sfx.magic()
      burst(svg)
      life.later(() => say(`Bravo ! C'est ${fig.name} !`), 500)
      life.later(
        () =>
          showDone(app, game, life, {
            stars: 2,
            title: 'Bravo !',
            text: letters
              ? `Tu as suivi l'alphabet jusqu'à ${last.text} et dessiné ${fig.name} !`
              : level === 8
                ? `Tu as compté à rebours, de ${first.text} à 1, et dessiné ${fig.name} !`
                : `Tu as compté jusqu'à ${last.text} et dessiné ${fig.name} !`,
            speech: letters
              ? `Bravo ! Tu connais l'alphabet jusqu'à ${last.said} !`
              : level === 8
                ? `Bravo ! Tu as compté à rebours, de ${first.said} jusqu'à 1 !`
                : `Bravo ! Tu as compté jusqu'à ${last.said} !`,
            again: start,
            againLabel: `${icon('replay')} Un autre dessin`,
          }),
        2300,
      )
    }

    function touch(p, isDown) {
      if (next >= n) return
      const k = nearest(p)
      if (k === next) return connect(k)
      // Un point déjà relié, ou un point trop loin : on aide doucement (seulement au toucher, pas en glissant).
      if (isDown && k > next) {
        sfx.wrong()
        say(next === 0 ? `On commence par le ${first.said} !` : `Cherche le ${label(next).said} !`)
        life.clear(hintTimer)
        dotEl(next).classList.add('is-next')
      }
    }

    svg.addEventListener('pointerdown', (e) => {
      if (next >= n) return
      e.preventDefault()
      tracing = e.pointerId
      svg.setPointerCapture?.(e.pointerId)
      const p = toSvg(e)
      if (p) touch(p, true)
    })
    svg.addEventListener('pointermove', (e) => {
      if (tracing !== e.pointerId) return
      const p = toSvg(e)
      if (!p) return
      touch(p, false)
      const last = done[done.length - 1]
      if (last && next < n) {
        rubber.style.display = ''
        rubber.setAttribute('x1', last[0])
        rubber.setAttribute('y1', last[1])
        rubber.setAttribute('x2', p.x.toFixed(1))
        rubber.setAttribute('y2', p.y.toFixed(1))
      }
    })
    const stop = (e) => {
      if (tracing !== e.pointerId) return
      tracing = null
      rubber.style.display = 'none'
    }
    svg.addEventListener('pointerup', stop)
    svg.addEventListener('pointercancel', stop)

    rubber.style.display = 'none'
    hintLater()
    const intro = {
      4: `On compte de 2 en 2 ! Relie 2, 4, 6… jusqu'au ${last.said}. Qu'est-ce qui va apparaître ?`,
      5: `Relie les lettres dans l'ordre de l'alphabet, du ${first.said} jusqu'au ${last.said} !`,
      6: `On compte de 5 en 5 ! Relie 5, 10, 15… jusqu'au ${last.said}. Qu'est-ce qui va apparaître ?`,
      7: `On compte de 10 en 10 ! Relie 10, 20, 30… jusqu'au ${last.said}. Qu'est-ce qui va apparaître ?`,
      8: `On compte à rebours ! Relie les points du ${first.said} jusqu'au 1. Qu'est-ce qui va apparaître ?`,
      9: `Les petites lettres ! Relie-les dans l'ordre de l'alphabet, du ${first.said} jusqu'au ${last.said}.`,
      10: `On commence au 11 ! Relie les points du 11 jusqu'au ${last.said}. Qu'est-ce qui va apparaître ?`,
    }
    say(intro[level] ?? `Relie les points dans l'ordre, du 1 jusqu'au ${n}. Qu'est-ce qui va apparaître ?`)
  }

  start()
  return () => life.end()
}
