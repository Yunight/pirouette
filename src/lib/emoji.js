// Les émojis dessinés : les dessins de Pirouette (src/dessins), et Fluent Emoji (Microsoft, licence MIT,
// version « plate ») pour ceux qui n'en ont pas (flèches, ronds de couleur…). La même image sur un iPad,
// une tablette Android ou un ordinateur, et jamais de carré vide sur une vieille tablette.
// Les jeux écrivent leurs émojis comme du texte ; dès qu'un émoji arrive à l'écran, il est remplacé par
// son dessin (avant que l'écran ne s'affiche : on ne le voit pas changer). La voix lit toujours le texte.
// Les dessins viennent de scripts/emoji-plugin.mjs : seuls ceux des émojis de l'appli y sont. Ils arrivent
// dans un fichier à part, chargé pendant l'écran « Jouer » : l'appli démarre aussi vite qu'avant.

let DRAWINGS = null

const EMOJI_RE = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*/gu
const HAS_EMOJI = /\p{Extended_Pictographic}/u
const SVG_NS = 'http://www.w3.org/2000/svg'
// Ces éléments gardent leur texte tel quel.
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'TITLE', 'OPTION', 'NOSCRIPT'])

const isEmoji = (e) => e.includes('\uFE0F') || e.includes('\u200D') || /^\p{Emoji_Presentation}/u.test(e)
const keyOf = (e) => e.replace(/\uFE0F/g, '')
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Les adresses des dessins de Pirouette pour ces émojis, ou pour tous ceux de l'appli. */
export function drawingUrls(emojis = Object.keys(DRAWINGS ?? {})) {
  return emojis.map((e) => DRAWINGS?.[keyOf(e)]).filter((d) => typeof d === 'string')
}

let uid = 0

/** Le dessin d'un émoji : [viewBox, contenu SVG] (les id internes sont rendus uniques), ou null. */
function drawing(e) {
  if (!DRAWINGS || !isEmoji(e)) return null
  const d = DRAWINGS[keyOf(e)]
  if (!d) return null
  // Un dessin de Pirouette : l'adresse d'une image.
  if (typeof d === 'string') return ['0 0 32 32', `<image href="${d}" width="32" height="32"/>`]
  let [viewBox, body] = d
  if (body.includes('id="')) {
    const s = `-e${++uid}`
    body = body
      .replace(/id="([^"]+)"/g, `id="$1${s}"`)
      .replace(/url\(#([^)]+)\)/g, `url(#$1${s})`)
      .replace(/href="#([^"]+)"/g, `href="#$1${s}"`)
  }
  return [viewBox, body]
}

/** Le dessin d'un émoji en SVG, à écrire dans du HTML (null s'il n'y en a pas). */
export function emojiSvg(e, cls = '') {
  const d = drawing(e)
  return d ? `<svg class="emo ${cls}" viewBox="${d[0]}" role="img" aria-label="${e}">${d[1]}</svg>` : null
}

const images = new Map()
const waiting = new Set()
/**
 * Le dessin d'un émoji en image, pour un canvas (les tampons du dessin libre).
 * null tant que l'image n'est pas prête, ou s'il n'y a pas de dessin.
 */
export function emojiImage(e, onReady) {
  if (!DRAWINGS) {
    // Les dessins ne sont pas encore là : on redemandera quand ils arriveront.
    if (onReady) waiting.add(onReady)
    return null
  }
  if (!images.has(e)) {
    const d = drawing(e)
    if (!d) {
      images.set(e, null)
    } else {
      const img = new Image()
      img.onload = () => onReady?.()
      const own = DRAWINGS[keyOf(e)]
      // Une image dans une image ne se charge pas : le dessin de Pirouette est donné tel quel.
      if (typeof own === 'string') img.src = own
      else img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="${SVG_NS}" viewBox="${d[0]}" width="128" height="128">${d[1]}</svg>`)}`
      images.set(e, img)
    }
  }
  const img = images.get(e)
  return img?.complete && img.naturalWidth ? img : null
}

/**
 * Un émoji seul dans un <text> de SVG (centré sur x, y, de la taille font-size) : on le remplace
 * par le dessin, à la même place.
 */
function swapSvgText(node) {
  const text = node.parentNode
  if (text.nodeName !== 'text' || text.childNodes.length !== 1) return
  const e = node.nodeValue.trim()
  const d = [...e.matchAll(EMOJI_RE)].length === 1 && e.match(EMOJI_RE)[0] === e ? drawing(e) : null
  const size = parseFloat(text.getAttribute('font-size'))
  if (!d || !(size > 0)) return
  const x = parseFloat(text.getAttribute('x')) || 0
  const y = parseFloat(text.getAttribute('y')) || 0
  const left = text.getAttribute('text-anchor') === 'middle' ? x - size / 2 : x
  const top = text.getAttribute('dominant-baseline') === 'central' ? y - size / 2 : y - size * 0.85
  const tpl = document.createElement('template')
  tpl.innerHTML = `<svg><svg class="emo-in-svg ${text.getAttribute('class') ?? ''}" x="${left}" y="${top}" width="${size}" height="${size}" viewBox="${d[0]}" role="img" aria-label="${e}">${d[1]}</svg></svg>`
  text.replaceWith(tpl.content.firstChild.firstChild)
}

/** Remplace les émojis d'un nœud de texte par leurs dessins. */
function swapText(node) {
  const text = node.nodeValue
  const parent = node.parentNode
  if (!text || !parent || !HAS_EMOJI.test(text) || SKIP.has(parent.nodeName)) return
  if (parent.namespaceURI === SVG_NS) return swapSvgText(node)
  if (parent.closest?.('[data-keep-emoji]')) return
  let html = ''
  let last = 0
  for (const m of text.matchAll(EMOJI_RE)) {
    const svg = emojiSvg(m[0])
    if (!svg) continue
    html += escapeHtml(text.slice(last, m.index)) + svg
    last = m.index + m[0].length
  }
  if (!last) return
  const tpl = document.createElement('template')
  tpl.innerHTML = html + escapeHtml(text.slice(last))
  node.replaceWith(tpl.content)
}

function scan(root) {
  if (root.nodeType === Node.TEXT_NODE) return swapText(root)
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const found = []
  for (let n = walker.nextNode(); n; n = walker.nextNode()) if (HAS_EMOJI.test(n.nodeValue)) found.push(n)
  found.forEach(swapText)
}

/**
 * Charge les dessins, redessine les émojis déjà à l'écran, puis tous ceux qui arrivent.
 * Sans les dessins (fichier introuvable), les émojis de la tablette restent : rien ne casse.
 */
export function startEmoji(root = document.body) {
  return import('virtual:fluent-emoji')
    .then(({ default: drawings }) => {
      DRAWINGS = drawings
      scan(root)
      new MutationObserver((changes) => {
        for (const c of changes) {
          if (c.type === 'characterData') swapText(c.target)
          else c.addedNodes.forEach(scan)
        }
      }).observe(root, { childList: true, subtree: true, characterData: true })
      waiting.forEach((f) => f())
      waiting.clear()
    })
    .catch(() => {})
}
