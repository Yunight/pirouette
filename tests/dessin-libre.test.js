// Le dessin libre est gardé dans la tablette ; quand il ne peut plus l'être, l'écran doit le savoir.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loadDrawing, saveDrawing } from '../src/lib/strokes.js'

const line = (points) => ({ t: 'line', c: '#000', w: 0.02, p: Array.from({ length: points }, (_, i) => [(i % 1000) / 1000, 0.123]) })
let disk

beforeEach(() => {
  disk = new Map()
  vi.stubGlobal('localStorage', { getItem: (k) => disk.get(k) ?? null, setItem: (k, v) => disk.set(k, v) })
})
afterEach(() => vi.unstubAllGlobals())

describe('le dessin libre', () => {
  it('se retrouve le lendemain', () => {
    expect(saveDrawing([line(3)])).toBe(true)
    expect(loadDrawing()).toEqual([line(3)])
  })

  it('trop grand pour être gardé : on le dit, et le dernier dessin gardé reste', () => {
    saveDrawing([line(3)])
    expect(saveDrawing([line(200_000)])).toBe(false)
    expect(loadDrawing()).toEqual([line(3)])
  })

  it('mémoire de la tablette pleine : on le dit aussi', () => {
    vi.stubGlobal('localStorage', {
      setItem() {
        throw new Error('QuotaExceededError')
      },
    })
    expect(saveDrawing([line(3)])).toBe(false)
  })

  it('un dessin illisible donne une feuille blanche', () => {
    disk.set('pirouette:dessin', '{oups')
    expect(loadDrawing()).toEqual([])
    disk.set('pirouette:dessin', '{"a":1}')
    expect(loadDrawing()).toEqual([])
  })
})
