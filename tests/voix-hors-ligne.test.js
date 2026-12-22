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

  it('sayList marche sans onPart', async () => {
    const { sayList } = await openVoice([LOCAL])
    expect(await sayList(['un', 'deux', 'trois'])).toBe(true)
  })
})

describe('la copie gardée hors ligne', () => {
  /** Fabrique sw.js comme à la compilation, puis l'exécute dans une fausse tablette. */
  function serviceWorker() {
    const publicDir = mkdtempSync(join(tmpdir(), 'pirouette-'))
    writeFileSync(join(publicDir, 'favicon.svg'), '<svg/>')
    let source
    offline({ publicDir }).generateBundle.call({ emitFile: (f) => (source = f.source) }, {}, { 'assets/index-B.js': {}, 'assets/index-B.js.map': {}, 'index.html': {} })
    const on = {}
    const added = []
    const stored = { './': 'page fraîche', './index.html': 'vieille page' }
    class Request {
      constructor(url, init = {}) {
        Object.assign(this, { url: String(url), ...init })
      }
    }
    runInNewContext(source, {
      Request,
      URL,
      fetch: () => Promise.reject(new Error('hors ligne')),
      self: { addEventListener: (type, fn) => (on[type] = fn), skipWaiting() {}, clients: { claim() {} }, location: { origin: 'https://exemple.fr' } },
      caches: { open: async () => ({ addAll: async (list) => added.push(...list) }), match: async (url) => stored[url], keys: async () => [], delete: async () => true },
    })
    return { on, added }
  }

  it('à l’installation, redemande chaque fichier au serveur (jamais la copie de 10 minutes du navigateur)', async () => {
    const { on, added } = serviceWorker()
    let done
    on.install({ waitUntil: (p) => (done = p) })
    await done
    expect(added.map((r) => r.url ?? r)).toEqual(['./', 'index.html', 'favicon.svg', 'assets/index-B.js'])
    expect(added.map((r) => r.cache)).toEqual(['reload', 'reload', 'reload', 'reload'])
  })

  it('sans internet, ouvre la page la plus fraîche', async () => {
    const { on } = serviceWorker()
    let answer
    on.fetch({ request: { method: 'GET', mode: 'navigate', url: 'https://exemple.fr/' }, respondWith: (p) => (answer = p) })
    expect(await answer).toBe('page fraîche')
  })
})
