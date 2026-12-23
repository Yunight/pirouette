// Petits outils sans dépendance au DOM (utilisables dans les tests).

export const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const sample = (arr, n) => shuffle(arr).slice(0, n)

export const range = (min, max) => Array.from({ length: max - min + 1 }, (_, i) => min + i)

/** Choisit un élément en évitant ceux joués récemment (si possible). */
export function pickAvoiding(arr, recent = [], key = (x) => x) {
  const pool = arr.filter((x) => !recent.includes(key(x)))
  return pick(pool.length ? pool : arr)
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Espace insécable devant ? ! : ; et dans les guillemets : le signe ne part pas seul à la ligne. */
export function typo(s) {
  return s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
}

export function escapeHtml(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
}

export const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1)

// Devant un nom féminin, la voix lirait « vingt-et-un perles » : on écrit le nombre en lettres.
const FEMININE_ONES = {
  21: 'vingt-et-une',
  31: 'trente-et-une',
  41: 'quarante-et-une',
  51: 'cinquante-et-une',
  61: 'soixante-et-une',
  81: 'quatre-vingt-une',
}

/** "un"/"une" pour 1 (et « vingt-et-une »…), sinon le chiffre (lu correctement par la synthèse vocale). */
export const nb = (n, feminine = false) =>
  n === 1 ? (feminine ? 'une' : 'un') : feminine && FEMININE_ONES[n] ? FEMININE_ONES[n] : String(n)

/**
 * « de » devant un nom : « de pommes », mais « d'étoiles », « d'Emma » (jamais d'élision devant un h : « de haricots »),
 * « du chat » pour « le chat » et « des bananes » pour « les bananes ».
 */
export function de(word) {
  if (/^le\s/i.test(word)) return `du ${word.slice(3)}`
  if (/^les\s/i.test(word)) return `des ${word.slice(4)}`
  return /^[aeiouyéèêëàâîïôûœ]/i.test(word) ? `d'${word}` : `de ${word}`
}

/** « c'est la tomate », « ce sont les cerises ». */
export const itIs = (name) => (/^les\s/i.test(name) ? `ce sont ${name}` : `c'est ${name}`)

/** Le nom sans son article : « les tulipes » → « tulipes », « l'avion » → « avion ». */
export const bareName = (name) => name.replace(/^(?:(?:les|la|le)\s+|l['’])/i, '')

/** Accord simple singulier / pluriel. */
export const noun = (n, singular, plural) => (n > 1 ? plural : singular)

/**
 * Réponses numériques proches de la bonne, sans doublon, dans [min, max] (s'il en manque, on repart de min).
 * step : l'écart entre les choix (10 si tout est en dizaines, sinon la réponse serait la seule à finir par 0).
 */
export function numberChoices(answer, count, min, max, spread = 2, step = 1) {
  const set = new Set([answer])
  let guard = 0
  while (set.size < count && guard++ < 300) {
    const delta = step * rand(-spread, spread)
    const v = answer + delta
    if (delta !== 0 && v >= min && v <= max) set.add(v)
  }
  for (let v = min + ((answer - min) % step); set.size < count && v <= max; v += step) set.add(v)
  return shuffle([...set])
}

/** Indices de palettes pastel distinctes pour colorer des cartes. */
export const palettes = (n) => sample([0, 1, 2, 3, 4, 5], n)

/**
 * La meilleure taille de pièce pour ranger n pièces dans une boîte W × H :
 * on essaie chaque nombre de colonnes et on garde les plus grandes pièces.
 * ratio = largeur / hauteur d'une pièce ; maxW = largeur à ne pas dépasser.
 */
export function fitPieces(n, W, H, gap, maxW, ratio = 1) {
  let best = { w: 0, h: 0, cols: 1 }
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols)
    const w = Math.min(maxW, (W - gap * (cols - 1)) / cols, ((H - gap * (rows - 1)) / rows) * ratio)
    if (w > best.w) best = { w, h: w / ratio, cols }
  }
  return { ...best, w: Math.max(0, Math.floor(best.w)), h: Math.max(0, Math.floor(best.h)) }
}
