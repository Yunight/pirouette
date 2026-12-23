// L'étoile à attraper : elle avance sur le tracé, juste devant le doigt.
const LEAD = 76 // écart à l'écran entre le doigt et l'étoile, en pixels : elle dépasse du doigt
const SIZE = 22 // rayon de l'étoile à l'écran, en pixels

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

/** Découpe un chemin SVG en points réguliers, pour savoir où en est le doigt. */
export function samplePath(path) {
  const length = path.getTotalLength()
  const n = Math.max(1, Math.ceil(length / 3))
  return Array.from({ length: n + 1 }, (_, i) => path.getPointAtLength((length * i) / n))
}

// Compare la position au tronçon suivant, jamais à une boucle éloignée du tracé.
export function advance(samples, index, point, tolerance) {
  let nearest = tolerance
  let next = index
  for (let i = index; i < Math.min(index + 9, samples.length); i++) {
    const d = dist(point, samples[i])
    if (d < nearest) {
      nearest = d
      next = i
    }
  }
  return next
}

/**
 * Où poser l'étoile : le premier point du tracé assez loin du doigt pour rester visible.
 * Si le tracé fait demi-tour avant, elle attend à la pointe, pour que l'enfant ne coupe pas le virage.
 */
export function leadIndex(points, index, distance) {
  let far = index
  let reach = 0
  for (let i = index; i < points.length; i++) {
    const d = dist(points[i], points[index])
    if (d >= distance) return i
    if (d > reach) {
      reach = d
      far = i
    } else if (reach >= distance * 0.6 && d < reach * 0.95) return far
  }
  return points.length - 1
}

export function traceStar(layer) {
  const star = document.createElementNS(layer.namespaceURI, 'path')
  const corner = (i) => {
    const radius = i % 2 ? 0.52 : 1
    const angle = (i * Math.PI) / 5 - Math.PI / 2
    return `${(radius * Math.cos(angle)).toFixed(3)} ${(radius * Math.sin(angle)).toFixed(3)}`
  }
  star.setAttribute('d', `M${Array.from({ length: 10 }, (_, i) => corner(i)).join('L')}Z`)
  star.setAttribute('class', 'trace-star')
  star.setAttribute('visibility', 'hidden')
  layer.append(star)
  return {
    place(points, index, scale) {
      const p = points[leadIndex(points, index, LEAD / scale)]
      star.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${SIZE / scale})`)
      star.setAttribute('visibility', 'visible')
    },
    hide: () => star.setAttribute('visibility', 'hidden'),
  }
}

/** Cadre la feuille sur ce qu'il faut tracer, pour l'agrandir autant que l'écran le permet. */
export function zoomTo(svg, box, { pad = 16, width = 0, height = 0 } = {}) {
  const w = Math.max(width, box.width + pad * 2)
  const h = Math.max(height, box.height + pad * 2)
  svg.setAttribute('viewBox', [box.x + box.width / 2 - w / 2, box.y + box.height / 2 - h / 2, w, h].join(' '))
}
