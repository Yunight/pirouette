import { gesture } from '../../lib/animation.js'
// Puzzle : on fait glisser chaque pièce à sa place (ou on la touche, puis on touche sa place).
import { PUZZLE_DRAWINGS, drawingSvg } from '../../data/drawings.js'
import { store } from '../../lib/store.js'
import { say } from '../../lib/speech.js'
import { sfx } from '../../lib/sound.js'
import { burst } from '../../lib/fx.js'
import { capitalize, de, fitPieces, itIs, pickAvoiding, range, shuffle } from '../../lib/utils.js'
import { levelStars, restartAnim } from '../../components/ui.js'
import { lifecycle, showDone, studioTop } from './common.js'
import { icon } from '../../components/icon.js'

/** Colonnes × rangées selon le niveau : de 4 à 25 pièces. */
export const PUZZLE_GRIDS = {
  1: [2, 2],
  2: [3, 2],
  3: [3, 3],
  4: [4, 3],
  5: [4, 4],
  6: [5, 4],
  7: [5, 5],
  8: [5, 4],
  9: [5, 5],
  10: [5, 5],
}
/** Le dessin en fond du plateau : très pâle aux niveaux 8 et 9, absent au niveau 10 (un petit modèle à côté). */
export const PUZZLE_GHOST = { 8: 'faint', 9: 'faint', 10: 'none' }

let lastDrawing = null

/** Les pièces mélangées, jamais dans l'ordre du dessin (ce serait déjà résolu à l'œil). */
export function mixed(n) {
  const order = range(0, n - 1)
  if (n < 2) return order
  let m
  do m = shuffle(order)
  while (m.every((v, i) => v === i))
  return m
}

export function renderPuzzle(app, game) {
  const life = lifecycle()

  function start() {
    const level = store.practice ?? store.game(game.id).level
    const [cols, rows] = PUZZLE_GRIDS[level] ?? PUZZLE_GRIDS[1]
    const n = cols * rows
    const ghost = PUZZLE_GHOST[level]
    const drawing = pickAvoiding(PUZZLE_DRAWINGS, [lastDrawing], (d) => d.id)
    lastDrawing = drawing.id
    const pw = 200 / cols
    const ph = 200 / rows
    const ratio = rows / cols // largeur / hauteur d'une pièce (le puzzle est carré)
    let selected = null
    let placed = 0

    const piece = (i) => {
      const x = (i % cols) * pw
      const y = Math.floor(i / cols) * ph
      return `<button type="button" class="piece" data-p="${i}" style="--i:${i}" aria-label="pièce ${i + 1}">${drawingSvg(drawing, {
        colored: true,
        scenic: true,
        viewBox: `${x} ${y} ${pw} ${ph}`,
      })}</button>`
    }

    app.innerHTML = `
      <div class="screen studio puzzle-screen">
        ${studioTop(game, {
          right: `${ghost === 'none' ? `<div class="puzzle-model" aria-label="Le modèle">${drawingSvg(drawing, { colored: true, scenic: true })}</div>` : ''}<button type="button" aria-label="Choisir le niveau" class="level-chip">${levelStars(level, game.levels)}</button>`,
        })}
        <div class="puzzle-layout">
          <div class="puzzle-board" data-board style="--cols:${cols};--rows:${rows}">
            <div class="puzzle-ghost ${ghost ? `ghost-${ghost}` : ''}" aria-hidden="true">${drawingSvg(drawing, { colored: true, scenic: true })}</div>
            ${range(0, n - 1)
              .map((i) => `<div class="pz-slot" data-slot="${i}"></div>`)
              .join('')}
          </div>
          <div class="puzzle-tray" data-tray>${mixed(n).map(piece).join('')}</div>
        </div>
      </div>`

    const board = app.querySelector('[data-board]')
    const tray = app.querySelector('[data-tray]')

    // La taille des pièces dans la réserve : aussi grandes que possible, sans dépasser leur place.
    function layoutTray() {
      const left = tray.querySelectorAll('.piece').length
      const slotW = board.clientWidth / cols
      const box = tray.getBoundingClientRect()
      // En portrait, le bac est sous le plateau : il ne doit pas descendre plus bas que l'écran.
      const height = Math.max(120, Math.min(box.height, window.innerHeight - box.top - 12))
      const { w, h } = fitPieces(Math.max(left, 1), box.width - 8, height - 8, 12, slotW, ratio)
      tray.style.setProperty('--pw', `${w}px`)
      tray.style.setProperty('--ph', `${h}px`)
    }
    const ro = new ResizeObserver(() => layoutTray())
    ro.observe(tray)
    ro.observe(board)
    life.onEnd(() => ro.disconnect())

    function select(el) {
      selected?.classList.remove('is-selected')
      selected = el
      el?.classList.add('is-selected')
    }

    function place(el, slot) {
      const from = el.getBoundingClientRect()
      el.classList.remove('is-dragging', 'is-selected')
      el.style.translate = ''
      el.style.scale = ''
      el.disabled = true
      el.classList.add('is-placed')
      slot.append(el)
      slot.classList.add('is-filled')
      selected = null
      placed++
      sfx.pop()
      const to = slot.getBoundingClientRect()
      gesture(el, [`translate(${from.left - to.left}px, ${from.top - to.top}px)`, 'translate(0px, 0px)'], .2)
      layoutTray()
      if (placed === n) complete()
    }

    function miss(el) {
      sfx.wrong()
      el.style.translate = ''
      el.style.scale = ''
      el.classList.remove('is-dragging')
      restartAnim(el, 'shake')
      if (Math.random() < 0.5) say('Pas ici ! Regarde bien le dessin.')
    }

    function complete() {
      board.classList.add('is-complete')
      sfx.magic()
      burst(board)
      say(`Bravo ! ${capitalize(itIs(drawing.name))} !`)
      life.later(
        () =>
          showDone(app, game, life, {
            stars: 2,
            title: 'Bravo !',
            text: `Tu as fini le puzzle ${de(drawing.name)} !`,
            speech: `Bravo ! Tu as fini le puzzle !`,
            again: start,
            againLabel: `${icon('replay')} Un autre puzzle`,
          }),
        1500,
      )
    }

    /** La place sous le doigt, s'il y en a une. */
    function slotAt(x, y) {
      for (const s of board.querySelectorAll('.pz-slot')) {
        const r = s.getBoundingClientRect()
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return s
      }
      return null
    }

    function tryPlace(el, slot) {
      if (!slot || slot.classList.contains('is-filled')) return miss(el)
      if (Number(slot.dataset.slot) === Number(el.dataset.p)) place(el, slot)
      else miss(el)
    }

    // Glisser une pièce avec le doigt.
    let drag = null
    tray.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('.piece')
      if (!el || el.disabled || drag) return
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      const r = el.getBoundingClientRect()
      drag = { el, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false, scale: board.clientWidth / cols / r.width }
    })
    tray.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return
      const dx = e.clientX - drag.x0
      const dy = e.clientY - drag.y0
      if (!drag.moved && Math.hypot(dx, dy) < 10) return
      if (!drag.moved) {
        drag.moved = true
        select(null)
        drag.el.classList.add('is-dragging')
        sfx.tap()
      }
      drag.el.style.translate = `${dx}px ${dy}px`
      drag.el.style.scale = String(drag.scale)
    })
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return
      const { el, moved } = drag
      drag = null
      if (e.type === 'pointercancel') return miss(el)
      if (!moved) {
        sfx.tap()
        select(selected === el ? null : el)
        if (selected) say('Maintenant, touche sa place sur le dessin.')
        return
      }
      tryPlace(el, slotAt(e.clientX, e.clientY))
    }
    tray.addEventListener('pointerup', endDrag)
    tray.addEventListener('pointercancel', endDrag)

    // Ou bien : toucher une pièce, puis toucher sa place.
    board.addEventListener('click', (e) => {
      const slot = e.target.closest('.pz-slot')
      if (!slot || !selected || slot.classList.contains('is-filled')) return
      tryPlace(selected, slot)
      if (selected) select(null)
    })

    requestAnimationFrame(layoutTray)
    say(
      level === 1
        ? 'Fais glisser chaque pièce à sa place sur le dessin !'
        : ghost === 'none'
          ? `Un puzzle de ${n} pièces, sans le dessin sur le plateau ! Regarde bien le modèle.`
          : `Un puzzle de ${n} pièces ! Fais glisser chaque pièce à sa place.`,
    )
  }

  start()
  return () => life.end()
}
