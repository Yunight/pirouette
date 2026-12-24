// Quand la voix énumère les réponses (« … | juin | mars »), quelle carte nomme-t-elle ?
// L'enfant ne lit pas : la carte brille pendant qu'on dit son nom.
import { clipKey } from './clip-plan.js'

/**
 * Le numéro du premier morceau où la voix nomme toutes les cartes, l'une après l'autre et dans leur ordre ; -1 sinon.
 * Une carte nommée seule dans la consigne (« Touche | le triangle ! ») ne compte pas : ce serait donner la réponse.
 */
export function namingStart(parts, names) {
  const keys = names.map(clipKey)
  if (keys.length < 2 || keys.some((k) => !k)) return -1
  const said = parts.map(clipKey)
  return said.findIndex((_, i) => keys.every((k, j) => said[i + j] === k))
}

/** Le nom d'une carte tel que la voix le dit. */
export const cardName = (el) => el.getAttribute('aria-label') || (el.querySelector('small') ?? el).textContent.trim()
