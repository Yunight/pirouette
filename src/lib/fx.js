import { calm, lively } from './animation.js'
// Confettis pour fêter les bonnes réponses.
import confetti from 'canvas-confetti'

const COLORS = ['#ff7a59', '#4cb8ff', '#ffc93c', '#2ecc71', '#9b7bff', '#ff8fab']

function originOf(el) {
  const r = el?.getBoundingClientRect?.()
  if (!r) return { x: 0.5, y: 0.6 }
  return { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight }
}

export function burst(el) {
  if (calm() || document.hidden) return
  confetti({
    particleCount: lively() ? 40 : 14,
    spread: 75,
    startVelocity: 32,
    scalar: 1.1,
    ticks: 75,
    origin: originOf(el),
    colors: COLORS,
    disableForReducedMotion: true,
  })
}

export function celebrate() {
  if (calm() || document.hidden) return
  const opts = {
    particleCount: lively() ? 70 : 30,
    spread: 80,
    startVelocity: 50,
    ticks: 220,
    colors: COLORS,
    disableForReducedMotion: true,
  }
  confetti({ ...opts, angle: 60, origin: { x: 0, y: 0.75 } })
  confetti({ ...opts, angle: 120, origin: { x: 1, y: 0.75 } })
  if (lively())
    setTimeout(
      () =>
        lively() &&
        !document.hidden &&
        confetti({ ...opts, particleCount: 60, spread: 120, origin: { x: 0.5, y: 0.35 } }),
      350,
    )
}
