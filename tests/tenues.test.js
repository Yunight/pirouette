import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { clothes, collars, featherColors, glasses, hats, outfitPresets, tipColors } from '../src/data/maison.js'
import { garment, piece } from '../src/data/tenues.js'
import { mascotSvg } from '../src/components/mascot.js'
import { store } from '../src/lib/store.js'

const lists = { chapeau: hats, habit: clothes, lunettes: glasses, cou: collars }

test('chaque habit a son dessin et sa place, et le premier choix n’est rien', () => {
  for (const [kind, options] of Object.entries(lists)) {
    expect(garment(kind, 0)).toBe('')
    for (let i = 1; i < options.length; i++) {
      expect(piece(`${kind}-${i}`), `${kind}-${i}`).toBeTruthy()
      expect(garment(kind, i)).not.toMatch(/undefined|NaN/)
    }
    expect(piece(`${kind}-${options.length}`), `${kind} : un dessin sans choix`).toBeUndefined()
  }
})

test('chaque couleur de plumes a tous ses morceaux', () => {
  featherColors.forEach((_, i) => ['tete', 'corps', 'aile'].forEach((n) => expect(piece(`${n}-${i}`)).toBeTruthy()))
  tipColors.forEach((_, i) => ['aigrettes', 'bouts'].forEach((n) => expect(piece(`${n}-${i}`)).toBeTruthy()))
})

test('les choix déjà enregistrés gardent leur numéro', () => {
  expect(hats[7].name).toBe('Bonnet de Noël')
  expect(clothes[5].name).toBe('Salopette')
  expect(collars[8].name).toBe('Flocon')
  expect(glasses[5].name).toBe('Givrées')
})

test('toutes les tenues s’affichent, et un vieux réglage aussi', () => {
  const before = store.state.settings
  for (const { hat, ...owl } of [...outfitPresets.map((o) => o.values), { hat: 99, clothes: -1 }, { hat: 2 }]) {
    store.state.settings = { ...before, hat, owl }
    expect(mascotSvg()).not.toMatch(/undefined|NaN/)
  }
  store.state.settings = { ...before, hat: undefined, owl: undefined }
  expect(mascotSvg()).toContain('tete-0')
  store.state.settings = before
  expect(existsSync('public/favicon.png')).toBe(true)
})
