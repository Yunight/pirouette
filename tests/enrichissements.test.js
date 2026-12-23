import { expect, it } from 'vitest'
import { store } from '../src/lib/store.js'
import { finishChapter } from '../src/views/histoires.js'
import { carnet } from '../src/views/carnet.js'
import { advance } from '../src/views/studio/ecriture.js'

it('seule la mission en cours fait avancer le récit, une seule fois', () => {
  store.updateSettings({ mission: { book: 0, step: 0, game: 'compter' } })
  expect(finishChapter('robot')).toBe(false)
  expect(finishChapter('compter')).toBe(true)
  expect(finishChapter('compter')).toBe(false)
  expect(store.state.settings.chapters[0]).toBe(1)
})

it('un modèle consulté protège le niveau et une activité terminée figure dans le carnet', () => {
  store.setLevel('compter', 4)
  store.finishRound('compter', 1, 5, 10, true)
  expect(store.game('compter').level).toBe(4)
  store.touch('ecriture')
  expect(carnet(store.state)).not.toContain('Mon écriture')
  store.finishActivity('ecriture', { stars: 1 })
  expect(carnet(store.state)).toContain('Mon écriture')
})

it('ne valide pas un saut vers la fin du tracé ni un geste hors piste', () => {
  const points = Array.from({ length: 40 }, (_, i) => ({ x: i * 3, y: 0 }))
  expect(advance(points, 0, points[39], 16)).toBe(0)
  expect(advance(points, 2, { x: 15, y: 20 }, 16)).toBe(2)
  expect(advance(points, 2, points[6], 16)).toBe(6)
})
