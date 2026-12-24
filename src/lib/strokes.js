import { scoped } from './profiles.js'
// Les créations de l'atelier (dessin libre, rosace, décor), gardées dans la tablette comme des listes de traits ou d'objets.
const saveKey = (name) => scoped(`pirouette:${name}`)
// Les étoiles et les niveaux partagent la même mémoire (environ 5 millions de caractères) :
// un dessin immense ne doit pas les empêcher de s'enregistrer.
const MAX_CHARS = 1_500_000

export function loadDrawing(name = 'dessin') {
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(saveKey(name)) ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

/** Garde le dessin ; faux s'il est trop grand ou si la mémoire est pleine (le dernier gardé reste). */
export function saveDrawing(strokes, name = 'dessin') {
  try {
    const json = JSON.stringify(strokes)
    if (json.length >= MAX_CHARS) return false
    globalThis.localStorage?.setItem(saveKey(name), json)
    return true
  } catch {
    return false
  }
}
