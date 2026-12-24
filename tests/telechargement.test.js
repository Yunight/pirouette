// La barre de téléchargement : ce qu'elle montre selon ce que dit la copie hors ligne.
import { describe, expect, it } from 'vitest'
import { trackDownload } from '../src/lib/download-bar.js'

const says = (done, more) => ({ version: 'a', phase: 'installation', done, total: 100, ...more })

describe('la barre de téléchargement', () => {
  it('avance de l’installation aux voix sans repartir de zéro', () => {
    const receive = trackDownload()
    expect(receive(says(0))).toBe(0)
    expect(receive(says(20))).toBe(0.2)
    expect(receive(says(60, { phase: 'voix' }))).toBe(0.6)
    expect(receive(says(100, { phase: 'voix', stop: true }))).toBe(1)
    // Le rangement est redemandé : rien de nouveau à montrer.
    expect(receive(says(100, { phase: 'voix', stop: true }))).toBeNull()
  })

  it('tout est déjà dans la tablette : pas de barre', () => {
    expect(trackDownload()(says(100, { phase: 'voix', stop: true }))).toBeNull()
  })

  it('ne compte que ce qui manque, et ne recule jamais', () => {
    const receive = trackDownload()
    expect(receive(says(80))).toBe(0)
    expect(receive(says(90))).toBe(0.5)
    expect(receive(says(85))).toBe(0.5)
  })

  it('pendant une mise à jour, l’ancienne version ne brouille pas la barre', () => {
    const receive = trackDownload()
    receive(says(50, { version: 'ancienne', phase: 'voix' }))
    expect(receive(says(90, { version: 'nouvelle' }))).toBe(0)
    expect(receive(says(60, { version: 'ancienne', phase: 'voix' }))).toBeNull()
    expect(receive(says(95, { version: 'nouvelle' }))).toBe(0.5)
  })

  it('internet coupé : la barre se range, et revient au prochain essai', () => {
    const receive = trackDownload()
    receive(says(0))
    expect(receive(says(40, { stop: true }))).toBeNull()
    expect(receive(says(40, { phase: 'voix' }))).toBe(0)
    expect(receive(says(70, { phase: 'voix' }))).toBe(0.5)
  })
})
