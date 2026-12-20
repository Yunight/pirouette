// Navigation très simple par ancre (#/...) : fonctionne sans serveur.
import { stopSpeech } from './speech.js'
import { calm, enter } from './motion.js'

const routes = []
let cleanup = null
let app = null
let shown = null

// Profondeur d'un écran : accueil (0), les méthodes, l'album ou les parents (1), un monde (2), un jeu (3).
// On glisse vers la gauche en avançant, vers la droite en revenant.
const depth = (hash) => (hash.startsWith('#/jeu/') ? 3 : hash.startsWith('#/monde/') ? 2 : hash === '#/' ? 0 : 1)

export function defineRoute(pattern, view) {
  routes.push([pattern, view])
}

export function go(hash) {
  if (location.hash === hash) refresh()
  else location.hash = hash
}

export function refresh() {
  const hash = location.hash || '#/'
  const from = shown
  shown = hash
  // Passage en douceur d'un écran à l'autre (View Transitions), là où la tablette le permet.
  if (!from || from === hash || calm() || !document.startViewTransition) return show(hash)
  const a = depth(from)
  const b = depth(hash)
  document.documentElement.dataset.nav = b > a ? 'forward' : b < a ? 'back' : 'fade'
  document.startViewTransition(() => show(hash))
}

function show(hash) {
  if (typeof cleanup === 'function') cleanup()
  cleanup = null
  stopSpeech()
  for (const [re, view] of routes) {
    const m = hash.match(re)
    if (m) {
      window.scrollTo(0, 0)
      cleanup = view(app, ...m.slice(1)) || null
      enter(app)
      return
    }
  }
  location.hash = '#/'
}

export function startRouter(root) {
  app = root
  window.addEventListener('hashchange', refresh)
  refresh()
}
