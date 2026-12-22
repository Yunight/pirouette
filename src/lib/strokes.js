import { scoped } from './profiles.js'
// Le dessin libre, gardé dans la tablette comme une liste de traits.
const SAVE_KEY = scoped('pirouette:dessin')
// Les étoiles et les niveaux partagent la même mémoire (environ 5 millions de caractères) :
// un dessin immense ne doit pas les empêcher de s'enregistrer.
const MAX_CHARS = 1_500_000

export function loadDrawing() {
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(SAVE_KEY) ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

/** Garde le dessin ; faux s'il est trop grand ou si la mémoire est pleine (le dernier gardé reste). */
export function saveDrawing(strokes) {
  try {
    const json = JSON.stringify(strokes)
    if (json.length >= MAX_CHARS) return false
    globalThis.localStorage?.setItem(SAVE_KEY, json)
    return true
  } catch {
    return false
  }
}
