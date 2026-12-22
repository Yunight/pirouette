import { store } from '../lib/store.js'
import { refresh } from '../lib/router.js'
import { say } from '../lib/speech.js'
import { GAMES_BY_ID } from '../games/index.js'

export function installLevels(root) {
  window.addEventListener('hashchange', () => {
    store.practice = null
    store.mode = null
  })
  root.addEventListener('click', (e) => {
    if (!e.target.closest('.level-chip')) return
    const id = location.hash.split('/').pop()
    const game = GAMES_BY_ID[id]
    if (!game?.levels) return
    const g = store.game(id)
    const dialog = document.createElement('dialog')
    dialog.className = 'modal'
    dialog.innerHTML = `<form method="dialog" class="modal-box text-center">
      <h2 class="text-2xl font-bold">Choisis ton niveau</h2>
      <div class="gs-row my-2"><button class="btn btn-secondary" value="learn">🌱 J’apprends</button>
      <button class="btn btn-secondary" value="challenge">🏆 Défi</button></div>
      <p>Entraînement · Record ${g.best ?? g.level} ⭐</p>
      ${['🌱 Découverte', '🌿 Entraînement', '🌳 Progression', '⭐ Maîtrise', '🚀 Défi']
        .map(
          (name, i) =>
            `<div class="practice-row"><strong>${name}</strong>${[1, 2]
              .map((n) => {
                const level = i * 2 + n
                return `<button value="${level}" aria-label="Niveau ${level}" class="btn btn-circle ${store.practice === level ? 'btn-primary' : 'btn-secondary'}">${level}</button>`
              })
              .join('')}</div>`,
        )
        .join('')}
      <p class="text-sm">Changer de niveau relance la partie.</p>
      <button value="auto" class="btn btn-primary my-2">Mode auto · ${g.level}</button>
      <button value="" class="btn btn-ghost">Retour</button></form>`
    root.append(dialog)
    dialog.querySelectorAll('button[value]').forEach((b) => {
      if (Number(b.value)) b.setAttribute('title', game.levelInfo[Number(b.value) - 1])
    })
    dialog.onclose = () => {
      if (!dialog.isConnected) return
      dialog.remove()
      if (!dialog.returnValue) return
      const value = dialog.returnValue
      store.mode = value === 'auto' ? null : Number(value) ? 'practice' : value
      store.practice =
        store.mode === 'learn'
          ? Math.max(1, g.level - 1)
          : store.mode === 'challenge'
            ? Math.min(10, g.level + 1)
            : Number(value) || null
      refresh()
    }
    dialog.showModal()
    say('Choisis un nombre pour t’entraîner. Tu peux aussi revenir au mode automatique.')
  })
}
