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

/** Charge des images à l'avance, dans l'ordre donné, quelques-unes à la fois. Ne rate jamais. */
export async function preload(urls) {
  const queue = [...new Set(urls)].filter(Boolean)
  const worker = async () => {
    while (queue.length) await load(queue.shift())
  }
  await Promise.all(Array.from({ length: AT_ONCE }, worker))
}
