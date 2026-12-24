import { store } from '../lib/store.js'
import { refresh } from '../lib/router.js'
import { say } from '../lib/speech.js'
import { icon } from './icon.js'
import { isAdvanced, levelName } from './ui.js'
import { GAMES_BY_ID } from '../games/index.js'

function levelGroup(name, sign, levels) {
  const buttons = levels.map(
    (level) =>
      `<button value="${level}" aria-label="${levelName(level)}" class="btn btn-circle ${store.practice === level ? 'btn-primary' : isAdvanced(level) ? 'btn-secondary btn-advanced' : 'btn-secondary'}">${level}</button>`,
  )
  return `<div class="level-group ${isAdvanced(levels[0]) ? 'is-advanced' : ''}" role="group" aria-label="${name}"><strong>${icon(sign)} ${name}</strong><div>${buttons.join('')}</div></div>`
}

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
      ${levelGroup('Pour commencer', 'steps', [1, 2, 3, 4, 5])}
      ${levelGroup('Avancé', 'rocket', [6, 7, 8, 9, 10])}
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
