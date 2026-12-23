import { profileIds, profileName, activeId, selectProfile, addProfile } from '../lib/profiles.js'
import { store } from '../lib/store.js'
import { AVATARS } from './welcome.js'
import { escapeHtml } from '../lib/utils.js'
export function profiles() {
  return `<section class="card bg-white shadow-sm"><div class="card-body">
    <h2 class="card-title">Les enfants</h2>
    <p>Chaque profil a ses jeux, ses dessins et ses réglages sur cet appareil. Le changement de profil relance Pirouette.</p>
    <div class="gs-row">${profileIds()
      .map(
        (id) =>
          `<button class="btn ${id === activeId ? 'btn-secondary' : ''}" data-profile="${id}" ${id === activeId ? 'disabled' : ''}>${escapeHtml(profileName(id))} ${id === activeId ? '✓' : ''}</button>`,
      )
      .join('')}</div>
    <form class="gs-row" data-create-profile>
      <input class="input" placeholder="Prénom du nouvel enfant" maxlength="20" required>
      <button class="btn btn-primary">Créer ce profil</button>
    </form><p data-profile-error role="status"></p></div></section>`
}
export function bindProfiles(app) {
  function change(create) {
    try {
      store.save()
      if (store.trouble) throw new Error()
      selectProfile(create())
    } catch {
      app.querySelector('[data-profile-error]').textContent =
        'Impossible de sauvegarder. Vérifie le stockage de cet appareil.'
    }
  }
  app.querySelectorAll('[data-profile]').forEach((b) => (b.onclick = () => change(() => b.dataset.profile)))
  app.querySelector('[data-create-profile]').onsubmit = (e) => {
    e.preventDefault()
    const name = e.target.querySelector('input').value.trim()
    if (name) change(() => addProfile(name, AVATARS[profileIds().length % AVATARS.length][0]))
  }
}
