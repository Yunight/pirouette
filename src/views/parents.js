import {carnet,bindCarnet} from './carnet.js'
import { profiles,bindProfiles } from './profiles.js'
import { syncMotion } from '../lib/animation.js'
import { bilan } from './bilan.js'
import { exportProgress, importProgress } from '../lib/backup.js'
// Espace parents : réglages, progression par compétence, liens avec le programme.
import { GAMES, WORLDS, gamesOf } from '../games/index.js'
import { STICKERS } from '../data/stickers.js'
import { POKEMON } from '../data/pokemon.js'
import { store } from '../lib/store.js'
import { englishVoice, chineseVoice, currentVoice, frenchVoices, hasNaturalVoice, say, sayEn, setVoice, speechAvailable, voiceQuality } from '../lib/speech.js'
import { EN_HELLO } from '../games/anglais.js'
import { sayZh } from '../lib/zh.js'
import { ZH_HELLO } from '../data/chinese.js'
import { escapeHtml } from '../lib/utils.js'
import { lockParents, parentsUnlocked } from '../lib/gate.js'
import { renderParentsAccess } from './parents-access.js'
import { avatarGrid, bindAvatarGrid } from './welcome.js'
import { icon } from '../components/icon.js'

function ago(ts) {
  if (!ts) return '—'
  const days = Math.floor((Date.now() - ts) / 86400000)
  if (days <= 0) return "aujourd'hui"
  if (days === 1) return 'hier'
  return `il y a ${days} jours`
}

function levelSelect(g, s) {
  const options = g.levelInfo.map((info, i) => `<option value="${i + 1}" ${s.level === i + 1 ? 'selected' : ''}>${i + 1} · ${info}</option>`)
  return `<select class="select select-sm w-60" data-level="${g.id}" aria-label="Niveau : ${g.title}">
    <optgroup label="Pour commencer">${options.slice(0, 5).join('')}</optgroup>
    <optgroup label="Avancé">${options.slice(5).join('')}</optgroup>
  </select>`
}

function gameRows(worldId) {
  return gamesOf(worldId)
    .map((g) => {
      if (g.studio && !g.explore) {
        const s = store.game(g.id)
        return `<tr>
          <td><div class="font-bold">${g.icon} ${g.title}</div><div class="text-sm opacity-70">${g.skill}</div></td>
          <td>${g.levels ? levelSelect(g, s) : '<span class="text-sm opacity-70">Activité libre</span>'}</td>
          <td class="text-sm">${s.rounds ? `Terminée ${s.rounds} fois` : '<span class="opacity-60">Pas encore terminée</span>'}</td>
          <td class="text-sm whitespace-nowrap">${ago(s.last)}</td>
        </tr>`
      }
      if (g.explore) {
        return `<tr>
          <td><div class="font-bold">${g.icon} ${g.title}</div><div class="text-sm opacity-70">${g.skill}</div></td>
          <td colspan="2" class="text-sm opacity-70">Mode découverte, sans score</td>
          <td class="text-sm whitespace-nowrap">${ago(store.game(g.id).last)}</td>
        </tr>`
      }
      const s = store.game(g.id)
      const rate = s.played ? Math.round((s.firstTry / s.played) * 100) : null
      return `<tr>
        <td>
          <div class="font-bold">${g.iconIsText ? '' : g.icon} ${g.title}</div>
          <div class="text-sm opacity-70">${g.skill}</div>
        </td>
        <td>${levelSelect(g, s)}</td>
        <td class="min-w-36">
          ${
            rate === null
              ? '<span class="opacity-60 text-sm">Pas encore joué</span>'
              : `<div class="flex items-center gap-2"><progress class="progress ${rate >= 70 ? 'progress-success' : rate >= 40 ? 'progress-warning' : 'progress-error'} w-20" value="${rate}" max="100"></progress><span class="font-bold">${rate}%</span></div>
                 <div class="text-xs opacity-70">${s.played} question${s.played > 1 ? 's' : ''}</div>`
          }
        </td>
        <td class="text-sm whitespace-nowrap">${ago(s.last)}</td>
      </tr>`
    })
    .join('')
}

// Nom lisible d'une voix, avec ✨ pour les voix naturelles (neuronales).
function voiceLabel(v) {
  const name = escapeHtml(v.name.replace(/\s*-\s*French.*$|\s*\(.*\)\s*$/i, '').replace(/^Microsoft /, '').replace(/ Online$/, ''))
  const q = voiceQuality(v)
  return q === 'natural' ? `✨ ${name} (naturelle)` : q === 'robotic' ? `${name} (robotique)` : name
}

// Où trouver une voix chinoise (mandarin), selon l'appareil.
function chineseVoiceTip() {
  const ua = navigator.userAgent
  if (/iPhone|iPad|Macintosh/.test(ua) && !/Windows/.test(ua))
    return 'Réglages › Accessibilité › Contenu énoncé › Voix › Chinois (Chine continentale), puis téléchargez une voix (par exemple Tingting). Rouvrez ensuite Pirouette.'
  if (/Android/.test(ua)) return 'Paramètres › Synthèse vocale › moteur Google › Installer les données vocales › Chinois (mandarin).'
  if (/Windows/.test(ua) && !/Edg\//.test(ua))
    return 'Ouvrez Pirouette dans Microsoft Edge : il propose une voix chinoise naturelle (Xiaoxiao), avec internet. Ou : Paramètres › Heure et langue › Voix › Ajouter des voix › Chinois.'
  return "Ajoutez une voix chinoise (mandarin) dans les réglages de synthèse vocale de l'appareil."
}

// Avec la voix de l'appareil : ce qui dira le chinois et l'anglais.
function deviceVoicesTip() {
  const zh = chineseVoice()
  return `<p class="text-base-content"><span class="font-semibold">Voix chinoise</span> (monde du chinois) :
      ${zh ? `${escapeHtml(zh.name.replace(/^Microsoft /, ''))} ${voiceQuality(zh) === 'natural' ? '✨' : ''}` : '<span class="text-warning-content font-semibold">aucune sur cet appareil</span>'}</p>
    ${zh ? '' : `<div role="alert" class="alert alert-warning alert-soft text-sm items-start">${icon('lantern', 'text-xl shrink-0')}<span>Sans voix chinoise, Pirouette lit une prononciation approchée avec la voix française. Pour la vraie prononciation : ${chineseVoiceTip()}</span></div>`}
    <p>Voix anglaise · ${englishVoice() ? escapeHtml(englishVoice().name) : 'aucune sur cet appareil : Pirouette dit le mot en français.'}</p>`
}

// Où trouver une voix plus fluide, selon l'appareil.
function naturalVoiceTip() {
  const ua = navigator.userAgent
  const isEdge = /Edg\//.test(ua)
  if (/iPhone|iPad|Macintosh/.test(ua) && !/Windows/.test(ua))
    return "Pour une voix plus fluide : Réglages › Accessibilité › Contenu énoncé › Voix › Français, puis téléchargez une voix « améliorée » (par exemple Amélie). Rouvrez ensuite Pirouette."
  if (/Android/.test(ua))
    return 'Pour une voix plus fluide : Paramètres › Synthèse vocale › moteur Google, puis installez la voix française en qualité élevée.'
  if (/Windows/.test(ua) && !isEdge)
    return "Les voix de cet ordinateur sont un peu robotiques. Pour une voix bien plus fluide, ouvrez Pirouette dans Microsoft Edge : il propose des voix naturelles (Denise, Henri…), avec une connexion internet."
  return 'Les voix de cet appareil sont un peu robotiques. Microsoft Edge et Google Chrome proposent des voix plus naturelles, avec une connexion internet.'
}

const TROUBLES = {
  stockage:
    'La progression ne s’enregistre plus sur cet appareil : les étoiles gagnées seront perdues à la fermeture. Sa mémoire est peut-être pleine, ou la navigation est privée.',
  illisible: 'La sauvegarde de cet appareil était abîmée : Pirouette est reparti de zéro. L’ancienne sauvegarde est mise de côté dans le navigateur.',
}

export function renderParents(app) {
  if (!parentsUnlocked()) {
    renderParentsAccess(app, () => renderParents(app))
    return lockParents
  }
  store.save() // pour savoir si la tablette enregistre encore
  const st = store.state
  const scored = GAMES.filter((g) => !g.explore && !g.studio)
  const totals = scored.reduce(
    (acc, g) => {
      const s = store.game(g.id)
      acc.played += s.played
      acc.firstTry += s.firstTry
      acc.rounds += s.rounds
      return acc
    },
    { played: 0, firstTry: 0, rounds: 0 },
  )
  const globalRate = totals.played ? Math.round((totals.firstTry / totals.played) * 100) : 0
  const voices = frenchVoices()
  const chosen = currentVoice()

  app.innerHTML = `
    <div class="screen parents gap-5">
      <header class="topbar">
        <a href="#/" class="btn btn-circle btn-lg bg-white border-0 shadow-pop text-2xl text-secondary" aria-label="Retour à l'accueil">${icon('back')}</a>
        <h1 class="world-heading">${icon('gear', 'text-neutral')} Espace parents</h1>
        <span></span>
      </header>
      ${TROUBLES[store.trouble] ? `<div role="alert" class="alert alert-warning border-0 shadow-sm">${TROUBLES[store.trouble]}</div>` : ''}
      ${profiles()}
      ${carnet(st)}
      ${bilan(st.games)}

      <div role="alert" class="alert bg-white border-0 shadow-sm items-start">
        ${icon('bulb', 'text-3xl text-accent shrink-0')}
        <div>
          <p class="font-bold">Pirouette s'inspire du programme de l'école maternelle (cycle 1, grande section).</p>
          <p class="text-sm">Toutes les consignes sont dites à voix haute : votre enfant n'a pas besoin de savoir lire.
          Le niveau de chaque jeu s'adapte tout seul (il monte après 4 bonnes réponses sur 5 du premier coup).
          Les niveaux 1 à 5 suivent le programme de grande section. Les niveaux 6 à 10 sont classés « Avancé » : votre enfant peut y aller s'il en a envie.
          Conseil : de courtes séances de 10 à 15 minutes, si possible à côté de lui. Redites les lettres, comptez sur vos doigts, félicitez ses efforts.</p>
          <p class="text-sm mt-1">${icon('palette', 'text-pink-500')} L'atelier (coloriage, puzzle, mémory, relie les points, dessin) travaille la motricité fine, l'observation et la suite des nombres.
          ${icon('lantern', 'text-error')} Le monde du chinois fait découvrir une langue étrangère par l'oreille : compter jusqu'à 20 et dix couleurs en mandarin.</p>
          <p class="text-sm mt-1">${icon('tablet', 'text-secondary')} Sur tablette : ajoutez Pirouette à l'écran d'accueil (Safari : Partager › Sur l'écran d'accueil ; Chrome : ⋮ › Installer l'application).
          Elle s'ouvre alors en plein écran et marche même sans internet. Sur iPad, l'Accès guidé (Réglages › Accessibilité) garde votre enfant dans l'appli.</p>
        </div>
      </div>

      <div class="stats stats-vertical sm:stats-horizontal bg-white shadow-sm w-full">
        <div class="stat"><div class="stat-figure text-4xl text-accent">${icon('star')}</div><div class="stat-title">Étoiles</div><div class="stat-value text-accent-content">${st.stars}</div></div>
        <div class="stat"><div class="stat-figure text-4xl text-primary">${icon('sticker')}</div><div class="stat-title">Autocollants</div><div class="stat-value">${st.stickers.length}<span class="text-lg opacity-60"> / ${STICKERS.length}</span></div><div class="stat-desc">${(st.pokemon ?? []).length} / ${POKEMON.length} Pokémon (sans-faute)</div></div>
        <div class="stat"><div class="stat-figure text-4xl text-info">${icon('controller')}</div><div class="stat-title">Parties terminées</div><div class="stat-value">${totals.rounds}</div></div>
        <div class="stat"><div class="stat-figure text-4xl text-error">${icon('target')}</div><div class="stat-title">Réussite du 1er coup</div><div class="stat-value">${globalRate}%</div><div class="stat-desc">${totals.played} questions</div></div>
      </div>

      <div class="grid md:grid-cols-2 gap-5">
        <section class="card bg-white shadow-sm">
          <div class="card-body">
            <h2 class="card-title">${icon('user', 'text-info')} Profil</h2>
            <fieldset class="fieldset">
              <legend class="fieldset-legend">Prénom de l'enfant</legend>
              <input class="input w-full" maxlength="20" data-name value="${escapeHtml(st.profile.name)}" placeholder="Prénom" />
            </fieldset>
            <fieldset class="fieldset">
              <legend class="fieldset-legend">Animal</legend>
              ${avatarGrid(st.profile.avatar)}
            </fieldset>
          </div>
        </section>

        <section class="card bg-white shadow-sm">
          <div class="card-body gap-3">
            <h2 class="card-title">${icon('sound', 'text-secondary')} Voix, sons et animations</h2>
            <label class="fieldset">
              <span class="fieldset-legend">Animations</span>
              <select class="select w-full" data-motion-mode>
                <option value="calm">Calme · mouvements réduits</option>
                <option value="normal">Normal · réactions douces</option>
                <option value="lively">Animé · gestes et fêtes</option>
              </select>
              <span>La réduction des animations de l’appareil reste prioritaire.</span>
            </label>
            <label class="label justify-between w-full text-base-content">
              <span>Voix de Pirouette</span>
              <input type="checkbox" class="toggle toggle-primary" data-set="voice" ${st.settings.voice ? 'checked' : ''} />
            </label>
            <label class="fieldset">
              <span class="fieldset-legend">Qui parle ?</span>
              <select class="select w-full" data-recorded>
                <option value="on">Maîtresse · voix enregistrée</option>
                <option value="off">Voix de l’appareil</option>
              </select>
              <span>La Maîtresse parle dans tous les jeux et tous les écrans. Les mots chinois et anglais ont chacun leur voix enregistrée.</span>
            </label>
            <label class="label justify-between w-full text-base-content">
              <span>Bruitages</span>
              <input type="checkbox" class="toggle toggle-primary" data-set="sound" ${st.settings.sound ? 'checked' : ''} />
            </label>
            <fieldset class="fieldset">
              <legend class="fieldset-legend">Vitesse de la voix</legend>
              <input type="range" min="0.6" max="1.2" step="0.05" value="${st.settings.rate}" class="range range-primary range-sm" data-rate />
              <div class="flex justify-between text-xs opacity-70"><span>🐢 Lente</span><span>🐇 Rapide</span></div>
            </fieldset>
            ${
              voices.length
                ? `<fieldset class="fieldset">
                    <legend class="fieldset-legend">Voix française</legend>
                    <select class="select w-full" data-voice>
                      ${voices.map((v) => `<option value="${escapeHtml(v.voiceURI)}" ${chosen?.voiceURI === v.voiceURI ? 'selected' : ''}>${voiceLabel(v)}</option>`).join('')}
                    </select>
                    <p class="label whitespace-normal">✨ = voix naturelle, la plus fluide. Les voix sont classées de la plus agréable à la moins agréable.</p>
                  </fieldset>
                  ${hasNaturalVoice() ? '' : `<div role="alert" class="alert alert-info alert-soft text-sm items-start">${icon('chat', 'text-xl shrink-0')}<span>${naturalVoiceTip()}</span></div>`}`
                : `<div role="alert" class="alert alert-warning text-sm">
                    <span>${speechAvailable() ? "Aucune voix française trouvée sur cet appareil. Sur iPad : Réglages › Accessibilité › Contenu énoncé › Voix. Sur Windows : Paramètres › Heure et langue › Voix. Sur Android : Paramètres › Synthèse vocale." : "Ce navigateur ne sait pas parler. Essayez Chrome, Edge ou Safari."}</span>
                  </div>`
            }
            <button type="button" class="btn btn-secondary" data-test>${icon('play')} Tester la voix</button>
            <div class="divider my-0"></div>
            ${st.settings.recordedVoice ? '' : deviceVoicesTip()}
            <button type="button" class="btn btn-outline btn-secondary" data-test-zh>${icon('play')} Tester le chinois (你好)</button>
            <button type="button" class="btn btn-outline btn-secondary" data-test-en>${icon('play')} Tester l’anglais</button>
          </div>
        </section>
      </div>

      ${Object.values(WORLDS)
        .map(
          (w) => `
        <section class="card bg-white shadow-sm">
          <div class="card-body">
            <h2 class="card-title"><span class="world-pill ${w.css}">${w.big}</span> ${w.title} ${w.subtitle}</h2>
            <div class="overflow-x-auto">
              <table class="table">
                <thead><tr><th>${w.id === 'atelier' ? 'Activité' : 'Jeu'} et compétence travaillée</th><th>Niveau</th><th>${w.id === 'atelier' ? 'Activités terminées' : 'Réussite du 1er coup'}</th><th>Dernière fois</th></tr></thead>
                <tbody>${gameRows(w.id)}</tbody>
              </table>
            </div>
          </div>
        </section>`,
        )
        .join('')}

      <section class="card bg-white shadow-sm">
        <div class="card-body">
          <h2 class="card-title">Sauvegarder la progression</h2>
          <p>Le fichier contient les niveaux, les résultats, les collections et les coloriages. Le prénom et les réglages restent sur cet appareil.</p>
          <div class="flex flex-wrap gap-3">
            <button type="button" class="btn btn-primary" data-export>Exporter</button>
            <button type="button" class="btn btn-outline" data-import>Restaurer un fichier</button>
            <input hidden type="file" accept=".json,application/json" data-file />
          </div>
          <p role="status" data-backup-status></p>
        </div>
      </section>

      <section class="card bg-white shadow-sm">
        <div class="card-body sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 class="card-title">${icon('broom', 'text-warning')} Recommencer</h2>
            <p class="text-sm opacity-70">Efface les étoiles, les autocollants et les niveaux. Le prénom et les réglages sont gardés.</p>
          </div>
          <button type="button" class="btn btn-error btn-outline" data-reset>Effacer la progression</button>
        </div>
      </section>

      <p class="text-center text-sm opacity-60 pb-4">Pirouette fonctionne sans compte et sans publicité. La progression reste dans ce navigateur.</p>

      <dialog class="modal" data-modal>
        <div class="modal-box">
          <h3 class="text-lg font-bold">Effacer toute la progression ?</h3>
          <p class="py-4">Les ${st.stars} étoiles, les ${st.stickers.length} autocollants, les ${(st.pokemon ?? []).length} Pokémon et les niveaux seront perdus. Cette action ne peut pas être annulée.</p>
          <div class="modal-action">
            <form method="dialog"><button class="btn">Annuler</button></form>
            <button type="button" class="btn btn-error" data-confirm>Oui, effacer</button>
          </div>
        </div>
        <form method="dialog" class="modal-backdrop"><button>Fermer</button></form>
      </dialog>
    </div>`

  const $ = (s) => app.querySelector(s)

  bindProfiles(app)
  bindCarnet(app,st)
  const mode = $('[data-motion-mode]')
  mode.value = st.settings.motion ?? 'normal'
  mode.onchange = () => {
    store.updateSettings({ motion: mode.value })
    syncMotion()
  }
  const recorded = $('[data-recorded]')
  recorded.value = st.settings.recordedVoice ? 'on' : 'off'
  recorded.onchange = () => {
    store.updateSettings({ recordedVoice: recorded.value === 'on' })
    renderParents(app)
  }
  $('[data-name]').addEventListener('input', (e) => store.updateProfile({ name: e.target.value.trim() }))
  bindAvatarGrid(app, (avatar) => store.updateProfile({ avatar }))

  app.querySelectorAll('[data-set]').forEach((el) =>
    el.addEventListener('change', () => store.updateSettings({ [el.dataset.set]: el.checked })),
  )
  $('[data-rate]').addEventListener('change', (e) => {
    store.updateSettings({ rate: Number(e.target.value) })
    say('Voici ma nouvelle vitesse.')
  })
  $('[data-voice]')?.addEventListener('change', (e) => {
    setVoice(e.target.value)
    say('Bonjour ! Je suis Pirouette.')
  })
  $('[data-test]').addEventListener('click', () => say('Bonjour ! Je suis Pirouette, la petite chouette. On apprend en s’amusant !'))
  $('[data-test-en]').addEventListener('click', () => sayEn(EN_HELLO))
  $('[data-test-zh]').addEventListener('click', () => sayZh(ZH_HELLO))

  app.querySelectorAll('[data-level]').forEach((sel) =>
    sel.addEventListener('change', () => store.setLevel(sel.dataset.level, Number(sel.value))),
  )

  const fileInput = $('[data-file]')
  const status = $('[data-backup-status]')
  $('[data-export]').onclick = () => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([exportProgress(store.state)], { type: 'application/json' }))
    link.download = 'pirouette-' + new Date().toISOString().slice(0, 10) + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 60000)
  }
  $('[data-import]').onclick = () => fileInput.click()
  fileInput.onchange = async () => {
    const file = fileInput.files[0]
    if (!file) return
    fileInput.value = ''
    status.textContent = ''
    let progress
    try {
      if (file.size > 5000000) throw new Error()
      progress = importProgress(await file.text())
    } catch {
      status.textContent = 'Fichier invalide ou incompatible. La progression reste inchangée.'
      return
    }
    if (!fileInput.isConnected || !parentsUnlocked()) return
    if (!confirm(`Remplacer la progression actuelle par celle du fichier (${progress.stars} étoiles) ? Cette action est définitive.`)) return
    try {
      store.restoreProgress(progress)
    } catch {
      status.textContent = 'Stockage indisponible. La progression reste inchangée.'
      return
    }
    renderParents(app)
    $('[data-backup-status]').textContent = 'Progression restaurée.'
  }

  const modal = $('[data-modal]')
  $('[data-reset]').addEventListener('click', () => modal.showModal())
  $('[data-confirm]').addEventListener('click', () => {
    store.resetProgress()
    modal.close()
    renderParents(app)
  })

  return () => lockParents()
}
