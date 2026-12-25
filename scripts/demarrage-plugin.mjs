// Plugin Vite : l'image que l'iPhone et l'iPad montrent à l'ouverture de l'appli installée, à la place d'un écran blanc.
// Il en faut une par taille d'écran, au pixel près : public/demarrage/LxH@E.jpg (scripts/dessins/icones.py).
import { readdirSync } from 'node:fs'

export function startupLinks(files) {
  return files.flatMap((file) => {
    const [, w, h, ratio] = file.match(/^(\d+)x(\d+)@(\d)\.jpg$/)?.map(Number) ?? []
    if (!w) return []
    // Pour iOS, la largeur de l'appareil est toujours celle de l'écran debout.
    const [short, long] = [Math.min(w, h) / ratio, Math.max(w, h) / ratio]
    const media = `(device-width: ${short}px) and (device-height: ${long}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: ${w > h ? 'landscape' : 'portrait'})`
    return [{ tag: 'link', attrs: { rel: 'apple-touch-startup-image', media, href: `./demarrage/${file}` }, injectTo: 'head' }]
  })
}

export function startup() {
  return { name: 'pirouette-demarrage', transformIndexHtml: () => startupLinks(readdirSync('public/demarrage')) }
}
