// Fabrique les icônes PNG de l'écran d'accueil (iPad, Android) à partir de la chouette.
// Aucune dépendance : formes dessinées pixel par pixel (avec lissage), puis PNG via zlib.
// Usage : node scripts/make-icons.mjs
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))

// La chouette du favicon, dans un carré de 120 unités.
const tri = (a, b, c, color) => ({ color: hex(color), hit: (x, y) => inTriangle([x, y], a, b, c) })
const ell = (cx, cy, rx, ry, color) => ({
  color: hex(color),
  hit: (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1,
})
const OWL = [
  tri([30, 34], [38, 10], [52, 30], '#6f4ef0'),
  tri([90, 34], [82, 10], [68, 30], '#6f4ef0'),
  ell(60, 68, 42, 46, '#8b6cff'),
  ell(60, 84, 27, 25, '#ffd9a8'),
  ell(28, 72, 6, 4, '#ff9ec4'),
  ell(92, 72, 6, 4, '#ff9ec4'),
  ell(43, 52, 16, 16, '#ffffff'),
  ell(77, 52, 16, 16, '#ffffff'),
  ell(45, 54, 7.5, 7.5, '#2b2140'),
  ell(79, 54, 7.5, 7.5, '#2b2140'),
  ell(47.5, 51, 2.4, 2.4, '#ffffff'),
  ell(81.5, 51, 2.4, 2.4, '#ffffff'),
  tri([54, 65], [66, 65], [60, 75], '#ffb020'),
]
const TOP = hex('#ffe9a8')
const BOTTOM = hex('#ffc83d')

function inTriangle(p, a, b, c) {
  const s = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])
  const d1 = s(p, a, b)
  const d2 = s(p, b, c)
  const d3 = s(p, c, a)
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))
}

/** owlShare : hauteur de la chouette par rapport à l'icône. */
function render(size, owlShare) {
  const scale = (size * owlShare) / 104 // la chouette mesure 104 unités de haut
  const cx = size / 2
  const cy = size * 0.52
  const SS = 4 // 4 × 4 échantillons par pixel
  const rows = []
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 3) // octet de filtre 0 puis RGB
    for (let x = 0; x < size; x++) {
      const acc = [0, 0, 0]
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const px = x + (sx + 0.5) / SS
          const py = y + (sy + 0.5) / SS
          const t = py / size
          let color = TOP.map((v, i) => v + (BOTTOM[i] - v) * t)
          const u = (px - cx) / scale + 60
          const v = (py - cy) / scale + 62
          for (const shape of OWL) if (shape.hit(u, v)) color = shape.color
          acc[0] += color[0]
          acc[1] += color[1]
          acc[2] += color[2]
        }
      }
      for (let i = 0; i < 3; i++) row[1 + x * 3 + i] = Math.round(acc[i] / (SS * SS))
    }
    rows.push(row)
  }
  return png(size, size, Buffer.concat(rows))
}

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
function crc32(buf) {
  let c = 0xffffffff
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}
function png(w, h, raw) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0)
  ihdr.writeUInt32BE(h, 4)
  ihdr[8] = 8 // 8 bits par couleur
  ihdr[9] = 2 // RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const out = new URL('../public/', import.meta.url)
const icons = [
  ['apple-touch-icon.png', 180, 0.7],
  ['icon-192.png', 192, 0.7],
  ['icon-512.png', 512, 0.7],
  // Android découpe l'icône (rond, goutte…) : la chouette reste dans la zone sûre.
  ['icon-maskable-512.png', 512, 0.56],
]
for (const [name, size, share] of icons) {
  writeFileSync(new URL(name, out), render(size, share))
  console.log(`${name} ${size}×${size}`)
}
