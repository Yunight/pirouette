// Confettis pour fêter les bonnes réponses.
import confetti from 'canvas-confetti'

const COLORS = ['#ff7a59', '#4cb8ff', '#ffc93c', '#2ecc71', '#9b7bff', '#ff8fab']

function originOf(el) {
  const r = el?.getBoundingClientRect?.()
  if (!r) return { x: 0.5, y: 0.6 }
  return { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight }
}

export function burst(el) {
  confetti({
    particleCount: 45,
    spread: 75,
    startVelocity: 32,
    scalar: 1.1,
    ticks: 140,
    origin: originOf(el),
    colors: COLORS,
    disableForReducedMotion: true,
  })
}

export function celebrate() {
  const opts = { particleCount: 90, spread: 80, startVelocity: 50, ticks: 220, colors: COLORS, disableForReducedMotion: true }
  confetti({ ...opts, angle: 60, origin: { x: 0, y: 0.75 } })
  confetti({ ...opts, angle: 120, origin: { x: 1, y: 0.75 } })
  setTimeout(() => confetti({ ...opts, particleCount: 60, spread: 120, origin: { x: 0.5, y: 0.35 } }), 350)
}
