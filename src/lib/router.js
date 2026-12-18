// Navigation très simple par ancre (#/...) : fonctionne sans serveur.
import { stopSpeech } from './speech.js'

const routes = []
let cleanup = null
let app = null

export function defineRoute(pattern, view) {
  routes.push([pattern, view])
}

export function go(hash) {
  if (location.hash === hash) refresh()
  else location.hash = hash
}

export function refresh() {
  if (typeof cleanup === 'function') cleanup()
  cleanup = null
  stopSpeech()
  const hash = location.hash || '#/'
  for (const [re, view] of routes) {
    const m = hash.match(re)
    if (m) {
      window.scrollTo(0, 0)
      cleanup = view(app, ...m.slice(1)) || null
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
