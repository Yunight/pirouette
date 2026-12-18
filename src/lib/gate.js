// Barrière parentale : l'espace parents s'ouvre par un appui long (2 secondes).
let unlocked = false

export const parentsUnlocked = () => unlocked
export const unlockParents = () => (unlocked = true)
export const lockParents = () => (unlocked = false)

/** Appui long sur un bouton, avec un anneau de progression (.hold-ring). */
export function bindHold(btn, ms, onDone, onShort) {
  const ring = btn.querySelector('.hold-ring')
  let t0 = 0
  let raf = 0
  let done = false
  let holding = false

  const reset = () => {
    cancelAnimationFrame(raf)
    holding = false
    btn.classList.remove('holding')
    ring?.style.setProperty('--value', '0')
  }
  const tick = () => {
    const p = Math.min(1, (performance.now() - t0) / ms)
    ring?.style.setProperty('--value', String(Math.round(p * 100)))
    if (p >= 1) {
      done = true
      reset()
      onDone()
    } else {
      raf = requestAnimationFrame(tick)
    }
  }
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    done = false
    holding = true
    t0 = performance.now()
    btn.classList.add('holding')
    raf = requestAnimationFrame(tick)
  })
  btn.addEventListener('pointerup', () => {
    if (!holding) return
    const held = performance.now() - t0
    reset()
    if (!done && held < 500) onShort?.()
  })
  btn.addEventListener('pointerleave', reset)
  btn.addEventListener('pointercancel', reset)
  btn.addEventListener('contextmenu', (e) => e.preventDefault())
}
