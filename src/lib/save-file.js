// Enregistre un fichier JSON : téléchargement sur le Web, choix de l'emplacement sur Android,
// où la WebView ignore les téléchargements.
import { Capacitor, registerPlugin } from '@capacitor/core'

const SaveFile = registerPlugin('SaveFile')

/** Vrai si l'enregistrement est confirmé ; faux s'il est annulé ou si le navigateur n'en dit rien. */
export async function saveFile(name, data) {
  if (Capacitor.getPlatform() === 'android') return (await SaveFile.save({ name, data })).saved
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
  return false
}
