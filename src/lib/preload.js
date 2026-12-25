// Les images arrivent avant l'écran qui les montre. Sans cela, chaque écran demande les siennes en s'ouvrant
// (22 pour les lettres, plus de 240 pour l'album) : ses cartes restent vides un instant, même quand tout est
// déjà dans la tablette. Ici, le navigateur les garde en mémoire, encore compressées (environ 6 Mo).

const AT_ONCE = 6 // le jeu garde la priorité sur le réseau
const kept = new Map() // sans cette référence, le navigateur pourrait oublier l'image

function load(url) {
  if (!kept.has(url)) {
    kept.set(
      url,
      new Promise((resolve) => {
        const img = new Image()
        img.fetchPriority = 'low'
        img.onload = () => resolve(img)
        img.onerror = () => {
          // Plus d'internet : l'écran la redemandera lui-même, et un prochain passage aussi.
          kept.delete(url)
          resolve(null)
        }
        img.src = url
      }),
    )
  }
  return kept.get(url)
}

// Un moment où la tablette n'a rien d'autre à faire (Safari ne sait pas le dire : une courte pause).
const quiet = () =>
  new Promise((resolve) => {
    if (window.requestIdleCallback) requestIdleCallback(resolve, { timeout: 500 })
    else setTimeout(resolve, 20)
  })

/**
 * Charge des images à l'avance, dans l'ordre donné, quelques-unes à la fois. Ne rate jamais.
 * gently : seulement quand la tablette est tranquille, pour ne pas ralentir l'écran qui s'ouvre.
 */
export async function preload(urls, gently = false) {
  const queue = [...new Set(urls)].filter(Boolean)
  const worker = async () => {
    while (queue.length) {
      if (gently) await quiet()
      await load(queue.shift())
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, worker))
}
