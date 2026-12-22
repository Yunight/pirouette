import { models } from '../data/handwriting.js'
import { GAMES } from '../games/index.js'
import { escapeHtml } from '../lib/utils.js'
const families = { lower: 'Minuscules cursives', upper: 'Capitales', digits: 'Chiffres', fancy: 'Majuscules cursives' }
function report(st, days) {
  const today = Math.floor(Date.now() / 86400000)
  const rows = GAMES.flatMap((g) => {
    const stats = st.games[g.id]
    if (!stats) return []
    const history = (stats.history ?? []).filter((h) => today - h.day < days)
    const tries = history.reduce((s, h) => s + h.tries, 0)
    const hits = history.reduce((s, h) => s + h.hits, 0)
    if (!tries && !(stats.completedAt > Date.now() - days * 86400000)) return []
    const regular = history.length >= 3 && hits >= tries * 0.8
    return [
      `<p><b>${g.title}</b> · ${tries ? `${hits} sur ${tries} du premier coup sur ${history.length} jour(s)` : 'Activité terminée'}<br>${regular ? 'Réussites régulières. Proposer le défi.' : hits < tries * 0.6 ? 'Reprendre un niveau plus simple avec le modèle.' : 'Rejouer ensemble et expliquer le geste ou la réponse.'}</p>`,
    ]
  })
  return `<h2>${escapeHtml(st.profile.name || 'Pirouette')} · ${days} derniers jours</h2>${rows.join('') || 'Joue une première partie pour remplir ton carnet.'}`
}
export function carnet(st) {
  return `<section class="card bg-white"><div class="card-body"><h2 class="card-title">Carnet de réussites</h2>
 <select aria-label="Période" data-days class="select">${[7, 30, 90].map((d) => `<option value="${d}">${d} jours</option>`).join('')}</select>
 <details><summary>Voir les réussites et pistes de jeu</summary><div class="space-y-3" data-report>${report(st, 7)}</div></details>
 <button class="btn" data-print>Imprimer le carnet / PDF</button>
 <h3>Fiches d’écriture</h3><select class="select" aria-label="Modèles" data-sheet>${Object.entries(families)
   .map(
     ([k, v]) =>
       `<optgroup label="${v}">${Object.keys(models[k])
         .map((_, i, a) => (i % 5 ? '' : `<option value="${k}-${i}">${v} · ${a.slice(i, i + 5).join(' ')}</option>`))
         .join('')}</optgroup>`,
   )
   .join('')}</select>
 <button class="btn" data-worksheet>Imprimer la fiche / PDF</button></div></section>`
}
function sheet(value) {
  const [k, n] = value.split('-')
  return (
    `<h1>${families[k]} · Prénom __________________</h1><p>Suis les points, puis essaie sans modèle.</p>` +
    Object.values(models[k])
      .slice(+n, +n + 5)
      .map(
        (paths) =>
          `<div>${[0, 1, 2, 3]
            .map(
              (i) =>
                `<svg width="24%" viewBox="0 0 200 200"><path stroke="#aaa" d="M0 90H200 M0 130H200"/>${
                  i === 3
                    ? ''
                    : paths
                        .map((d) => {
                          const [x, y] = d.match(/\d+/g)
                          return `<path d="${d}" fill="none" stroke="black" stroke-width="4" stroke-linecap="round" stroke-dasharray="${i ? '1 10' : 'none'}"/><circle cx="${x}" cy="${y}" r="5"/>`
                        })
                        .join('')
                }</svg>`,
            )
            .join('')}</div>`,
      )
      .join('')
  )
}
export function bindCarnet(app, st) {
  const days = app.querySelector('[data-days]')
  days.onchange = () => (app.querySelector('[data-report]').innerHTML = report(st, +days.value))
  function print(html) {
    document.querySelector('#print-root')?.remove()
    const root = document.createElement('article')
    root.id = 'print-root'
    root.innerHTML = html
    document.body.append(root)
    window.addEventListener('afterprint', () => root.remove(), { once: true })
    window.print()
  }
  app.querySelector('[data-print]').onclick = () => print(report(st, +days.value))
  app.querySelector('[data-worksheet]').onclick = () => print(sheet(app.querySelector('[data-sheet]').value))
}
