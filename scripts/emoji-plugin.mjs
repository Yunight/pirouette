// Les émojis de Pirouette ont leurs propres dessins, dans src/dessins (un fichier WebP par émoji, nommé
// d'après son code). Ceux qui n'en ont pas encore gardent celui de Fluent Emoji (Microsoft, licence MIT).
// Ce plugin cherche les émojis écrits dans src/ et index.html, et ne met dans l'appli que leurs dessins
// (le module virtuel « virtual:fluent-emoji »). src/lib/emoji.js les affiche à la place du texte.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const ID = 'virtual:fluent-emoji'
const RESOLVED = '\0' + ID
// Le dossier de l'appli (le serveur peut être lancé depuis un autre dossier).
const ROOT = fileURLToPath(new URL('..', import.meta.url))

/** Un émoji : un pictogramme, avec ses variantes (sélecteur, couleur de peau) et ses assemblages (ZWJ). */
export const EMOJI_RE = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*/gu

/**
 * Seuls les vrais émojis sont redessinés : ceux qui s'affichent en couleur d'eux-mêmes, ceux suivis du
 * sélecteur d'émoji (U+FE0F) et les assemblages. « Nidoran♀ » ou « © » restent du texte.
 */
export const isEmoji = (e) => e.includes('\uFE0F') || e.includes('\u200D') || /^\p{Emoji_Presentation}/u.test(e)

/** La clé d'un émoji, sans le sélecteur U+FE0F (« ✏️ » et « ✏ » sont le même dessin). */
export const emojiKey = (e) => e.replace(/\uFE0F/g, '')

// La licence MIT des dessins Fluent Emoji (https://github.com/microsoft/fluentui-emoji/blob/main/LICENSE).
const NOTICE = `Pirouette utilise :

Fluent Emoji (version « Flat ») — https://github.com/microsoft/fluentui-emoji
Phosphor Icons — https://phosphoricons.com — licence MIT

MIT License

Copyright (c) Microsoft Corporation.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`

const hex = (e) => [...e].map((c) => c.codePointAt(0).toString(16)).join('-')

let set = null
function fluent() {
  if (!set) {
    set = {
      icons: require('@iconify-json/fluent-emoji-flat/icons.json'),
      chars: require('@iconify-json/fluent-emoji-flat/chars.json'),
    }
  }
  return set
}

/** Le dessin Fluent d'un émoji : [viewBox, contenu SVG], ou null. */
export function fluentDrawing(e) {
  const { icons, chars } = fluent()
  const h = hex(e)
  let name = chars[h] ?? chars[h.replace(/-fe0f/g, '')] ?? chars[`${h}-fe0f`]
  if (!name) return null
  if (!icons.icons[name] && icons.aliases?.[name]) name = icons.aliases[name].parent
  const icon = icons.icons[name]
  if (!icon) return null
  return [`0 0 ${icon.width ?? icons.width} ${icon.height ?? icons.height}`, icon.body]
}

/** Le nom du dessin de Pirouette pour un émoji : « 🐶 » → « 1f436.webp ». */
export const drawingName = (e) => `${hex(emojiKey(e))}.webp`

/** Le fichier du dessin de Pirouette, ou null s'il n'existe pas. */
export function ownDrawing(e, root = ROOT) {
  const file = join(root, 'src/dessins', drawingName(e))
  return existsSync(file) ? file : null
}

function sources(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) sources(p, out)
    else if (/\.(js|mjs|html)$/.test(f)) out.push(p)
  }
  return out
}

/** Tous les émojis écrits dans l'appli. */
export function usedEmoji(root = ROOT) {
  const found = new Set()
  for (const file of [...sources(join(root, 'src')), join(root, 'index.html')]) {
    for (const [e] of readFileSync(file, 'utf8').matchAll(EMOJI_RE)) if (isEmoji(e)) found.add(emojiKey(e))
  }
  return found
}

/** Les dessins des émojis de l'appli : ceux de Pirouette (own), sinon ceux de Fluent, et ceux qui manquent. */
export function collect(root) {
  const own = {}
  const drawings = {}
  const missing = []
  for (const e of usedEmoji(root)) {
    const file = ownDrawing(e, root)
    if (file) {
      own[e] = file
      continue
    }
    const d = fluentDrawing(e)
    if (d) drawings[e] = d
    else missing.push(e)
  }
  return { own, drawings, missing }
}

export function fluentEmoji() {
  let known = new Set()
  return {
    name: 'fluent-emoji',
    resolveId: (id) => (id === ID ? RESOLVED : null),
    load(id) {
      if (id !== RESOLVED) return null
      const { own, drawings, missing } = collect()
      known = new Set([...Object.keys(own), ...Object.keys(drawings)])
      if (missing.length) this.warn(`Pas de dessin Fluent pour : ${missing.join(' ')} (ils restent en texte)`)
      // « no-inline » : l'adresse du fichier seulement, pour ne pas alourdir le script.
      const files = Object.entries(own)
      const imports = files.map(([, file], i) => `import d${i} from ${JSON.stringify(`${file.replaceAll('\\', '/')}?no-inline`)}`)
      const entries = files.map(([e], i) => `${JSON.stringify(e)}: d${i}`)
      return `${imports.join('\n')}\nexport default { ...${JSON.stringify(drawings)}, ${entries.join(', ')} }`
    },
    // La licence des dessins (MIT) part avec l'appli, dans licences.txt.
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'licences.txt', source: NOTICE })
    },
    // En développement : un nouvel émoji écrit dans un jeu recharge la liste des dessins.
    handleHotUpdate({ file, read, server }) {
      if (!/\.(js|mjs|html)$/.test(file)) return
      return Promise.resolve(read()).then((text) => {
        const fresh = [...text.matchAll(EMOJI_RE)].map(([e]) => e).filter(isEmoji).map(emojiKey)
        if (fresh.every((e) => known.has(e))) return
        const mod = server.moduleGraph.getModuleById(RESOLVED)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      })
    },
  }
}
