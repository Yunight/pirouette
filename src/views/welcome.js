// Premier lancement : l'enfant choisit son animal, seul. Le prénom s'écrit dans l'espace parents.
import { store } from '../lib/store.js'
import { say } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import { bindMascot, mascotSvg } from '../components/mascot.js'

export const AVATARS = [
  ['🦊', 'le renard'], ['🐼', 'le panda'], ['🐰', 'le lapin'], ['🐯', 'le tigre'],
  ['🦁', 'le lion'], ['🐸', 'la grenouille'], ['🐨', 'le koala'], ['🐧', 'le pingouin'],
  ['🦄', 'la licorne'], ['🐶', 'le chien'], ['🐱', 'le chat'], ['🦖', 'le dinosaure'],
]

export function avatarGrid(selected) {
  return `<div class="avatar-grid" role="radiogroup" aria-label="Choisis ton animal">${AVATARS.map(
    ([e, label]) =>
      `<button type="button" class="avatar-choice ${e === selected ? 'selected' : ''}" data-avatar="${e}" role="radio" aria-checked="${e === selected}" aria-label="${label}">${e}</button>`,
  ).join('')}</div>`
}

export function bindAvatarGrid(root, onPick) {
  root.querySelectorAll('[data-avatar]').forEach((btn) =>
    btn.addEventListener('click', () => {
      root.querySelectorAll('[data-avatar]').forEach((b) => {
        b.classList.toggle('selected', b === btn)
        b.setAttribute('aria-checked', String(b === btn))
      })
      sfx.pop()
      const label = AVATARS.find(([e]) => e === btn.dataset.avatar)[1]
      say(`Tu as choisi ${label} !`)
      onPick(btn.dataset.avatar)
    }),
  )
}

export function renderWelcome(app) {
  let avatar = store.state.profile.avatar

  app.innerHTML = `
    <div class="screen welcome">
      <div class="welcome-card pop-in">
        <div class="welcome-who">
          <div class="mascot-wrap w-32">${mascotSvg()}</div>
          <h1 class="text-3xl font-bold text-info text-balance">Bonjour ! Je suis Pirouette</h1>
        </div>
        <div class="welcome-pet">
          <p class="welcome-label">Choisis ton animal :</p>
          ${avatarGrid(avatar)}
        </div>
        <div class="welcome-go">
          <button type="button" class="btn btn-primary btn-xl rounded-full shadow-pop w-full" data-go>C'est parti ! 🚀</button>
        </div>
      </div>
    </div>`

  bindAvatarGrid(app, (a) => (avatar = a))

  app.querySelector('[data-go]').addEventListener('click', () => {
    store.updateProfile({ avatar, skipped: true })
    sfx.correct()
    location.hash = '#/'
  })

  const owl = bindMascot(app.querySelector('.mascot-wrap'))
  say('Bonjour ! Je suis Pirouette, la petite chouette. Choisis ton animal !')
  return () => owl.destroy()
}
