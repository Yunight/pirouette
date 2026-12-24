// Réglages pour la tablette : l'enfant touche l'écran avec tous ses doigts,
// longtemps, partout. Rien ne doit zoomer, ouvrir un menu ou quitter l'appli.
import { showDownloads } from './download-bar.js'
import { stopSpeech } from './speech.js'

/** Fait quelque chose tout de suite si l'écran est allumé, sinon au réveil de la tablette. */
export function whenVisible(fn) {
  if (!document.hidden) return fn()
  const wake = () => {
    if (document.hidden) return
    document.removeEventListener('visibilitychange', wake)
    fn()
  }
  document.addEventListener('visibilitychange', wake)
}

export function setupTablet() {
  // iPad : pas de zoom au pincement (Safari ignore « user-scalable=no »).
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
    document.addEventListener(type, (e) => e.preventDefault(), { passive: false })
  }
  // Appui long : pas de menu ni d'aperçu de lien (sauf dans les champs de texte).
  document.addEventListener('contextmenu', (e) => {
    if (!e.target.closest?.('input, textarea, select')) e.preventDefault()
  })
  // iPad : l'effet « bouton enfoncé » (:active) ne s'affiche qu'avec un écouteur tactile.
  document.addEventListener('touchstart', () => {}, { passive: true })
  // Tablette mise en veille ou appli quittée : la chouette se tait.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopSpeech()
  })
  // Installée sur l'écran d'accueil, l'appli marche aussi sans internet.
  if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
    // Une fois l'appli prête, les voix enregistrées se rangent en arrière-plan pour marcher sans internet.
    const keepVoices = () => navigator.serviceWorker.ready.then((r) => r.active?.postMessage('voix')).catch(() => {})
    keepVoices()
    // Une mise à jour vient de s'installer : ses nouvelles voix aussi, sans attendre la prochaine ouverture.
    navigator.serviceWorker.addEventListener('controllerchange', keepVoices)
    showDownloads(keepVoices)
  }
}
