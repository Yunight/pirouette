// Navigation très simple par ancre (#/...) : fonctionne sans serveur.
import { stopSpeech } from './speech.js'
import { calm, enter } from './motion.js'

const routes = []
let cleanup = null
let app = null
let shown = null
// Les écrans ouverts depuis l'accueil jusqu'à celui-ci. Chaque page de l'historique garde les siens
// (history.state) : on les retrouve après un geste « retour » ou un rechargement.
let trail = []
let worldOf = () => ''
let leaving = 0 // l'heure du dernier départ, tant que l'écran suivant n'est pas là

// Profondeur d'un écran : accueil (0), l'album ou les parents (1), un monde (2), un jeu (3).
// On glisse vers la gauche en avançant, vers la droite en revenant.
const depth = (hash) => (hash.startsWith('#/jeu/') ? 3 : hash.startsWith('#/monde/') ? 2 : hash === '#/' ? 0 : 1)

/** Le décor derrière l'écran prend les couleurs du monde où l'on est (src/monde.css). */
function paint(hash) {
  const [, kind, id] = hash.split('/')
  const world = kind === 'monde' ? id : kind === 'jeu' ? worldOf(id) : kind
  document.documentElement.dataset.world = world || 'accueil'
}

export function defineRoute(pattern, view) {
  routes.push([pattern, view])
}

/**
 * Suit un lien. Vers un écran déjà ouvert (bouton « Retour », « Accueil ») : on y revient, sans
 * l'empiler une fois de plus. En quittant un jeu, l'écran suivant prend sa place : le geste « retour »
 * de la tablette ne rouvre jamais une ancienne partie.
 */
function follow(hash) {
  // Deux touchers rapides de l'enfant : un seul compte, sinon on reculerait de deux écrans.
  if (Date.now() - leaving < 500) return
  const here = trail.length - 1
  if (hash === trail[here]) return
  leaving = Date.now()
  const before = trail.lastIndexOf(hash)
  if (before >= 0) return history.go(before - here)
  if (depth(trail[here]) === 3) {
    trail.pop()
    return location.replace(hash)
  }
  location.hash = hash
}

/** Change d'onglet : le nouvel écran prend la place de l'ancien, « retour » ne repasse pas par chaque onglet. */
export function swap(hash) {
  trail.pop()
  location.replace(hash)
}

export function refresh() {
  const hash = location.hash || '#/'
  leaving = 0
  if (history.state?.trail?.at(-1) === hash) trail = history.state.trail
  else {
    trail = [...trail, hash]
    history.replaceState({ trail }, '')
  }
  const from = shown
  shown = hash
  // En revenant, l'écran est déjà connu : il glisse d'un bloc, sans refaire sa cascade de cartes.
  const arrive = !from || depth(hash) >= depth(from)
  // Passage en douceur d'un écran à l'autre (View Transitions), là où la tablette le permet.
  if (!from || from === hash || calm() || !document.startViewTransition) return show(hash, arrive)
  const a = depth(from)
  const b = depth(hash)
  document.documentElement.dataset.nav = b > a ? 'forward' : b < a ? 'back' : 'fade'
  const transition = document.startViewTransition(() => show(hash, arrive))
  // Une navigation rapide peut remplacer la transition avant son démarrage.
  transition.ready.catch((error) => {
    if (error.name !== 'AbortError') throw error
  })
}

function show(hash, arrive) {
  if (typeof cleanup === 'function') cleanup()
  cleanup = null
  stopSpeech()
  for (const [re, view] of routes) {
    const m = hash.match(re)
    if (m) {
      window.scrollTo(0, 0)
      paint(hash)
      cleanup = view(app, ...m.slice(1)) || null
      if (arrive) enter(app)
      return
    }
  }
  location.hash = '#/'
}

/** world : le monde d'un jeu, d'après son nom. */
export function startRouter(root, world = worldOf) {
  app = root
  worldOf = world
  window.addEventListener('hashchange', refresh)
  root.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#/"]')
    if (!link) return
    e.preventDefault()
    follow(link.getAttribute('href'))
  })
  refresh()
}
