// Récupère sur PokéAPI (https://pokeapi.co) le nom français des Pokémon des générations 1 et 2,
// et écrit src/data/pokemon-names.js. À relancer seulement si on ajoute une génération :
//   node scripts/pokemon-names.mjs
// Les noms sont gardés dans l'appli (elle marche sans internet) ; les images, elles,
// viennent du dépôt d'images de PokéAPI au moment où on les affiche.
import { writeFileSync } from 'node:fs'

const LAST = 251 // 1 à 151 : génération 1 ; 152 à 251 : génération 2

async function frenchName(id) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}/`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      return data.names.find((n) => n.language.name === 'fr').name
    } catch (err) {
      if (attempt >= 3) throw new Error(`Pokémon ${id} : ${err.message}`)
      await new Promise((r) => setTimeout(r, 1000 * attempt))
    }
  }
}

const names = []
for (let start = 1; start <= LAST; start += 10) {
  const ids = Array.from({ length: Math.min(10, LAST - start + 1) }, (_, i) => start + i)
  names.push(...(await Promise.all(ids.map(frenchName))))
}

const lines = []
for (let i = 0; i < names.length; i += 8) lines.push('  ' + names.slice(i, i + 8).map((n) => JSON.stringify(n)).join(', ') + ',')
writeFileSync(
  new URL('../src/data/pokemon-names.js', import.meta.url),
  `// Généré par scripts/pokemon-names.mjs depuis PokéAPI : ne pas modifier à la main.
// Nom français des Pokémon n° 1 à ${LAST}, dans l'ordre du Pokédex (POKEMON_NAMES[0] = n° 1).
export const POKEMON_NAMES = [
${lines.join('\n')}
]
`,
)
console.log(`${names.length} noms écrits. Premier : ${names[0]}, dernier : ${names.at(-1)}`)
