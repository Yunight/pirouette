import { readFileSync, readdirSync } from 'node:fs'
import { expect, test } from 'vitest'
import { advised } from '../src/lib/shortcuts.js'
import { menuGames, WORLDS } from '../src/games/index.js'

const css = readdirSync('src', { recursive: true })
  .filter((f) => f.endsWith('.css'))
  .map((f) => [f, readFileSync(`src/${f}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')])
const px = (n, unit) => Math.abs(n) * (unit === 'rem' ? 16 : 1)

test('un texte prend une des huit tailles, jamais une taille écrite à la main', () => {
  // Au-dessus de 48 px, ou en px dans un dessin SVG, ce sont des lettres et des images à jouer.
  const wrong = css.flatMap(([file, text]) =>
    [...text.matchAll(/font-size:\s*(\d*\.?\d+)rem\s*[;}!]/g)].filter((m) => m[1] <= 3).map((m) => `${file} : ${m[0]}`),
  )
  expect(wrong).toEqual([])
})

test('une taille qui suit l’écran ne descend jamais sous 16 px', () => {
  const wrong = css.flatMap(([file, text]) =>
    [...text.matchAll(/font-size:\s*clamp\((\d*\.?\d+)rem/g)].filter((m) => m[1] < 1).map((m) => `${file} : ${m[0]}`),
  )
  expect(wrong).toEqual([])
})

test('les espacements fixes vont de 4 en 4 pixels', () => {
  const wrong = css.flatMap(([file, text]) =>
    [...text.matchAll(/(?<![\w-])(?:margin|padding|gap|row-gap|column-gap)(?:-\w+)*:\s*([^;}]+)/g)]
      .filter((m) => !m[1].includes('('))
      .flatMap((m) => [...m[1].matchAll(/(?<![\w.])-?(\d*\.?\d+)(rem|px)\b/g)].filter((v) => px(v[1], v[2]) !== 2 && px(v[1], v[2]) % 4).map(() => `${file} : ${m[0]}`)),
  )
  expect(wrong).toEqual([])
})

test('Pirouette conseille deux jeux dans chaque monde très rempli, et aucun ailleurs', () => {
  for (const id of Object.keys(WORLDS)) {
    const games = menuGames(id).map((g) => g.id)
    const picks = advised(id, {})
    expect(picks, id).toHaveLength(games.length > 12 ? 2 : 0)
    for (const pick of picks) expect(games, id).toContain(pick)
  }
})

test('les jeux conseillés avancent avec l’enfant', () => {
  expect(advised('nombres', {})).toEqual(['compter', 'formes'])
  expect(advised('nombres', { compter: { rounds: 1, last: 10 } })).toEqual(['formes', 'comparer'])
  // Une notion à revoir passe devant.
  expect(advised('nombres', { compter: { rounds: 1, last: 10, concepts: [{ due: 50 }] } }, 100)).toEqual(['compter', 'formes'])
  // Tout est déjà fini : les jeux laissés de côté depuis le plus longtemps.
  const all = Object.fromEntries(['compter', 'formes', 'comparer', 'panier', 'suites', 'additions'].map((id, i) => [id, { rounds: 1, last: 100 - i }]))
  expect(advised('nombres', all, 0)).toEqual(['additions', 'suites'])
})
