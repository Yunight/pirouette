// Quels morceaux enregistrés disent une phrase. À part de clips.js pour servir aussi à scripts/voix/, sans navigateur.
const COMMA_MS = 40
const SENTENCE_MS = 160

/** « Bravo ! » et « bravo, » désignent le même morceau. */
export const clipKey = (text) =>
  text
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/[«»"+]/g, ' ')
    .replace(/\s*[.!?…:;,]+(\s+|$)/g, ', ')
    .replace(/\s+/g, ' ')
    .replace(/[,\s]+$/, '')
    .trim()

/** Coupe une phrase à sa ponctuation. */
export const splitPieces = (text) => text.split(/(?<=[.!?…:;,])\s+/).filter((p) => /[\p{L}\d]/u.test(p))

/**
 * Les morceaux qui disent toute la phrase (déjà coupée à ses silences), ou null s'il en manque un :
 * on ne mélange pas deux voix dans une même phrase. Chaque morceau : { key, gap }, gap = silence avant, en ms.
 */
export function planClips(parts, pauseMs, entries) {
  if (!entries) return null
  const plan = []
  let gap = 0
  for (const part of parts) {
    // Les mots, chacun avec sa ponctuation : « lapin ! ».
    const words = part.match(/[^\s]*[\p{L}\d][^\s]*(\s+[^\s\p{L}\d]+(?=\s|$))*/gu) ?? []
    const keys = cover(words, entries)
    if (!keys) return null
    for (const { key, end } of keys) {
      plan.push({ key, gap })
      gap = /[.!?…:;]\s*»?$/.test(end) ? SENTENCE_MS : /,$/.test(end) ? COMMA_MS : 0
    }
    gap = plan.length ? Math.max(gap, SENTENCE_MS) + pauseMs : 0
  }
  return plan.length ? plan : null
}

/** « fusée commence par la lettre effe » : le moins de morceaux possible, donc les plus longs. Null s'il en manque un. */
function cover(words, entries) {
  const best = Array(words.length + 1).fill(null)
  best[words.length] = []
  for (let from = words.length - 1; from >= 0; from--) {
    for (let to = words.length; to > from; to--) {
      if (!best[to] || (best[from] && best[to].length + 1 >= best[from].length)) continue
      const key = clipKey(words.slice(from, to).join(' '))
      if (Object.hasOwn(entries, key)) best[from] = [{ key, end: words[to - 1] }, ...best[to]]
    }
  }
  return best[0]
}
