import { fingerLens } from '../../components/finger-lens.js'
import { models } from '../../data/handwriting.js'
import { LETTER_NAMES } from '../../data/letters.js'
import { studioTop, lifecycle, showDone } from './common.js'
import { say } from '../../lib/speech.js'
import { calm } from '../../lib/animation.js'
import { sfx } from '../../lib/sound.js'

const labels = { lower: 'Minuscules', upper: 'Capitales', digits: 'Chiffres', fancy: 'Majuscules cursives' }
const art = (paths) => paths.map((d) => `<path d="${d}"/>`).join('')
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

// Compare la position au tronçon suivant, jamais à une boucle éloignée du tracé.
export function advance(samples, index, point, tolerance) {
  let nearest = tolerance
  let next = index
  for (let i = index; i < Math.min(index + 9, samples.length); i++) {
    const d = dist(point, samples[i])
    if (d < nearest) {
      nearest = d
      next = i
    }
  }
  return next
}

export function renderWriting(app, game) {
  const life = lifecycle()
  let group = 'lower',
    letter = 'a',
    mode = 0,
    frame,
    serial = 0
  const stop = () => {
    cancelAnimationFrame(frame)
    serial++
  }
  life.onEnd(stop)
  const name = () => LETTER_NAMES[letter.toUpperCase()] ?? letter
  let clearLens = () => {}
  life.onEnd(() => clearLens())
  function page() {
    clearLens()
    stop()
    const paths = models[group][letter]
    const chars = Object.keys(models[group])
    const guide = ['Chemin', 'Pointillés', 'Sur les lignes'][mode]
    app.innerHTML = `<main class="screen pen">
      ${studioTop(game, { title: 'Mon écriture' })}
      <div class="gs-row">${Object.entries(labels)
        .map(
          ([id, title]) =>
            `<button class="btn rounded-full ${group === id ? 'btn-primary' : 'bg-white'}" data-alphabet="${id}" aria-pressed="${group === id}">${title}</button>`,
        )
        .join('')}</div>
      <div class="pen-work">
        <section class="pen-book">
          <div class="gs-row"><button class="btn btn-circle bg-white" data-prev aria-label="Précédent">‹</button>
          <button class="btn bg-white text-2xl" data-listen-letter>${letter} 🔊</button>
          <button class="btn btn-circle bg-white" data-next aria-label="Suivant">›</button>
          <button class="btn btn-secondary rounded-full" data-watch>▶ Montre-moi</button></div>
          <svg class="pen-paper" viewBox="0 0 200 200" aria-label="Modèle de ${letter}">
            <g id="pen-layer">
            <path d="M0 30H200 M0 60H200 M0 90H200 M0 160H200 M0 190H200" stroke="#d4e4f9" fill="none"/>
            <path d="M0 130H200" stroke="#758fc9" stroke-width="1.6"/>
            <g fill="none" stroke-linecap="round" stroke-linejoin="round">
              <g data-model stroke="#d4c6f4" stroke-width="${mode === 0 ? 12 : 5}" stroke-dasharray="${mode === 1 ? '1 10' : 'none'}" opacity="${mode === 2 ? 0 : 1}">${art(paths)}</g>
              <g data-writing stroke="#6244bd" stroke-width="5"></g>
              <g data-show stroke="#08886a" stroke-width="5"></g>
            </g>
            <polyline data-ahead fill="none" stroke="#068662" stroke-width="3" stroke-linecap="round"/>
            <g data-start-point><circle r="6" fill="#14966e" stroke="white" stroke-width="1.5"/><path d="M9 0H19M15 -4L19 0L15 4" stroke="#12664e" stroke-width="2.5" fill="none"/></g>
            </g>
          </svg>
          <div class="gs-row"><button class="btn rounded-full bg-white" data-erase>Effacer</button>
          <button class="btn rounded-full btn-secondary" data-style>${guide}</button>
          <strong data-step aria-live="polite"></strong></div>
        </section>
        <section class="pen-pick" aria-label="Choisir un modèle">${chars.map((c) => `<button aria-label="${c}" data-char="${c}" aria-pressed="${c === letter}"><svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${art(models[group][c])}</svg></button>`).join('')}</section>
      </div></main>`
    const $ = (s) => app.querySelector(s)
    const board = $('.pen-paper'),
      ink = $('[data-writing]'),
      demo = $('[data-show]'),
      marker = $('[data-start-point]')
    const ahead = board.querySelector('[data-ahead]')
    const stepEl = $('[data-step]')
    // La place de la feuille à l'écran, mesurée au début de chaque trait : elle ne bouge pas sous le doigt.
    let matrix = null
    let toPaper = null
    function measure() {
      matrix = board.getScreenCTM()
      toPaper = matrix.inverse()
    }
    const lens = fingerLens(board)
    function hideLens() {
      lens.hide()
      ahead.removeAttribute('points')
    }
    clearLens = hideLens
    function followFinger(e, point) {
      if (e.pointerType !== 'touch') return
      const pts = dots()
      const target = pts[index]
      const scale = matrix.a
      // Le guide suit la courbe au-delà de la zone masquée, sans changer la validation.
      const count = Math.ceil(48 / scale / 3)
      if (mode !== 2) {
        ahead.setAttribute(
          'points',
          pts
            .slice(index, index + count + 1)
            .map((p) => p.x + ',' + p.y)
            .join(' '),
        )
      }
      lens.show(e, point, target)
    }
    const strokes = [...board.querySelectorAll('[data-model] path')].map((path) => {
      const length = path.getTotalLength(),
        n = Math.ceil(length / 3)
      return Array.from({ length: n + 1 }, (_, i) => path.getPointAtLength((length * i) / n))
    })
    let step = 0,
      index = 0,
      pointer = null,
      line,
      done = false
    const dots = () => strokes[step]
    function cue() {
      const pts = dots(),
        p = pts[index],
        q = pts[Math.min(index + 5, pts.length - 1)]
      const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI
      marker.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${angle})`)
      marker.querySelector('path').style.display = pts.length < 4 ? 'none' : ''
      const text = `Trait ${step + 1}/${paths.length}`
      if (stepEl.textContent !== text) stepEl.textContent = text
    }
    function choose(c) {
      letter = c
      page()
      app.querySelector('.pen-book').scrollIntoView({ block: 'nearest' })
    }
    app.querySelectorAll('[data-alphabet]').forEach(
      (b) =>
        (b.onclick = () => {
          group = b.dataset.alphabet
          choose(Object.keys(models[group])[0])
        }),
    )
    app.querySelectorAll('[data-char]').forEach((b) => (b.onclick = () => choose(b.dataset.char)))
    const next = () => choose(chars[(chars.indexOf(letter) + 1) % chars.length])
    $('[data-next]').onclick = next
    $('[data-prev]').onclick = () => choose(chars[(chars.indexOf(letter) + chars.length - 1) % chars.length])
    $('[data-style]').onclick = () => {
      mode = (mode + 1) % 3
      page()
    }
    $('[data-erase]').onclick = page
    $('[data-listen-letter]').onclick = () => say(name())
    function show() {
      if (done || pointer !== null) return
      stop()
      const token = serial
      demo.innerHTML = art(paths)
      const lines = [...demo.children]
      lines.forEach((el) => {
        el.style.strokeDasharray = el.getTotalLength()
        el.style.strokeDashoffset = el.getTotalLength()
      })
      function part(i) {
        const el = lines[i],
          length = el.getTotalLength(),
          start = performance.now()
        const duration = calm() ? 0 : Math.max(500, length * 7)
        say('Trait ' + (i + 1))
        function tick(now) {
          if (token !== serial) return
          const t = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1
          el.style.strokeDashoffset = length * (1 - t)
          const a = el.getPointAtLength(t * length),
            b = el.getPointAtLength(Math.min(length, t * length + 3))
          marker.setAttribute(
            'transform',
            `translate(${a.x} ${a.y}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI})`,
          )
          if (t < 1) frame = requestAnimationFrame(tick)
          else
            life.later(() => {
              if (token !== serial) return
              if (i + 1 < lines.length) part(i + 1)
              else {
                demo.replaceChildren()
                cue()
                say('À toi ! Pars du point vert.')
              }
            }, 700)
        }
        frame = requestAnimationFrame(tick)
      }
      part(0)
    }
    $('[data-watch]').onclick = show
    function position(e) {
      const p = board.createSVGPoint()
      p.x = e.clientX
      p.y = e.clientY
      return p.matrixTransform(toPaper)
    }
    function draw(e) {
      if (pointer !== e.pointerId || done) return
      const p = position(e),
        pts = dots()
      const n = advance(pts, index, p, mode === 0 ? 16 : 12)
      if (n === index && dist(pts[index], p) > 16) return followFinger(e, p)
      line.points.appendItem(p)
      index = n
      followFinger(e, p)
      cue()
      if (index === pts.length - 1 || (index > 0 && index >= pts.length - 3) || pts.length === 2) {
        pointer = null
        hideLens()
        line.replaceWith(board.querySelectorAll('[data-model] path')[step].cloneNode())
        if (++step < paths.length) {
          index = 0
          cue()
          sfx.pop()
          say('Lève ton doigt. Repars du point vert.')
        } else {
          done = true
          marker.style.display = 'none'
          $('[data-step]').textContent = 'Bravo !'
          board
            .closest('main')
            .querySelectorAll('button')
            .forEach((b) => (b.disabled = true))
          life.later(() => {
            if (board.isConnected)
              showDone(app, game, life, {
                text: 'Tu as tracé ' + letter + ' !',
                speech: 'Bravo ! Tu as tracé ' + name(),
                again: next,
                againLabel: 'Suivant',
              })
          }, 650)
        }
      }
    }
    board.onpointerdown = (e) => {
      if (pointer !== null || done) return
      stop()
      demo.replaceChildren()
      cue()
      measure()
      if (dist(position(e), dots()[index]) > 18) {
        say('Pars du point vert.')
        return
      }
      pointer = e.pointerId
      board.setPointerCapture(pointer)
      line = document.createElementNS(board.namespaceURI, 'polyline')
      ink.append(line)
      draw(e)
    }
    board.onpointermove = draw
    board.onpointerup =
      board.onpointercancel =
      board.onlostpointercapture =
        (e) => {
          if (pointer !== e.pointerId) return
          pointer = null
          hideLens()
        }
    cue()
    say(name() + '. Pars du point vert. Suis la flèche.')
  }
  page()
  return () => life.end()
}
