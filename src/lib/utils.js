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

export function escapeHtml(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
}

export const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1)

/** "un"/"une" pour 1, sinon le chiffre (lu correctement par la synthèse vocale). */
export const nb = (n, feminine = false) => (n === 1 ? (feminine ? 'une' : 'un') : String(n))

/** Accord simple singulier / pluriel. */
export const noun = (n, singular, plural) => (n > 1 ? plural : singular)

/** Réponses numériques proches de la bonne, sans doublon, dans [min, max]. */
export function numberChoices(answer, count, min, max, spread = 2) {
  const set = new Set([answer])
  let guard = 0
  while (set.size < count && guard++ < 300) {
    const delta = rand(-spread, spread)
    const v = answer + delta
    if (delta !== 0 && v >= min && v <= max) set.add(v)
  }
  for (let v = min; set.size < count && v <= max; v++) set.add(v)
  return shuffle([...set])
}

/** Indices de palettes pastel distinctes pour colorer des cartes. */
export const palettes = (n) => sample([0, 1, 2, 3, 4, 5], n)
