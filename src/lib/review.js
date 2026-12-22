const byKey = new Set(['trouve-lettre', 'jumelles', 'compter', 'additions', 'soustractions', 'syllabes', 'premier-son'])
export function concept(id, q) {
  const value = q.concept ?? (byKey.has(id) ? q.key : null)
  return value == null ? null : String(value).slice(0, 40)
}

export function recordConcept(g, key, correct, now) {
  if (!key) return
  const items = (g.concepts ??= [])
  const old = items.find((x) => x.key === key)
  const step = correct ? Math.min(3, (old?.step ?? 0) + 1) : 0
  const due = now + [0, 1, 3, 7][step] * 86400000
  g.concepts = [
    { key, step, due, tries: (old?.tries ?? 0) + 1, hits: (old?.hits ?? 0) + Number(correct) },
    ...items.filter((x) => x !== old),
  ].slice(0, 80)
}

// Garder le niveau et les règles de tirage du jeu. Deux révisions au maximum par série.
export function reviewTarget(items, index, now = Date.now()) {
  if (!items || (index !== 1 && index !== 3)) return null
  return items.filter((x) => x.due <= now).sort((a, b) => a.due - b.due)[index === 1 ? 0 : 1]?.key ?? null
}
