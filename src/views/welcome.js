// Premier lancement : on demande le prénom (un adulte aide) et on choisit son animal.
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
    <div class="screen welcome justify-center">
      <div class="card bg-white shadow-xl rounded-[2.5rem] w-full max-w-xl mx-auto pop-in">
        <div class="card-body items-center text-center gap-4">
          <div class="mascot-wrap w-32">${mascotSvg()}</div>
          <h1 class="text-3xl font-bold text-info">Bonjour ! Je suis Pirouette</h1>
          <label class="w-full">
            <span class="block text-lg font-semibold mb-2">Comment tu t'appelles ?</span>
            <input class="input input-xl w-full text-center rounded-full font-bold" maxlength="20" placeholder="Ton prénom" autocomplete="off" data-name value="" />
          </label>
          <p class="text-lg font-semibold">Choisis ton animal :</p>
          ${avatarGrid(avatar)}
          <button type="button" class="btn btn-primary btn-xl rounded-full shadow-pop w-full mt-2" data-go>C'est parti ! 🚀</button>
          <button type="button" class="btn btn-ghost" data-skip>Plus tard</button>
        </div>
      </div>
    </div>`

  const input = app.querySelector('[data-name]')
  input.value = store.state.profile.name
  bindAvatarGrid(app, (a) => (avatar = a))

  app.querySelector('[data-go]').addEventListener('click', () => {
    store.updateProfile({ name: input.value.trim(), avatar, skipped: true })
    sfx.correct()
    location.hash = '#/'
  })
  app.querySelector('[data-skip]').addEventListener('click', () => {
    store.updateProfile({ skipped: true, avatar })
    location.hash = '#/'
  })

  const owl = bindMascot(app.querySelector('.mascot-wrap'))
  say("Bonjour ! Je suis Pirouette, la petite chouette. Avec l'aide d'un grand, écris ton prénom. Puis, choisis ton animal !")
  return () => owl.destroy()
}
