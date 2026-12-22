// Le geste « retour » de la tablette : il ne doit jamais rouvrir un ancien jeu.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../src/lib/motion.js', () => ({ calm: () => true, enter() {} }))
vi.mock('../src/lib/speech.js', () => ({ stopSpeech() {} }))

let entries // l'historique du faux navigateur
let index
let listeners
let screens
let router

const settle = () => new Promise((r) => setTimeout(r, 0))
const at = () => entries[index].hash || '#/' // l'accueil peut s'ouvrir sans rien après l'adresse
const moved = () => setTimeout(() => listeners.hashchange?.(), 0)

beforeEach(async () => {
  entries = [{ hash: '', state: null }]
  index = 0
  listeners = {}
  screens = []
  vi.stubGlobal('window', { addEventListener: (type, fn) => (listeners[type] = fn), scrollTo() {} })
  vi.stubGlobal('document', { documentElement: { dataset: {} } })
  vi.stubGlobal('location', {
    get hash() {
      return entries[index].hash
    },
    set hash(hash) {
      if (hash === at()) return
      entries.splice(index + 1, Infinity, { hash, state: null })
      index++
      moved()
    },
    replace(hash) {
      if (hash === at()) return
      entries[index] = { hash, state: null }
      moved()
    },
  })
  vi.stubGlobal('history', {
    get state() {
      return entries[index].state
    },
    replaceState(state, _, hash) {
      entries[index] = { hash: hash ?? entries[index].hash, state }
    },
    go(n) {
      if (!entries[index + n]) return
      index += n
      moved()
    },
  })
  vi.resetModules()
  router = await import('../src/lib/router.js')
  router.defineRoute(/^#\//, (_, ...rest) => void screens.push(at()))
  let click
  router.startRouter({ addEventListener: (type, fn) => type === 'click' && (click = fn) })
  screens.click = async (hash) => {
    let stopped = false
    const link = { getAttribute: () => hash }
    click?.({ target: { closest: () => link }, preventDefault: () => (stopped = true) })
    if (!stopped) location.hash = hash
    await settle()
  }
})
afterEach(() => vi.unstubAllGlobals())

const visit = async (...hashes) => {
  for (const h of hashes) await screens.click(h)
}
const swipeBack = async () => {
  history.go(-1)
  await settle()
}

describe('le bouton « Retour » et le geste retour', () => {
  it('après « Retour » dans un jeu, le geste retour va à l’accueil, pas dans le jeu', async () => {
    await visit('#/', '#/monde/nombres', '#/jeu/compter', '#/monde/nombres')
    expect(at()).toBe('#/monde/nombres')
    await swipeBack()
    expect(at()).toBe('#/')
  })

  it('jouer à cinq jeux de suite n’allonge pas l’historique', async () => {
    await visit('#/', '#/monde/nombres')
    for (const g of ['compter', 'panier', 'train', 'formes', 'suites']) await visit(`#/jeu/${g}`, '#/monde/nombres')
    expect(index).toBe(1)
    await visit('#/')
    expect(index).toBe(0)
  })

  it('de la récompense à l’album : le geste retour va au monde, pas dans la partie finie', async () => {
    await visit('#/', '#/monde/nombres', '#/jeu/compter', '#/album/pokemon')
    expect(at()).toBe('#/album/pokemon')
    await swipeBack()
    expect(at()).toBe('#/monde/nombres')
  })

  it('le geste retour, puis un autre jeu : les boutons marchent toujours', async () => {
    await visit('#/', '#/monde/nombres', '#/jeu/compter')
    await swipeBack()
    expect(at()).toBe('#/monde/nombres')
    await visit('#/jeu/train', '#/')
    expect(at()).toBe('#/')
    expect(index).toBe(0)
  })

  it.each([
    ['#/monde/nombres', 1],
    ['#/album', 2],
  ])('deux touchers très rapides sur un lien vers %s ne comptent que pour un', async (hash, place) => {
    await visit('#/', '#/monde/nombres', '#/jeu/compter')
    await Promise.all([screens.click(hash), screens.click(hash)])
    await settle()
    expect(at()).toBe(hash)
    expect(index).toBe(place)
    await visit('#/')
    expect(at()).toBe('#/')
    expect(index).toBe(0)
  })

  it('les onglets de l’album, puis l’accueil', async () => {
    await visit('#/', '#/album', '#/album/pokemon', '#/album', '#/album/pokemon', '#/')
    expect(at()).toBe('#/')
    expect(index).toBe(0)
  })

  it('l’appli rechargée dans un jeu : « Retour » marche encore', async () => {
    await visit('#/', '#/monde/nombres', '#/jeu/compter')
    vi.resetModules()
    router = await import('../src/lib/router.js')
    router.defineRoute(/^#\//, () => void screens.push(at()))
    let click
    router.startRouter({ addEventListener: (_, fn) => (click = fn) })
    click({ target: { closest: () => ({ getAttribute: () => '#/monde/nombres' }) }, preventDefault() {} })
    await settle()
    expect(at()).toBe('#/monde/nombres')
    expect(index).toBe(1)
  })
})
