// La petite barre de téléchargement : à la première ouverture (ou après une mise à jour), la tablette
// range les images et les voix pour marcher sans internet. La copie hors ligne (scripts/offline-plugin.mjs)
// dit où elle en est ; on peut jouer pendant ce temps.

/** Suit les messages de la copie hors ligne. Renvoie la part téléchargée (0 à 1), ou null s'il n'y a rien à montrer. */
export function trackDownload() {
  let version = null
  let start = 0
  let best = 0
  let over = false
  return function receive({ version: from, phase, done, total, stop }) {
    if (from !== version) {
      // Pendant une mise à jour, l'ancienne version peut encore parler : seule la nouvelle compte.
      if (version && phase !== 'installation') return null
      ;[version, start, best, over] = [from, done, 0, false]
    }
    if (over || total <= start) return null
    // Ce qui était déjà dans la tablette ne compte pas : la barre part toujours de zéro, et ne recule jamais.
    best = Math.max(best, Math.min(1, (done - start) / (total - start)))
    over = done >= total
    // Arrêt avant la fin (plus d'internet) : on range la barre, un prochain essai la remontrera.
    if (stop && !over) {
      version = null
      return null
    }
    return over ? 1 : best
  }
}

const WAIT = 600 // une petite mise à jour se fait sans rien montrer
const SILENCE = 30_000

/** Montre la barre tant que la tablette télécharge. « retry » relance le rangement des voix s'il s'est interrompu. */
export function showDownloads(retry) {
  const receive = trackDownload()
  let bar = null
  let share = null
  let waiting = 0
  let silence = 0

  const hide = (after = 0) => {
    clearTimeout(waiting)
    waiting = 0
    const old = bar
    bar = null
    if (!old) return
    setTimeout(() => old.classList.add('is-off'), after)
    setTimeout(() => old.remove(), after + 500)
  }
  const draw = () => {
    if (!bar) {
      bar = document.createElement('div')
      bar.className = 'download'
      bar.innerHTML = `
        <p class="download-text"></p>
        <div class="download-track" role="progressbar" aria-label="Téléchargement des images et des voix" aria-valuemin="0" aria-valuemax="100"><div class="download-fill"></div></div>`
      document.body.append(bar)
    }
    // Jamais 100 % avant la vraie fin.
    const percent = share === 1 ? 100 : Math.min(99, Math.floor(share * 100))
    bar.querySelector('.download-text').textContent = share === 1 ? 'Tout est prêt !' : `Téléchargement des images et des voix : ${percent} %`
    bar.querySelector('.download-track').setAttribute('aria-valuenow', percent)
    bar.querySelector('.download-fill').style.transform = `scaleX(${share})`
  }

  navigator.serviceWorker.addEventListener('message', ({ data }) => {
    if (data?.type !== 'telechargement') return
    clearTimeout(silence)
    share = receive(data)
    if (share === null) return hide()
    if (share === 1) {
      if (bar) draw()
      return hide(1500)
    }
    // Plus de nouvelles : le navigateur a pu endormir la copie hors ligne. On range la barre et on relance.
    silence = setTimeout(() => {
      hide()
      retry()
    }, SILENCE)
    if (bar) draw()
    else waiting ||= setTimeout(draw, WAIT)
  })
}
