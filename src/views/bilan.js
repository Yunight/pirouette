import { GAMES } from '../games/index.js'
import { escapeHtml } from '../lib/utils.js'

export function bilan(games, now = Date.now()) {
  const scored = GAMES.filter((g) => g.makeQuestion && g.id !== 'cahier')
  const rows = scored
    .filter((g) => games[g.id]?.played)
    .map((g) => {
      const s = games[g.id]
      const score = Math.round((s.firstTry * 100) / s.played)
      return `<li class="py-2"><strong>${g.title}</strong> · ${s.firstTry}/${s.played} au premier essai · record ${s.best ?? s.level}
      <progress aria-label="${g.title}" class="progress progress-secondary w-full" max="100" value="${score}"></progress></li>`
    })
  const due = scored
    .flatMap((g) => (games[g.id]?.concepts ?? []).filter((x) => x.due <= now).map((x) => ({ ...x, game: g })))
    .sort((a, b) => a.step - b.step || a.due - b.due)
  const weeks = Array.from({ length: 4 }, (_, i) => {
    const entries = scored
      .flatMap((g) => games[g.id]?.history ?? [])
      .filter((x) => x.at > now - (i + 1) * 604800000 && x.at <= now - i * 604800000)
    const tries = entries.reduce((n, x) => n + x.tries, 0)
    const hits = entries.reduce((n, x) => n + x.hits, 0)
    return `<li>${i === 0 ? '7 derniers jours' : 'Il y a ' + (i * 7 + 1) + ' à ' + (i + 1) * 7 + ' jours'} · ${entries.length ? hits + '/' + tries + ' au premier essai' : 'aucune donnée'}</li>`
  })
  return `<section class="card bg-white shadow-sm"><div class="card-body">
    <h2 class="card-title">Les quatre dernières semaines</h2><ul>${weeks.join('')}</ul>
    <p class="text-sm">Les résultats incluent les entraînements depuis la mise à jour. Le cahier est en autoévaluation.</p>
    <h3 class="font-bold">À revoir ensemble</h3>
    ${
      due
        .slice(0, 5)
        .map(
          (x) =>
            `<a class="link" href="#/jeu/${x.game.id}">${x.game.title} · ${escapeHtml(x.key)} (${x.hits}/${x.tries})</a>`,
        )
        .join('') || 'Aucune révision ciblée pour le moment.'
    }
    <p>Sans écran · ${due[0]?.game.world === 'lettres' ? 'Cherchez dans la pièce trois objets qui commencent par le même son.' : 'Distribuez dix boutons entre deux bols. Combien dans chaque bol ?'}</p>
    <details><summary class="cursor-pointer font-bold">Résultats cumulés par jeu</summary><ul>${rows.join('') || 'Aucune partie enregistrée.'}</ul></details>
  </div></section>`
}
