import { icon } from '../../components/icon.js'
import { advance, samplePath, traceStar, zoomTo } from '../../components/trace-star.js'
import { models } from '../../data/handwriting.js'
import { LETTER_NAMES } from '../../data/letters.js'
import { studioTop, lifecycle, showDone } from './common.js'
import { say } from '../../lib/speech.js'
import { calm } from '../../lib/animation.js'
import { sfx } from '../../lib/sound.js'

const labels = { lower: 'Minuscules', upper: 'Capitales', digits: 'Chiffres', fancy: 'Majuscules cursives' }
const art = (paths) => paths.map((d) => `<path d="${d}"/>`).join('')
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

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
  function page() {
    stop()
    const paths = models[group][letter]
    const chars = Object.keys(models[group])
    const guide = ['Chemin', 'Pointillés', 'Sur les lignes'][mode]
    app.innerHTML = `<main class="screen pen">
      ${studioTop(game, { title: 'Mon écriture' })}
      <div class="pen-desk">
        <div class="pen-nav">
          <button class="btn btn-circle bg-white" data-prev aria-label="Précédent">‹</button>
          <button class="btn bg-white text-2xl" data-listen-letter>${letter} ${icon('sound')}</button>
          <button class="btn btn-circle bg-white" data-next aria-label="Suivant">›</button>
          <button class="btn btn-primary rounded-full" data-pick>Choisir</button>
        </div>
        <svg class="pen-paper" viewBox="0 0 200 200" aria-label="Modèle de ${letter}">
          <path d="M-900 30H1100 M-900 60H1100 M-900 90H1100 M-900 160H1100 M-900 190H1100" stroke="#d4e4f9" fill="none"/>
          <path d="M-900 130H1100" stroke="#758fc9" stroke-width="1.6"/>
          <g fill="none" stroke-linecap="round" stroke-linejoin="round">
            <g data-model stroke="#d4c6f4" stroke-width="${mode === 0 ? 12 : 5}" stroke-dasharray="${mode === 1 ? '1 10' : 'none'}" opacity="${mode === 2 ? 0 : 1}">${art(paths)}</g>
            <g data-writing stroke="#6244bd" stroke-width="5"></g>
            <g data-show stroke="#08886a" stroke-width="5"></g>
          </g>
          <g data-start-point><circle r="6" fill="#14966e" stroke="white" stroke-width="1.5"/><path d="M9 0H19M15 -4L19 0L15 4" stroke="#12664e" stroke-width="2.5" fill="none"/></g>
        </svg>
        <div class="pen-tools">
          <button class="btn btn-secondary rounded-full" data-watch>▶ Montre-moi</button>
          <button class="btn rounded-full bg-white" data-erase>Effacer</button>
          <button class="btn rounded-full btn-secondary" data-style>${guide}</button>
          <strong data-step aria-live="polite"></strong>
        </div>
      </div>
      <dialog class="pen-dialog" aria-label="Choisir un modèle">
        <div class="gs-row">${Object.entries(labels)
          .map(
            ([id, title]) =>
              `<button class="btn rounded-full ${group === id ? 'btn-primary' : 'bg-white'}" data-alphabet="${id}" aria-pressed="${group === id}">${title}</button>`,
          )
          .join('')}
          <button class="btn btn-circle bg-white" data-close aria-label="Fermer">✕</button></div>
        <div class="pen-pick">${chars.map((c) => `<button aria-label="${c}" data-char="${c}" aria-pressed="${c === letter}"><svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${art(models[group][c])}</svg></button>`).join('')}</div>
      </dialog></main>`
    const $ = (s) => app.querySelector(s)
    const board = $('.pen-paper'),
      ink = $('[data-writing]'),
      demo = $('[data-show]'),
      marker = $('[data-start-point]')
    const picker = $('.pen-dialog')
    zoomTo(board, $('[data-model]').getBBox(), { height: 84 })
    const star = traceStar(board)
    const stepEl = $('[data-step]')
    // La place de la feuille à l'écran, mesurée au début de chaque trait : elle ne bouge pas sous le doigt.
    let matrix = null
    let toPaper = null
    function measure() {
      matrix = board.getScreenCTM() ?? matrix
      toPaper = matrix.inverse()
    }
    const strokes = [...board.querySelectorAll('[data-model] path')].map(samplePath)
    let step = 0,
      index = 0,
      pointer = null,
      line,
      done = false
    const dots = () => strokes[step]
    // Le point vert garde une taille de doigt, même quand la feuille est très agrandie.
    const zoom = () => Math.min(1, 3 / matrix.a)
    const arrow = (visible) => (marker.querySelector('path').style.display = visible ? '' : 'none')
    function cue() {
      if (pointer === null) measure()
      const pts = dots(),
        p = pts[index],
        q = pts[Math.min(index + 5, pts.length - 1)]
      const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI
      marker.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${angle}) scale(${zoom()})`)
      // Avec un modèle, l'étoile donne déjà la direction.
      arrow(mode === 2 && pts.length >= 4)
      // Pendant le tracé, l'étoile guide seule : le point vert serait sous le doigt.
      marker.style.display = pointer !== null && mode !== 2 ? 'none' : ''
      if (mode !== 2) star.place(pts, index, matrix.a)
      const text = `Trait ${step + 1}/${paths.length}`
      if (stepEl.textContent !== text) stepEl.textContent = text
    }
    function choose(c) {
      letter = c
      page()
    }
    app.querySelectorAll('[data-alphabet]').forEach(
      (b) =>
        (b.onclick = () => {
          group = b.dataset.alphabet
          choose(Object.keys(models[group])[0])
          app.querySelector('.pen-dialog').showModal()
        }),
    )
    app.querySelectorAll('[data-char]').forEach((b) => (b.onclick = () => choose(b.dataset.char)))
    $('[data-pick]').onclick = () => picker.showModal()
    $('[data-close]').onclick = () => picker.close()
    picker.onclick = (e) => {
      if (e.target === picker) picker.close()
    }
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
      star.hide()
      arrow(true)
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
            `translate(${a.x} ${a.y}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI}) scale(${zoom()})`,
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
      if (n === index && dist(pts[index], p) > 16) return
      line.points.appendItem(p)
      index = n
      cue()
      if (index === pts.length - 1 || (index > 0 && index >= pts.length - 3) || pts.length === 2) {
        pointer = null
        line.replaceWith(board.querySelectorAll('[data-model] path')[step].cloneNode())
        if (++step < paths.length) {
          index = 0
          cue()
          sfx.pop()
          say('Lève ton doigt. Repars du point vert.')
        } else {
          done = true
          marker.style.display = 'none'
          star.hide()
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
          cue()
        }
    // Tablette tournée : la feuille change de taille, l'étoile garde la sienne.
    new ResizeObserver(() => {
      measure()
      if (!done && !demo.childElementCount) cue()
    }).observe(board)
    cue()
    say(name() + '. Pars du point vert et attrape l’étoile !')
  }
  page()
  return () => life.end()
}
