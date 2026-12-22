import { store } from '../lib/store.js'
import { backButton, starsBadge } from '../components/ui.js'
import { mascotSvg } from '../components/mascot.js'
import { bounce } from '../lib/animation.js'
import { say } from '../lib/speech.js'
const rooms = ['🛏️ Chambre', '🌷 Jardin', '🍎 Cuisine', '🎨 Atelier', '📚 Bibliothèque', '🌙 Observatoire']
const items = ['🪴', '🧸', '🪑', '🛏️', '🌳', '🍰', '🎨', '📚', '🔭', '🪐', '⛲', '🏰']
export function renderHouse(app) {
  const { settings, stars } = store.state
  const layouts = settings.rooms ?? {}
  let room = 0,
    item = 0
  function paint() {
    const cells = layouts[room] ?? []
    app.innerHTML = `<main class="screen text-center"><header class="topbar">${backButton('#/', 'Accueil')}<h1 class="text-xl font-bold">Ma maison</h1>${starsBadge(stars)}</header>
 <div class="gs-row">${rooms.map((r, i) => `<button class="btn ${room === i ? 'btn-secondary' : ''}" data-room="${i}">${r}</button>`).join('')}</div>
 <div class="room-board" style="--wall:${['#fbe4fa', '#bbede5', '#ffefbc', '#ffdaca', '#e6dbff', '#a2b9ec'][room]}">${Array.from({ length: 9 }, (_, i) => (i === 4 ? `<div>${mascotSvg()}</div>` : `<button data-cell="${i}" aria-label="Place ${i + 1}">${items[cells[i]] ?? '＋'}</button>`)).join('')}</div>
 <p>Choisis un objet, puis touche sa place.</p>
 <div class="gs-row">${[...items, '🧽']
   .map((x, i) => {
     const need = i === items.length ? 0 : Math.max(0, i - 5) * 5
     return `<button class="btn text-xl ${item === i ? 'btn-primary' : ''}" data-item="${i}" ${stars < need ? 'disabled' : ''}>${x}${stars < need ? ` 🔒 ${need}⭐` : ''}</button>`
   })
   .join('')}</div>
 <h2 class="font-bold">J’habille Pirouette</h2><div class="gs-row">${['Sans chapeau', '👑', '🧢', '🧙'].map((x, i) => `<button class="btn text-xl ${(settings.hat ?? 0) === i ? 'btn-secondary' : ''}" data-hat="${i}">${x}</button>`).join('')}</div></main>`
    function bind(key, fn) {
      app.querySelectorAll(`[data-${key}]`).forEach(
        (b) =>
          (b.onclick = () => {
            fn(+b.dataset[key])
            paint()
            const el = app.querySelector(`[data-${key}="${b.dataset[key]}"]`)
            el.focus({ preventScroll: true })
            bounce(key === 'hat' ? app.querySelector('.mascot') : el)
          }),
      )
    }
    bind('room', (i) => (room = i))
    bind('item', (i) => (item = i))
    bind('hat', (hat) => store.updateSettings({ hat }))
    bind('cell', (i) => {
      cells[i] = item
      layouts[room] = cells
      store.updateSettings({ rooms: layouts })
    })
  }
  paint()
  say('Choisis une pièce, puis un objet. Touche une place pour le poser. Avec l’éponge, tu peux l’enlever.')
}
