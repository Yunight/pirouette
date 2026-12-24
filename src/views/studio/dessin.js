// Dessin libre : on dessine avec le doigt, on change de couleur, on pose des tampons.
// La rosace magique est la même feuille, où chaque trait se répète huit fois autour du centre.
// Le dessin est gardé comme une liste de traits (et pas comme une image) :
// on peut annuler, et il se redessine quand la tablette tourne.
import { COLORS, PALETTE } from '../../data/drawings.js'
import { say } from '../../lib/speech.js'
import { sfx } from '../../lib/sound.js'
import { lifecycle, showDone, studioTop } from './common.js'
import { icon } from '../../components/icon.js'
import { emojiImage } from '../../lib/emoji.js'
import { loadDrawing, saveDrawing } from '../../lib/strokes.js'

const SIZES = [0.012, 0.025, 0.05] // épaisseur, en part du plus petit côté
const STAMPS = ['⭐', '❤️', '🌸', '🐟', '🦋', '🚗']
const PAPER = '#ffffff'

export function renderDrawing(app, game) {
  const life = lifecycle()
  const rosette = game.id === 'rosace'
  const turns = rosette ? 8 : 1
  let strokes = loadDrawing(game.id)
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
        <div class="paper ${rosette ? 'paper-rosette' : ''}" data-paper><canvas data-canvas aria-label="Feuille de dessin"></canvas></div>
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

  /** Refait le même trait autour du centre de la feuille (une seule fois pour le dessin libre). */
  function around(g, draw) {
    for (let k = 0; k < turns; k++) {
      g.save()
      g.translate(W / 2, H / 2)
      g.rotate((k * 2 * Math.PI) / turns)
      g.translate(-W / 2, -H / 2)
      draw()
      g.restore()
    }
  }

  function drawSegment(g, s, i) {
    const [x0, y0] = s.p[Math.max(0, i - 1)]
    const [x1, y1] = s.p[i]
    g.strokeStyle = colorOf(s, i)
    g.lineWidth = s.w * unit()
    g.lineCap = 'round'
    g.lineJoin = 'round'
    around(g, () => {
      g.beginPath()
      g.moveTo(x0 * W, y0 * H)
      g.lineTo(x1 * W + (i === 0 ? 0.01 : 0), y1 * H)
      g.stroke()
    })
  }

  /** Un trait entier : une seule ligne quand il n'a qu'une couleur (bien plus rapide que bout à bout). */
  function drawLine(g, s) {
    if (s.c === 'arc-en-ciel' || s.p.length < 2) return s.p.forEach((_, i) => drawSegment(g, s, i))
    g.strokeStyle = s.c
    g.lineWidth = s.w * unit()
    g.lineCap = 'round'
    g.lineJoin = 'round'
    around(g, () => {
      g.beginPath()
      g.moveTo(s.p[0][0] * W, s.p[0][1] * H)
      for (let i = 1; i < s.p.length; i++) g.lineTo(s.p[i][0] * W, s.p[i][1] * H)
      g.stroke()
    })
  }

  // Les dessins des tampons se préparent tout de suite : ils sont prêts au premier toucher.
  // Quand ils arrivent, on ne refait la feuille que si elle a des tampons, et une seule fois pour tous.
  let redrawing = 0
  function stampReady() {
    if (!life.alive()) return
    prepareStamps()
    if (redrawing || !strokes.some((s) => s.t === 'stamp')) return
    redrawing = requestAnimationFrame(() => {
      redrawing = 0
      basedOn = null
      redraw()
    })
  }
  const prepareStamps = () => STAMPS.forEach((e) => emojiImage(e, stampReady))
  prepareStamps()
  life.onEnd(() => cancelAnimationFrame(redrawing))

  function drawStamp(g, s) {
    const px = s.w * unit()
    // Le même dessin que sur le bouton du tampon (sinon, l'émoji de la tablette).
    const img = emojiImage(s.e, stampReady)
    if (img) return around(g, () => g.drawImage(img, s.x * W - px / 2, s.y * H - px / 2, px, px))
    g.font = `${px}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    around(g, () => g.fillText(s.e, s.x * W, s.y * H))
  }
  const drawAll = (g, list) => list.forEach((s) => (s.t === 'stamp' ? drawStamp(g, s) : drawLine(g, s)))

  // Le fond : une image des anciens traits, tous sauf les derniers. Sur un dessin bien rempli, la
  // flèche « annuler » ne redessine alors que quelques traits, au lieu de figer l'écran.
  const RECENT = 12
  let baseCtx = null // créé seulement quand il y a assez de traits
  let based = 0 // combien de traits sont déjà dans le fond
  let basedOn = null // la liste à laquelle il correspond (null : à refaire)

  function startPaper(g) {
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.fillStyle = PAPER
    g.fillRect(0, 0, canvas.width, canvas.height)
    const dpr = canvas.width / W
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  /** Range les anciens traits dans le fond (jamais pendant qu'un doigt trace : son trait n'est pas fini). */
  function updateBase() {
    if (basedOn !== strokes || based > strokes.length) {
      based = 0
      basedOn = strokes
    }
    if (active.size || strokes.length - based <= RECENT) return
    baseCtx ??= document.createElement('canvas').getContext('2d')
    if (!based) {
      baseCtx.canvas.width = canvas.width
      baseCtx.canvas.height = canvas.height
      startPaper(baseCtx)
    }
    const upTo = strokes.length - RECENT
    drawAll(baseCtx, strokes.slice(based, upTo))
    based = upTo
  }

  function redraw() {
    updateBase()
    startPaper(ctx)
    if (based) ctx.drawImage(baseCtx.canvas, 0, 0, W, (W * canvas.height) / canvas.width)
    drawAll(ctx, strokes.slice(based))
  }

  function resize() {
    const r = paper.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(1, Math.round(r.width))
    const h = Math.max(1, Math.round(r.height))
    // Même taille qu'avant : la feuille est déjà bonne.
    if (w === W && h === H && canvas.width === Math.floor(w * dpr)) return
    W = w
    H = h
    canvas.width = W * dpr
    canvas.height = H * dpr
    canvas.style.width = `${W}px`
    canvas.style.height = `${H}px`
    basedOn = null
    redraw()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(paper)
  life.onEnd(() => ro.disconnect())

  let saveTimer = null
  let full = false // le dessin est trop grand pour être gardé
  const saveSoon = () => {
    life.clear(saveTimer)
    saveTimer = life.later(() => {
      const kept = saveDrawing(strokes, game.id)
      // Dit une seule fois : l'enfant peut finir son dessin, qui reste à l'écran.
      if (!kept && !full) say("Ta feuille est toute pleine ! Quand tu as fini, touche « J'ai fini » pour en prendre une nouvelle.")
      full = !kept
    }, 600)
  }
  life.onEnd(() => saveDrawing(strokes, game.id))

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
      drawStamp(ctx, s)
      updateBase()
      sfx.pop()
      saveSoon()
      return
    }
    const s = { t: 'line', c: tool.kind === 'eraser' ? PAPER : tool.color === 'arc-en-ciel' ? 'arc-en-ciel' : COLORS[tool.color].hex, w: SIZES[size] * (tool.kind === 'eraser' ? 2 : 1), p: [[x, y]] }
    strokes.push(s)
    active.set(e.pointerId, s)
    drawSegment(ctx, s, 0)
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
      drawSegment(ctx, s, s.p.length - 1)
    }
  })
  const end = (e) => {
    if (!active.delete(e.pointerId)) return
    updateBase()
    saveSoon()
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
  say(rosette ? 'Dessine avec ton doigt ! Chaque trait se répète tout autour, comme par magie.' : 'Dessine avec ton doigt ! Tu peux changer de couleur, et poser des tampons.')
  return () => life.end()
}
