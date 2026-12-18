// Plugin Vite : à la compilation, écrit sw.js, qui garde une copie de toute l'appli.
// Installée sur l'écran d'accueil de la tablette, Pirouette marche alors sans internet.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const swSource = (cache, files) => `// Généré par scripts/offline-plugin.mjs : ne pas modifier à la main.
const CACHE = ${JSON.stringify(cache)}
const FILES = ${JSON.stringify(files)}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('pirouette-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return
  if (req.mode === 'navigate') {
    // La page : d'abord le réseau (pour recevoir les nouveautés), sinon la copie gardée.
    event.respondWith(fetch(req).catch(() => caches.match('./index.html', { ignoreVary: true }).then((r) => r || caches.match('./', { ignoreVary: true }))))
    return
  }
  // Le reste (scripts, polices, icônes) : la copie gardée, sinon le réseau.
  event.respondWith(caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(req)))
})
`

export function offline({ publicDir = 'public' } = {}) {
  return {
    name: 'pirouette-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const built = Object.keys(bundle).filter((f) => !f.endsWith('.map') && f !== 'index.html')
      const pub = readdirSync(publicDir).filter((f) => f !== 'sw.js')
      const hash = createHash('sha256')
      for (const f of built) hash.update(f)
      for (const f of pub) hash.update(f).update(readFileSync(join(publicDir, f)))
      const files = ['./', 'index.html', ...pub, ...built]
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: swSource(`pirouette-${hash.digest('hex').slice(0, 10)}`, files) })
    },
  }
}
