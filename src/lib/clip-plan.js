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

/**
 * Les morceaux qui disent toute la phrase (déjà coupée à ses silences), ou null s'il en manque un :
 * on ne mélange pas deux voix dans une même phrase. has(clé) : ce morceau est-il enregistré ? Chaque morceau : { key, gap, part }, gap = silence avant, en ms ; part = numéro de la partie de phrase.
 */
export function planClips(parts, pauseMs, has) {
  const plan = []
  let gap = 0
  for (const [index, part] of parts.entries()) {
    // Les mots, chacun avec sa ponctuation : « lapin ! ».
    const words = part.match(/[^\s]*[\p{L}\d][^\s]*(\s+[^\s\p{L}\d]+(?=\s|$))*/gu) ?? []
    const keys = cover(words, has)
    if (!keys) return null
    for (const { key, end } of keys) {
      plan.push({ key, gap, part: index })
      gap = /[.!?…:;]\s*»?$/.test(end) ? SENTENCE_MS : /,$/.test(end) ? COMMA_MS : 0
    }
    gap = plan.length ? Math.max(gap, SENTENCE_MS) + pauseMs : 0
  }
  return plan.length ? plan : null
}

/** « fusée commence par la lettre effe » : le moins de morceaux possible, donc les plus longs. Null s'il en manque un. */
function cover(words, has) {
  const best = Array(words.length + 1).fill(null)
  best[words.length] = []
  for (let from = words.length - 1; from >= 0; from--) {
    for (let to = words.length; to > from; to--) {
      if (!best[to] || (best[from] && best[to].length + 1 >= best[from].length)) continue
      const key = clipKey(words.slice(from, to).join(' '))
      if (has(key)) best[from] = [{ key, end: words[to - 1] }, ...best[to]]
    }
  }
  return best[0]
}
