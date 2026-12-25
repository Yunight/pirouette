// La voix quand la tablette n'a pas internet, et la copie de l'appli gardée hors ligne.
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runInNewContext } from 'node:vm'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { offline } from '../scripts/offline-plugin.mjs'

const ONLINE = { name: 'Microsoft Denise Online (Natural)', lang: 'fr-FR', voiceURI: 'denise', localService: false }
const LOCAL = { name: 'Microsoft Hortense', lang: 'fr-FR', voiceURI: 'hortense', localService: true }

describe('la voix', () => {
  let spoken
  let online
  let errorFor

  /** Un faux navigateur : il note ce qui est dit, et par quelle voix. */
  async function openVoice(voices) {
    vi.resetModules()
    spoken = []
    const synth = {
      speaking: false,
      pending: false,
      paused: false,
      getVoices: () => voices,
      addEventListener() {},
      resume() {},
      cancel() {},
      speak(u) {
        spoken.push([u.voice?.voiceURI, u.text])
        const error = errorFor(u.voice)
        setTimeout(() => (error ? u.onerror?.({ error }) : (u.onstart?.(), u.onend?.())), 10)
      },
    }
    vi.stubGlobal('window', { speechSynthesis: synth })
    vi.stubGlobal('navigator', {
      get onLine() {
        return online
      },
    })
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        constructor(text) {
          this.text = text
        }
      },
    )
    return import('../src/lib/speech.js')
  }

  beforeEach(() => {
    online = true
    errorFor = () => null
  })
  afterEach(() => vi.unstubAllGlobals())

  it('préfère une voix anglaise locale et revient au français après le mot', async () => {
    const { say, englishVoice } = await openVoice([
      LOCAL, { ...ONLINE, lang: 'en-US' }, { ...LOCAL, lang: 'en-GB', voiceURI: 'english' },
    ])
    expect(englishVoice().voiceURI).toBe('english')
    await say('Find an elephant.', { lang: 'en' })
    await say('Bravo !')
    expect(spoken).toEqual([['english', 'Find an elephant.'], ['hortense', 'Bravo !']])
  })

  it('sans réseau, une voix anglaise en ligne seule est indisponible', async () => {
    const { englishVoice } = await openVoice([LOCAL, { ...ONLINE, lang: 'en-US' }])
    online = false
    expect(englishVoice()).toBeNull()
  })

  it('avec internet, la belle voix en ligne parle', async () => {
    const { say } = await openVoice([ONLINE, LOCAL])
    expect(await say('Bonjour')).toBe(true)
    expect(spoken).toEqual([['denise', 'Bonjour']])
  })

  it('sans internet, une voix de la tablette parle', async () => {
    const { say } = await openVoice([ONLINE, LOCAL])
    online = false
    expect(await say('Bonjour')).toBe(true)
    expect(spoken).toEqual([['hortense', 'Bonjour']])
  })

  it('la voix en ligne ne répond pas : la phrase est redite par une voix de la tablette, et les suivantes aussi', async () => {
    const { say } = await openVoice([ONLINE, LOCAL])
    errorFor = (v) => (v === ONLINE ? 'network' : null)
    expect(await say('Bonjour')).toBe(true)
    expect(await say('Encore')).toBe(true)
    expect(spoken).toEqual([['denise', 'Bonjour'], ['hortense', 'Bonjour'], ['hortense', 'Encore']])
  })

  it('une phrase coupée exprès n’est pas redite', async () => {
    const { say } = await openVoice([ONLINE, LOCAL])
    errorFor = () => 'interrupted'
    expect(await say('Bonjour')).toBe(false)
    expect(spoken).toHaveLength(1)
  })

  it('sans autre voix, on n’insiste pas', async () => {
    const { say } = await openVoice([ONLINE])
    errorFor = () => 'network'
    expect(await say('Bonjour')).toBe(false)
    expect(spoken).toHaveLength(1)
  })

  it('écran éteint : rien ne se dit', async () => {
    const { say } = await openVoice([LOCAL])
    vi.stubGlobal('document', { hidden: true })
    expect(await say('Bonjour')).toBe(false)
    expect(spoken).toEqual([])
  })

  it('la comptine s’arrête quand la tablette s’endort', async () => {
    const { sayVerses, stopSpeech } = await openVoice([LOCAL])
    const lit = []
    const sung = sayVerses([['a', 'bé'], ['cé', 'dé'], ['e', 'effe']], { onPart: (v, i) => lit.push([v, i]) })
    await vi.waitFor(() => expect(spoken).toHaveLength(2), { interval: 1 })
    vi.stubGlobal('document', { hidden: true })
    stopSpeech()
    expect(await sung).toBe(false)
    expect(spoken.map(([, text]) => text)).toEqual(['a, bé', 'cé, dé'])
    expect(lit.slice(0, 2)).toEqual([[0, 0], [0, 1]])
  })

  it('la comptine va jusqu’au bout quand rien ne la coupe', async () => {
    const { sayVerses } = await openVoice([LOCAL])
    expect(await sayVerses([['a', 'bé'], ['cé', 'dé']], { onPart() {} })).toBe(true)
    expect(spoken).toHaveLength(2)
  })

  it('sayList marche sans onPart', async () => {
    const { sayList } = await openVoice([LOCAL])
    expect(await sayList(['un', 'deux', 'trois'])).toBe(true)
  })
})

describe('quand l’écran se rallume', () => {
  it('ce qui attendait se fait une seule fois, au réveil', async () => {
    const { whenVisible } = await import('../src/lib/tablet.js')
    const wake = new Set()
    const page = { hidden: true, addEventListener: (_, fn) => wake.add(fn), removeEventListener: (_, fn) => wake.delete(fn) }
    vi.stubGlobal('document', page)
    const done = vi.fn()
    whenVisible(done)
    expect(done).not.toHaveBeenCalled()
    page.hidden = false
    ;[...wake].forEach((fn) => fn())
    ;[...wake].forEach((fn) => fn())
    expect(done).toHaveBeenCalledTimes(1)
    whenVisible(done)
    expect(done).toHaveBeenCalledTimes(2)
    vi.unstubAllGlobals()
  })
})

describe('la copie gardée hors ligne', () => {
  /** Fabrique sw.js comme à la compilation, puis l'exécute dans une fausse tablette. */
  function serviceWorker(fetch = () => Promise.reject(new Error('hors ligne')), images = {}, kept = {}) {
    const publicDir = mkdtempSync(join(tmpdir(), 'pirouette-'))
    writeFileSync(join(publicDir, 'favicon.svg'), '<svg/>')
    let source
    offline({ publicDir }).generateBundle.call({ emitFile: (f) => (source = f.source) }, {}, { 'assets/index-B.js': {}, 'assets/index-B.js.map': {}, 'index.html': {} })
    const on = {}
    const added = []
    const looked = []
    const stored = { './': 'page fraîche', './index.html': 'vieille page', ...kept }
    class Request {
      constructor(url, init = {}) {
        Object.assign(this, { url: String(url), ...init })
      }
    }
    runInNewContext(source, {
      Request,
      URL,
      fetch,
      setTimeout: (...args) => setTimeout(...args),
      self: { addEventListener: (type, fn) => (on[type] = fn), skipWaiting() {}, clients: { claim() {} }, location: { origin: 'https://exemple.fr' } },
      caches: { open: async () => ({ put: async (file) => added.push(file), ...images }), match: async (req, where) => (looked.push(where), stored[req.url ?? req]), keys: async () => [], delete: async () => true },
    })
    return { on, added, looked }
  }

  const install = async (on) => {
    let done
    on.install({ waitUntil: (p) => (done = p) })
    await done
  }

  it('à l’installation, redemande la page au serveur, mais pas les fichiers à empreinte que le navigateur vient de charger', async () => {
    const asked = []
    const { on, added } = serviceWorker(async (r) => (asked.push(r), { ok: true }))
    await install(on)
    const files = ['./', 'index.html', 'favicon.svg', 'assets/index-B.js']
    expect(asked.map((r) => r.url).sort()).toEqual([...files].sort())
    for (const r of asked) expect(r.cache, r.url).toBe(r.url.startsWith('assets/') ? 'default' : 'reload')
    expect([...added].sort()).toEqual([...files].sort())
  })

  it('à la mise à jour, ne retélécharge pas un fichier de assets/ déjà gardé, mais toujours la page', async () => {
    const asked = []
    const { on, added } = serviceWorker(async (r) => (asked.push(r.url), { ok: true }), {}, { 'assets/index-B.js': { ok: true }, 'index.html': { ok: true } })
    await install(on)
    expect(asked.sort()).toEqual(['./', 'favicon.svg', 'index.html'])
    expect(added).toContain('assets/index-B.js')
  })

  it('un fichier introuvable : l’installation échoue, l’ancienne version reste', async () => {
    const { on } = serviceWorker(async (r) => ({ ok: r.url !== 'favicon.svg', status: 404 }))
    await expect(install(on)).rejects.toThrow('favicon.svg')
  })

  it('une image gardée se lit par son adresse exacte, dans la seule copie de l’appli', async () => {
    const url = 'https://exemple.fr/assets/chat.webp'
    const { on, looked } = serviceWorker(undefined, {}, { [url]: 'le chat' })
    let answer
    on.fetch({ request: { method: 'GET', url }, respondWith: (p) => (answer = p) })
    expect(await answer).toBe('le chat')
    expect(looked).toHaveLength(1)
    // ignoreSearch relit tous les fichiers gardés, un par un.
    expect(looked[0].ignoreSearch).toBe(false)
    expect(looked[0].cacheName).toMatch(/^pirouette-/)
  })

  it('sans internet, ouvre la page la plus fraîche', async () => {
    const { on } = serviceWorker()
    let answer
    on.fetch({ request: { method: 'GET', mode: 'navigate', url: 'https://exemple.fr/' }, respondWith: (p) => (answer = p) })
    expect(await answer).toBe('page fraîche')
  })

  describe('wifi sans internet : le réseau ne répond jamais', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())
    const open = (on) => {
      let answer
      on.fetch({ request: { method: 'GET', mode: 'navigate', url: 'https://exemple.fr/' }, respondWith: (p) => (answer = p) })
      return answer
    }

    it('la page gardée s’ouvre au bout de 3 secondes', async () => {
      const { on } = serviceWorker(() => new Promise(() => {}))
      const opened = vi.fn()
      open(on).then(opened)
      await vi.advanceTimersByTimeAsync(2900)
      expect(opened).not.toHaveBeenCalled()
      await vi.advanceTimersByTimeAsync(200)
      expect(opened).toHaveBeenCalledWith('page fraîche')
    })

    it('un réseau lent mais présent garde la main', async () => {
      const { on } = serviceWorker(() => new Promise((r) => setTimeout(r, 1000, 'page du serveur')))
      const answer = open(on)
      await vi.advanceTimersByTimeAsync(1000)
      expect(await answer).toBe('page du serveur')
    })
  })

  describe('les images des Pokémon', () => {
    const url = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png'

    it('la tablette attend que l’image soit bien rangée avant de s’endormir', async () => {
      let stored = false
      const put = () => new Promise((r) => setTimeout(() => r((stored = true)), 20))
      const { on } = serviceWorker(async () => ({ ok: true, clone: () => 'copie' }), { match: async () => undefined, put })
      const waits = []
      let answer
      on.fetch({ request: { method: 'GET', url }, respondWith: (p) => (answer = p), waitUntil: (p) => waits.push(p) })
      await answer
      expect(waits).toHaveLength(1)
      await waits[0]
      expect(stored).toBe(true)
    })

    it('une image gardée est retrouvée quels que soient les en-têtes du navigateur', async () => {
      const match = vi.fn(async () => 'image gardée')
      const { on } = serviceWorker(undefined, { match })
      let answer
      on.fetch({ request: { method: 'GET', url }, respondWith: (p) => (answer = p) })
      expect(await answer).toBe('image gardée')
      expect(match.mock.calls[0][1]).toMatchObject({ ignoreVary: true })
    })
  })
})
