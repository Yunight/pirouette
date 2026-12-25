// Plugin Vite : à la compilation, écrit sw.js, qui garde une copie de toute l'appli.
// Installée sur l'écran d'accueil de la tablette, Pirouette marche alors sans internet.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const swSource = (cache, files, voices, sizes) => `// Généré par scripts/offline-plugin.mjs : ne pas modifier à la main.
const CACHE = ${JSON.stringify(cache)}
const FILES = ${JSON.stringify(files)}
// Les voix enregistrées pèsent lourd : à part, sans retarder l'installation, et jamais téléchargées deux fois
// (leur nom change avec leur contenu).
const VOICES = ${JSON.stringify(voices)}
const VOICE_CACHE = 'voix'
// Le poids de chaque fichier, pour la barre de téléchargement (src/lib/download-bar.js).
const SIZES = ${JSON.stringify(sizes)}
const weigh = (files) => files.reduce((sum, f) => sum + (SIZES[f] || 0), 0)
const TOTAL = weigh([...FILES, ...VOICES])
const fullUrl = (file) => new URL(file, self.location.href).href

// Dit aux pages ouvertes où en est le téléchargement. Rien ici ne doit pouvoir empêcher la copie de l'appli.
async function tell(phase, done, stop = false) {
  try {
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const page of pages) page.postMessage({ type: 'telechargement', version: CACHE, phase, done, total: TOTAL, stop })
  } catch {}
}

// Compte les octets reçus, et prévient les pages au plus six fois par seconde.
function meter(phase, done) {
  let last = 0
  const add = (bytes) => {
    done += bytes
    if (Date.now() - last < 160) return
    last = Date.now()
    tell(phase, done)
  }
  add(0)
  return { add, stop: () => tell(phase, done, true) }
}

// Ce que la tablette a déjà : les fichiers à empreinte, déjà bons, et les voix.
async function alreadyKept() {
  try {
    const urls = new Set()
    for (const name of await caches.keys()) for (const req of await (await caches.open(name)).keys()) urls.add(req.url)
    return [...FILES, ...VOICES].filter((f) => f.startsWith('assets/') && urls.has(fullUrl(f)))
  } catch {
    return []
  }
}

// Les fichiers de assets/ portent une empreinte dans leur nom : même nom, même contenu. Une mise à jour
// reprend ceux que la tablette a déjà, et ne télécharge que les nouveaux.
// Pour les autres, cache: 'reload' : jamais la copie que le navigateur garde 10 minutes. Une vieille page
// rangée avec les nouveaux scripts donnerait un écran blanc sans internet. Un fichier à empreinte, lui, est
// toujours bon : l'image que la page vient de charger n'est pas téléchargée une deuxième fois.
async function keep(cache, file) {
  const stamped = file.startsWith('assets/')
  const had = stamped && (await caches.match(file, { ignoreVary: true }))
  const res = had || (await fetch(new Request(file, { cache: stamped ? 'default' : 'reload' })))
  if (!res.ok) throw new Error(file + ' : ' + res.status)
  await cache.put(file, res)
}

self.addEventListener('install', (event) => {
  // Douze à la fois : il y a des centaines de petits dessins, et l'enfant joue pendant ce temps.
  const install = async () => {
    const cache = await caches.open(CACHE)
    const had = new Set(await alreadyKept())
    const progress = meter('installation', weigh([...had]))
    const queue = [...FILES]
    const worker = async () => {
      while (queue.length) {
        const file = queue.shift()
        await keep(cache, file)
        if (!had.has(file)) progress.add(SIZES[file] || 0)
      }
    }
    try {
      await Promise.all(Array.from({ length: 12 }, worker))
    } catch (e) {
      progress.stop()
      throw e
    }
    await self.skipWaiting()
  }
  event.waitUntil(install())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('pirouette-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

// À la demande de la page, jamais pendant l'activation : tant qu'elle dure, la page attend ses fichiers.
let keeping = null
self.addEventListener('message', (event) => {
  if (event.data !== 'voix') return
  keeping ??= keepVoices().finally(() => (keeping = null))
  event.waitUntil(keeping)
})

async function keepVoices() {
  const c = await caches.open(VOICE_CACHE)
  const wanted = VOICES.map(fullUrl)
  const kept = (await c.keys()).map((r) => r.url)
  await Promise.all(kept.filter((url) => !wanted.includes(url)).map((url) => c.delete(url)))
  const progress = meter('voix', weigh([...FILES, ...VOICES.filter((f) => kept.includes(fullUrl(f)))]))
  // Une par une ; un échec sera rattrapé quand un jeu demandera sa voix.
  for (const file of VOICES) {
    const url = fullUrl(file)
    if (kept.includes(url)) continue
    let got = 0
    try {
      const res = await fetch(url)
      if (!res.ok) continue
      // Une voix pèse jusqu'à 6 Mo : on compte au fil de l'eau, pour que la barre avance sans à-coups.
      const count = new TransformStream({
        transform(chunk, out) {
          got += chunk.byteLength
          progress.add(chunk.byteLength)
          out.enqueue(chunk)
        },
      })
      await c.put(url, new Response(res.body.pipeThrough(count), { headers: res.headers }))
    } catch {
      progress.add(-got)
    }
  }
  await progress.stop()
}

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
  if (VOICES.some((f) => url.pathname.endsWith('/' + f))) {
    event.respondWith(
      caches.open(VOICE_CACHE).then((c) =>
        c.match(req, { ignoreVary: true }).then(
          (hit) =>
            hit ||
            fetch(req).then((res) => {
              if (res.ok) event.waitUntil(c.put(req, res.clone()))
              return res
            }),
        ),
      ),
    )
    return
  }
  // Le reste (images, scripts, polices) : la copie gardée, sinon le réseau. On cherche dans la seule copie de
  // l'appli, et par adresse exacte : avec ignoreSearch, le navigateur relit ses centaines de fichiers un par un
  // pour chaque image demandée.
  const where = { cacheName: CACHE, ignoreVary: true, ignoreSearch: url.search !== '' }
  event.respondWith(caches.match(req, where).then((hit) => hit || fetch(req)))
})
`

export function offline({ publicDir = 'public' } = {}) {
  return {
    name: 'pirouette-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const built = Object.keys(bundle).filter((f) => !f.endsWith('.map') && f !== 'index.html')
      // Sans les dossiers : les images d'ouverture (demarrage/) sont gardées par iOS lui-même, et pèsent 4 Mo.
      const pub = readdirSync(publicDir, { withFileTypes: true }).filter((f) => f.isFile() && f.name !== 'sw.js').map((f) => f.name)
      const sizes = Object.fromEntries([
        ...pub.map((f) => [f, statSync(join(publicDir, f)).size]),
        ...built.map((f) => [f, Buffer.byteLength(bundle[f].code ?? bundle[f].source ?? '')]),
      ])
      const hash = createHash('sha256')
      for (const f of built) hash.update(f)
      for (const f of pub) hash.update(f).update(readFileSync(join(publicDir, f)))
      const voices = built.filter((f) => f.endsWith('.mp3'))
      const files = ['./', 'index.html', ...pub, ...built.filter((f) => !voices.includes(f))]
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: swSource(`pirouette-${hash.digest('hex').slice(0, 10)}`, files, voices, sizes) })
    },
  }
}
