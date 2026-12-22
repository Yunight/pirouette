// Plugin Vite : à la compilation, écrit sw.js, qui garde une copie de toute l'appli.
// Installée sur l'écran d'accueil de la tablette, Pirouette marche alors sans internet.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const swSource = (cache, files) => `// Généré par scripts/offline-plugin.mjs : ne pas modifier à la main.
const CACHE = ${JSON.stringify(cache)}
const FILES = ${JSON.stringify(files)}

self.addEventListener('install', (event) => {
  // cache: 'reload' : jamais la copie que le navigateur garde 10 minutes. Une vieille page rangée
  // avec les nouveaux scripts donnerait un écran blanc sans internet.
  const fresh = FILES.map((f) => new Request(f, { cache: 'reload' }))
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(fresh)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('pirouette-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

// Les images des Pokémon (dépôt de PokéAPI) : gardées dès qu'on les a vues une fois,
// et à l'avance pour les prochains à gagner (src/lib/pokemon-cache.js).
const IMAGES = 'pokemon-images'
const isPokemonImage = (url) => url.origin === 'https://raw.githubusercontent.com' && url.pathname.startsWith('/PokeAPI/sprites/')

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (isPokemonImage(url)) {
    event.respondWith(
      caches.open(IMAGES).then((c) =>
        c.match(req, { ignoreVary: true }).then(
          (hit) =>
            hit ||
            fetch(req).then((res) => {
              // waitUntil : sans lui, la tablette peut s'endormir avant d'avoir fini de ranger l'image.
              if (res.ok) event.waitUntil(c.put(req, res.clone()))
              return res
            }),
        ),
      ),
    )
    return
  }
  if (url.origin !== self.location.origin) return
  if (req.mode === 'navigate') {
    // La page : d'abord le réseau, en redemandant toujours au serveur (sinon le navigateur
    // ressert sa copie pendant 10 minutes et la tablette garde l'ancienne version), sinon la copie gardée.
    // Wifi sans internet : le réseau ne répond jamais, on n'attend pas plus de 3 secondes.
    const kept = () => caches.match('./', { ignoreVary: true }).then((r) => r || caches.match('./index.html', { ignoreVary: true }))
    const network = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
    const tooSlow = new Promise((resolve) => setTimeout(resolve, 3000)).then(kept).then((page) => page || network)
    event.respondWith(Promise.race([network, tooSlow]).catch(kept))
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
