// La sauvegarde : anciennes sauvegardes, deux fenêtres ouvertes, stockage en panne, montée de niveau.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const KEY = 'pirouette:v1'
let disk
let listeners

/** Ouvre l'appli : charge store.js avec le stockage du faux navigateur. */
async function openApp() {
  vi.resetModules()
  return (await import('../src/lib/store.js')).store
}
const fire = (type, event = {}) => listeners.filter(([t]) => t === type).forEach(([, fn]) => fn(event))

beforeEach(() => {
  disk = new Map()
  listeners = []
  vi.stubGlobal('localStorage', { getItem: (k) => disk.get(k) ?? null, setItem: (k, v) => disk.set(k, v) })
  vi.stubGlobal('addEventListener', (type, fn) => listeners.push([type, fn]))
  vi.stubGlobal('document', { visibilityState: 'visible', addEventListener: (type, fn) => listeners.push([type, fn]) })
})
afterEach(() => vi.unstubAllGlobals())

describe('charger la sauvegarde', () => {
  it('garde une ancienne sauvegarde et complète ce qui manque', async () => {
    disk.set(KEY, JSON.stringify({ profile: { name: 'Lina' }, stars: 12, stickers: ['s1'], games: { compter: { level: 4 } }, settings: { rate: 0.8 } }))
    const store = await openApp()
    expect(store.state.profile.name).toBe('Lina')
    expect(store.state.stars).toBe(12)
    expect(store.game('compter').level).toBe(4)
    expect(store.state.settings).toMatchObject({ rate: 0.8, voice: true, sound: true })
    expect(store.state.pokemon).toEqual([])
  })

  it('une sauvegarde illisible ne bloque pas l’appli', async () => {
    disk.set(KEY, '{oups')
    const store = await openApp()
    expect(store.state.stars).toBe(0)
  })
})

describe('deux fenêtres ouvertes en même temps', () => {
  it('l’autre fenêtre a joué : on reprend sa progression au lieu de l’écraser', async () => {
    const parent = await openApp()
    const parentListeners = listeners
    listeners = []
    const child = await openApp()
    child.addStars(15)
    child.setLevel('compter', 4)
    listeners = parentListeners
    fire('storage', { key: KEY })
    parent.updateSettings({ rate: 0.7 })
    const saved = JSON.parse(disk.get(KEY))
    expect(saved.stars).toBe(15)
    expect(saved.games.compter.level).toBe(4)
    expect(saved.settings.rate).toBe(0.7)
  })

  it('une fenêtre endormie relit la sauvegarde à son réveil', async () => {
    const store = await openApp()
    disk.set(KEY, JSON.stringify({ stars: 9 }))
    fire('visibilitychange')
    expect(store.state.stars).toBe(9)
  })

  it('stockage plein : au réveil, on garde ce que l’enfant vient de gagner', async () => {
    disk.set(KEY, JSON.stringify({ stars: 5 }))
    const store = await openApp()
    vi.stubGlobal('localStorage', {
      getItem: (k) => disk.get(k) ?? null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    })
    store.addStars(3)
    fire('visibilitychange')
    expect(store.state.stars).toBe(8)
  })
})

describe('changer de niveau', () => {
  it.each([
    [5, 3, 4],
    [4, 3, 4],
    [3, 3, 3],
    [2, 3, 2],
    [0, 1, 1],
    [5, 10, 10],
  ])('%i bonnes réponses du premier coup sur 5, au niveau %i : niveau %i', async (firstTry, level, after) => {
    const store = await openApp()
    store.setLevel('compter', level)
    store.finishRound('compter', firstTry, 5, 10)
    expect(store.game('compter').level).toBe(after)
  })
})
