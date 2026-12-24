// Mon décor : on choisit un paysage, on y pose des personnages et des objets, puis on raconte son histoire.
import { say } from '../../lib/speech.js'
import { sfx } from '../../lib/sound.js'
import { loadDrawing, saveDrawing } from '../../lib/strokes.js'
import { icon } from '../../components/icon.js'
import { lifecycle, showDone, studioTop } from './common.js'
import './creations.css'

const svg = (inner) => `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`
/** Les paysages : leur nom, leur fond, et ce qu'on peut y poser. */
export const PLACES = [
  {
    id: 'pre', name: 'La campagne', emoji: '🌳',
    art: svg('<rect width="160" height="100" fill="#bfe8ff"/><circle cx="136" cy="17" r="9" fill="#ffd84d"/><path d="M0 62Q40 40 82 58T160 50V100H0Z" fill="#a9dd8c"/><path d="M0 76Q50 58 100 74T160 70V100H0Z" fill="#86c96a"/><path d="M70 100Q74 84 92 78T112 64" fill="none" stroke="#f1dca8" stroke-width="7" stroke-linecap="round"/>'),
    items: ['🐄', '🐑', '🐖', '🐔', '🐎', '🐰', '🚜', '🌳', '🌻', '🏠', '👩‍🌾', '🦋'],
  },
  {
    id: 'mer', name: 'La mer', emoji: '🐠',
    art: svg('<rect width="160" height="100" fill="#8fd6f7"/><path d="M0 0H160V24Q140 30 120 24T80 24 40 24 0 24Z" fill="#c8efff"/><path d="M0 82Q40 72 84 82T160 80V100H0Z" fill="#f6dca2"/><path d="M18 84Q12 70 19 60M24 84Q30 72 25 64M140 82Q134 68 142 58M146 82Q153 72 148 62" fill="none" stroke="#4fb58a" stroke-width="4" stroke-linecap="round"/>'),
    items: ['🐠', '🐙', '🐬', '🐋', '🦀', '🦈', '🪼', '🐢', '⛵', '🐚', '🧜', '⚓'],
  },
  {
    id: 'espace', name: 'L’espace', emoji: '🚀',
    art: svg(`<rect width="160" height="100" fill="#2c2560"/>${[[12, 14], [34, 30], [58, 10], [84, 24], [108, 9], [150, 36], [22, 56], [70, 46], [126, 58], [96, 40]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * 0.5}" fill="#fff3bf"/>`).join('')}<circle cx="136" cy="20" r="10" fill="#f2a65a"/><path d="M0 84Q40 68 84 80T160 76V100H0Z" fill="#a99ed8"/><ellipse cx="40" cy="88" rx="12" ry="3" fill="#8f83c4"/><ellipse cx="112" cy="90" rx="16" ry="3.5" fill="#8f83c4"/>`),
    items: ['🚀', '🛸', '👩‍🚀', '🪐', '🌍', '🌙', '⭐', '🤖', '🔭', '🌠', '☀️', '🐱'],
  },
  {
    id: 'neige', name: 'La montagne', emoji: '⛄',
    art: svg('<rect width="160" height="100" fill="#cfe9fb"/><path d="M-6 78 38 20 78 74 108 34 168 82V100H-6Z" fill="#9db8dc"/><path d="M38 20 25 37 34 34 40 41 47 35 51 38ZM108 34 97 48 105 46 111 52 122 46Z" fill="#fff"/><path d="M0 76Q44 62 88 76T160 72V100H0Z" fill="#fff"/><path d="M0 90Q60 80 160 90V100H0Z" fill="#e6f2fc"/>'),
    items: ['⛄', '🌲', '🛷', '⛷️', '🐻', '🦌', '🦊', '🏠', '🐧', '❄️', '🚠', '🎁'],
  },
]
const MOST = 40 // au-delà, on ne voit plus le paysage

export function renderDecor(app, game) {
  const life = lifecycle()
  // [ { place }, { e, x, y, s, f } … ] : le paysage d'abord, puis les objets, du plus loin au plus près.
  const saved = loadDrawing(game.id)
  let place = PLACES.find((p) => p.id === saved[0]?.place) ?? PLACES[0]
  let items = saved.slice(1).filter((o) => typeof o?.e === 'string' && [o.x, o.y, o.s].every(Number.isFinite) && PLACES.some((p) => p.items.includes(o.e)))
  let picked = null

  app.innerHTML = `
    <div class="screen studio drawing-screen decor-screen">
      ${studioTop(game, { right: `<button type="button" class="btn btn-circle btn-lg bg-white border-0 shadow-pop text-2xl text-secondary" data-clear aria-label="Tout enlever">${icon('trash')}</button>` })}
      <div class="drawing-layout">
        <div class="paper decor" data-scene></div>
        <div class="palette decor-tools" aria-label="Outils">
          <div class="tool-row decor-places">${PLACES.map((p) => `<button type="button" class="stamp-btn" data-place="${p.id}" aria-label="${p.name}">${p.emoji}</button>`).join('')}</div>
          <div class="decor-items" data-items></div>
          <div class="tool-row decor-change" data-change>
            <button type="button" class="stamp-btn" data-act="small" aria-label="Plus petit">${icon('minus')}</button>
            <button type="button" class="stamp-btn" data-act="big" aria-label="Plus grand">${icon('plus')}</button>
            <button type="button" class="stamp-btn" data-act="flip" aria-label="Retourner">${icon('flip')}</button>
            <button type="button" class="stamp-btn" data-act="remove" aria-label="Enlever">${icon('eraser')}</button>
          </div>
          <button type="button" class="btn btn-success btn-lg rounded-full shadow-pop palette-done" data-finish>${icon('check')} J'ai fini</button>
        </div>
      </div>
    </div>`
  const scene = app.querySelector('[data-scene]')
  const change = app.querySelector('[data-change]')

  const save = () => saveDrawing([{ place: place.id }, ...items], game.id)
  const pose = (el, o) => {
    el.style.left = `${o.x * 100}%`
    el.style.top = `${o.y * 100}%`
    el.style.setProperty('--s', o.s)
    el.classList.toggle('is-flipped', !!o.f)
  }
  function select(o) {
    picked = o
    scene.querySelectorAll('.decor-item').forEach((el, i) => el.classList.toggle('is-picked', items[i] === o))
    change.querySelectorAll('button').forEach((b) => (b.disabled = !o))
  }
  function draw() {
    scene.innerHTML = place.art + items.map((o) => `<span class="decor-item"><i>${o.e}</i></span>`).join('')
    scene.querySelectorAll('.decor-item').forEach((el, i) => pose(el, items[i]))
    select(items.includes(picked) ? picked : null)
  }
  function choose(next) {
    place = next
    app.querySelectorAll('[data-place]').forEach((b) => b.classList.toggle('is-on', b.dataset.place === place.id))
    app.querySelector('[data-items]').innerHTML = place.items.map((e) => `<button type="button" class="stamp-btn" data-add="${e}" aria-label="Ajouter">${e}</button>`).join('')
    draw()
  }

  app.addEventListener('click', onTool)
  life.onEnd(() => app.removeEventListener('click', onTool))
  function onTool(e) {
    const button = e.target.closest('[data-place], [data-add], [data-act]')
    if (!button || !life.alive()) return
    const { place: id, add, act } = button.dataset
    if (id) {
      sfx.tap()
      choose(PLACES.find((p) => p.id === id))
      say(`${place.name}.`)
    } else if (add) {
      if (items.length >= MOST) return say('Il y a beaucoup de monde ! Enlève quelque chose d’abord.')
      sfx.pop()
      // Chaque objet arrive un peu à côté du précédent : on voit qu'il y en a un de plus.
      const n = items.length
      const o = { e: add, x: 0.2 + ((n * 0.23) % 0.62), y: 0.55 + ((n * 0.17) % 0.3), s: 1, f: 0 }
      items.push(o)
      picked = o
      draw()
    } else if (picked) {
      sfx.tap()
      if (act === 'remove') items = items.filter((o) => o !== picked)
      if (act === 'flip') picked.f = picked.f ? 0 : 1
      if (act === 'big') picked.s = Math.min(2.6, picked.s * 1.25)
      if (act === 'small') picked.s = Math.max(0.6, picked.s / 1.25)
      draw()
    }
    save()
  }

  // Glisser un objet ; le toucher le choisit et le passe devant les autres.
  let drag = null
  scene.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    const el = e.target.closest('.decor-item')
    if (!el) return select(null)
    const o = items[[...scene.querySelectorAll('.decor-item')].indexOf(el)]
    items = [...items.filter((x) => x !== o), o]
    scene.append(el)
    select(o)
    const r = scene.getBoundingClientRect()
    drag = { o, el, id: e.pointerId, dx: (e.clientX - r.left) / r.width - o.x, dy: (e.clientY - r.top) / r.height - o.y }
    scene.setPointerCapture?.(e.pointerId)
    sfx.tap()
  })
  scene.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return
    const r = scene.getBoundingClientRect()
    const inside = (v) => Math.round(Math.min(0.96, Math.max(0.04, v)) * 1000) / 1000
    drag.o.x = inside((e.clientX - r.left) / r.width - drag.dx)
    drag.o.y = inside((e.clientY - r.top) / r.height - drag.dy)
    pose(drag.el, drag.o)
  })
  const drop = (e) => {
    if (drag?.id !== e.pointerId) return
    drag = null
    save()
  }
  scene.addEventListener('pointerup', drop)
  scene.addEventListener('pointercancel', drop)

  const empty = () => {
    items = []
    draw()
    save()
  }
  app.querySelector('[data-clear]').addEventListener('click', () => {
    if (!items.length) return
    sfx.unpop()
    empty()
  })
  app.querySelector('[data-finish]').addEventListener('click', () => {
    sfx.tap()
    if (items.length < 3) return say('Pose encore quelques dessins dans ton paysage.')
    select(null)
    showDone(app, game, life, {
      title: 'Magnifique !',
      text: 'Raconte ton histoire !',
      speech: 'Magnifique ! Maintenant, raconte ton histoire : qui est là, et que se passe-t-il ?',
      again: empty,
      againLabel: `${icon('replay')} Nouveau décor`,
    })
  })

  choose(place)
  say('Choisis un paysage, puis touche les dessins pour les poser. Tu peux les déplacer avec ton doigt.')
  return () => life.end()
}
