// Dessin libre : on dessine avec le doigt, on change de couleur, on pose des tampons.
// Le dessin est gardé comme une liste de traits (et pas comme une image) :
// on peut annuler, et il se redessine quand la tablette tourne.
import { COLORS, PALETTE } from '../../data/drawings.js'
import { say } from '../../lib/speech.js'
import { sfx } from '../../lib/sound.js'
import { lifecycle, showDone, studioTop } from './common.js'
import { icon } from '../../components/icon.js'
import { emojiImage } from '../../lib/emoji.js'

const SAVE_KEY = 'pirouette:dessin'
const SIZES = [0.012, 0.025, 0.05] // épaisseur, en part du plus petit côté
const STAMPS = ['⭐', '❤️', '🌸', '🐟', '🦋', '🚗']
const PAPER = '#ffffff'

function load() {
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(SAVE_KEY) ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function save(strokes) {
  try {
    const json = JSON.stringify(strokes)
    if (json.length < 1_500_000) globalThis.localStorage?.setItem(SAVE_KEY, json)
  } catch {
    /* stockage plein : le dessin reste à l'écran */
  }
}

export function renderDrawing(app, game) {
  const life = lifecycle()
  let strokes = load()
  let cleared = null // ce qu'on a effacé avec la poubelle (la flèche le rend)
  let tool = { kind: 'pen', color: 'bleu' }
  let size = 1
  const active = new Map() // un trait par doigt

  app.innerHTML = `
    <div class="screen studio drawing-screen">
      ${studioTop(game, {
        right: `<button type="button" class="btn btn-circle btn-lg bg-white border-0 shadow-pop text-2xl text-secondary" data-clear aria-label="Page blanche">${icon('trash')}</button>
          <button type="button" class="btn btn-circle btn-lg bg-white border-0 shadow-pop text-2xl text-secondary" data-undo aria-label="Annuler">${icon('undo')}</button>`,
      })}
      <div class="drawing-layout">
        <div class="paper" data-paper><canvas data-canvas aria-label="Feuille de dessin"></canvas></div>
        <div class="palette drawing-tools" aria-label="Outils">
          ${PALETTE.map(
            (c) =>
              `<button type="button" class="pot ${c === 'blanc' ? 'is-white' : ''}" data-color="${c}" style="--c:${COLORS[c].hex}" aria-label="${COLORS[c].name}"></button>`,
          ).join('')}
          <button type="button" class="pot pot-rainbow" data-color="arc-en-ciel" aria-label="arc-en-ciel"></button>
          <button type="button" class="pot pot-tool" data-eraser aria-label="Gomme">${icon('eraser')}</button>
          <div class="tool-row">
            ${SIZES.map((_, i) => `<button type="button" class="size-btn" data-size="${i}" aria-label="Trait ${['fin', 'moyen', 'épais'][i]}"><i style="--s:${0.45 + i * 0.4}rem"></i></button>`).join('')}
          </div>
          <div class="tool-row stamps">
            ${STAMPS.map((s) => `<button type="button" class="stamp-btn" data-stamp="${s}" aria-label="Tampon">${s}</button>`).join('')}
          </div>
          <button type="button" class="btn btn-success btn-lg rounded-full shadow-pop palette-done" data-finish>${icon('check')} J'ai fini</button>
        </div>
      </div>
    </div>`

  const paper = app.querySelector('[data-paper]')
  const canvas = app.querySelector('[data-canvas]')
  const ctx = canvas.getContext('2d')
  let W = 1
  let H = 1

  const unit = () => Math.min(W, H)
  const rainbow = (i) => `hsl(${(i * 7) % 360} 90% 55%)`
  const colorOf = (s, i) => (s.c === 'arc-en-ciel' ? rainbow(i) : s.c)

  function drawSegment(s, i) {
    const [x0, y0] = s.p[Math.max(0, i - 1)]
    const [x1, y1] = s.p[i]
    ctx.strokeStyle = colorOf(s, i)
    ctx.lineWidth = s.w * unit()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(x0 * W, y0 * H)
    ctx.lineTo(x1 * W + (i === 0 ? 0.01 : 0), y1 * H)
    ctx.stroke()
  }

  // Les dessins des tampons se préparent tout de suite : ils sont prêts au premier toucher.
  STAMPS.forEach((e) => emojiImage(e, redraw))

  function drawStamp(s) {
    const px = s.w * unit()
    // Le même dessin que sur le bouton du tampon (sinon, l'émoji de la tablette).
    const img = emojiImage(s.e, redraw)
    if (img) return ctx.drawImage(img, s.x * W - px / 2, s.y * H - px / 2, px, px)
    ctx.font = `${px}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(s.e, s.x * W, s.y * H)
  }

  function redraw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = PAPER
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    const dpr = canvas.width / W
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    for (const s of strokes) {
      if (s.t === 'stamp') drawStamp(s)
      else s.p.forEach((_, i) => drawSegment(s, i))
    }
  }

  function resize() {
    const r = paper.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    W = Math.max(1, Math.round(r.width))
    H = Math.max(1, Math.round(r.height))
    canvas.width = W * dpr
    canvas.height = H * dpr
    canvas.style.width = `${W}px`
    canvas.style.height = `${H}px`
    redraw()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(paper)
  life.onEnd(() => ro.disconnect())

  let saveTimer = null
  const saveSoon = () => {
    life.clear(saveTimer)
    saveTimer = life.later(() => save(strokes), 600)
  }
  life.onEnd(() => save(strokes))

  const point = (e) => {
    const r = canvas.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map((v) => Math.round(v * 1000) / 1000)
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    canvas.setPointerCapture?.(e.pointerId)
    cleared = null
    const [x, y] = point(e)
    if (tool.kind === 'stamp') {
      const s = { t: 'stamp', e: tool.stamp, x, y, w: 0.1 + size * 0.04 }
      strokes.push(s)
      drawStamp(s)
      sfx.pop()
      saveSoon()
      return
    }
    const s = { t: 'line', c: tool.kind === 'eraser' ? PAPER : tool.color === 'arc-en-ciel' ? 'arc-en-ciel' : COLORS[tool.color].hex, w: SIZES[size] * (tool.kind === 'eraser' ? 2 : 1), p: [[x, y]] }
    strokes.push(s)
    active.set(e.pointerId, s)
    drawSegment(s, 0)
  })
  canvas.addEventListener('pointermove', (e) => {
    const s = active.get(e.pointerId)
    if (!s) return
    const events = e.getCoalescedEvents?.() ?? [e]
    for (const ev of events.length ? events : [e]) {
      const p = point(ev)
      const last = s.p[s.p.length - 1]
      if (Math.hypot((p[0] - last[0]) * W, (p[1] - last[1]) * H) < 2) continue
      s.p.push(p)
      drawSegment(s, s.p.length - 1)
    }
  })
  const end = (e) => {
    if (active.delete(e.pointerId)) saveSoon()
  }
  canvas.addEventListener('pointerup', end)
  canvas.addEventListener('pointercancel', end)

  function mark(btn) {
    app.querySelectorAll('.pot, .stamp-btn').forEach((b) => b.classList.toggle('is-on', b === btn))
  }
  function markSize() {
    app.querySelectorAll('[data-size]').forEach((b) => b.classList.toggle('is-on', Number(b.dataset.size) === size))
  }

  app.querySelectorAll('[data-color]').forEach((b) =>
    b.addEventListener('click', () => {
      sfx.tap()
      tool = { kind: 'pen', color: b.dataset.color }
      mark(b)
      say(b.dataset.color === 'arc-en-ciel' ? "L'arc-en-ciel !" : COLORS[b.dataset.color].name)
    }),
  )
  app.querySelector('[data-eraser]').addEventListener('click', (e) => {
    sfx.tap()
    tool = { kind: 'eraser' }
    mark(e.currentTarget)
    say('La gomme')
  })
  app.querySelectorAll('[data-stamp]').forEach((b) =>
    b.addEventListener('click', () => {
      sfx.tap()
      tool = { kind: 'stamp', stamp: b.dataset.stamp }
      mark(b)
      say('Un tampon ! Touche la feuille.')
    }),
  )
  app.querySelectorAll('[data-size]').forEach((b) =>
    b.addEventListener('click', () => {
      sfx.tap()
      size = Number(b.dataset.size)
      markSize()
    }),
  )
  app.querySelector('[data-undo]').addEventListener('click', () => {
    if (!strokes.length && cleared) {
      strokes = cleared
      cleared = null
    } else if (strokes.length) strokes.pop()
    else return
    sfx.unpop()
    redraw()
    saveSoon()
  })
  function clearPage(keepForUndo = true) {
    if (!strokes.length) return
    cleared = keepForUndo ? strokes : null
    strokes = []
    redraw()
    saveSoon()
  }
  app.querySelector('[data-clear]').addEventListener('click', () => {
    if (!strokes.length) return
    sfx.unpop()
    clearPage()
    say('Page blanche ! La flèche te rend ton dessin.')
  })
  app.querySelector('[data-finish]').addEventListener('click', () => {
    sfx.tap()
    if (strokes.length < 3) {
      say("Dessine encore un peu, puis touche « J'ai fini ».")
      return
    }
    showDone(app, game, life, {
      stars: 1,
      title: 'Magnifique !',
      text: 'Quel joli dessin !',
      speech: 'Magnifique ! Quel joli dessin !',
      again: () => {
        clearPage(false)
        say('Une nouvelle page ! À toi de dessiner.')
      },
      againLabel: `${icon('replay')} Nouvelle page`,
    })
  })

  mark(app.querySelector('[data-color="bleu"]'))
  markSize()
  resize()
  say('Dessine avec ton doigt ! Tu peux changer de couleur, et poser des tampons.')
  return () => life.end()
}
