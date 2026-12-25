// L'appli installée : son icône et l'image montrée à l'ouverture.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { startupLinks } from '../scripts/demarrage-plugin.mjs'

const pngSize = (file) => {
  const data = readFileSync(`public/${file}`)
  return `${data.readUInt32BE(16)}x${data.readUInt32BE(20)}`
}

describe('l’appli installée', () => {
  it('chaque icône du manifeste existe, à la taille annoncée', () => {
    const { icons } = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'))
    for (const { src, sizes } of icons) expect(pngSize(src), src).toBe(sizes)
    expect(icons.map((i) => i.purpose)).toContain('maskable')
  })

  it('les images de la page existent', () => {
    for (const [, file] of readFileSync('index.html', 'utf8').matchAll(/(?:href|src)="\/([\w-]+\.(?:png|webp))"/g))
      expect(existsSync(`public/${file}`), file).toBe(true)
  })

  it('chaque écran d’Apple a son image, debout et couché', () => {
    const files = readdirSync('public/demarrage')
    const links = startupLinks(files)
    expect(links.length).toBe(files.length)
    expect(new Set(links.map((l) => l.attrs.media)).size).toBe(files.length)
    for (const file of files) {
      const [, w, h, ratio] = file.match(/(\d+)x(\d+)@(\d)/)
      expect(files).toContain(`${h}x${w}@${ratio}.jpg`)
    }
    expect(startupLinks(['2360x1640@2.jpg'])[0].attrs.media).toBe(
      '(device-width: 820px) and (device-height: 1180px) and (-webkit-device-pixel-ratio: 2) and (orientation: landscape)',
    )
  })
})
