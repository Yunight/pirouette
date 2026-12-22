// Réglages pour la tablette : l'enfant touche l'écran avec tous ses doigts,
// longtemps, partout. Rien ne doit zoomer, ouvrir un menu ou quitter l'appli.
import { Capacitor } from '@capacitor/core'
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
  // Le bundle natif est déjà hors ligne. Un service worker pourrait conserver une ancienne version.
  if (import.meta.env.PROD && !Capacitor.isNativePlatform() && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
  }
}
