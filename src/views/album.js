import { STICKERS } from '../data/stickers.js'
import { store } from '../lib/store.js'
import { say } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import { capitalize, nb } from '../lib/utils.js'
import { backButton, restartAnim } from '../components/ui.js'

export function renderAlbum(app) {
  const owned = new Set(store.state.stickers)
  const n = owned.size

  app.innerHTML = `
    <div class="screen">
      <header class="topbar">
        ${backButton('#/', 'Accueil')}
        <h1 class="world-heading">📒 Mes autocollants</h1>
        <span class="badge badge-xl badge-primary font-bold">${n} / ${STICKERS.length}</span>
      </header>
      <progress class="progress progress-primary h-4 w-full bg-white" value="${n}" max="${STICKERS.length}"></progress>
      ${
        n === 0
          ? '<div class="alert bg-white border-0 shadow-pop text-lg"><span>🎁</span><span>Termine une partie pour gagner ton premier autocollant !</span></div>'
          : ''
      }
      <main class="album-grid">
        ${STICKERS.map((s, i) =>
          owned.has(s.id)
            ? `<button type="button" class="sticker" data-id="${s.id}" style="--r:${((i * 37) % 15) - 7}deg; --i:${i}" aria-label="${s.n}">${s.e}</button>`
            : '<div class="sticker sticker-empty" aria-hidden="true">?</div>',
        ).join('')}
      </main>
    </div>`

  app.querySelectorAll('.sticker[data-id]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const s = STICKERS.find((x) => x.id === btn.dataset.id)
      sfx.pop()
      restartAnim(btn, 'wiggle')
      say(`${capitalize(s.n)} !`)
    }),
  )

  say(
    n === 0
      ? 'Ton album est encore vide. Joue pour gagner des autocollants !'
      : n === STICKERS.length
        ? 'Waouh ! Tu as tous les autocollants ! Tu es trop fort !'
        : `Tu as ${nb(n)} autocollant${n > 1 ? 's' : ''} ! Touche-les pour les écouter.`,
  )
}
