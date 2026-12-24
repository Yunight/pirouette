// Les animations décoratives restent indépendantes de la logique et du score.
import { animate } from 'motion/mini'
import { store } from './store.js'

const reduced = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
export const calm = () => !!reduced?.matches || store.state.settings.motion === 'calm'
export const lively = () => !calm() && store.state.settings.motion === 'lively'
const running = new Map()

export function stopGesture(el) {
  const control = running.get(el)
  if (control) {
    running.delete(el)
    control.cancel()
  }
}

// Une seule transformation par articulation, même en cas de touchers rapprochés.
export function gesture(el, frames, duration = 0.42, delay = 0) {
  if (!el?.isConnected || !el.animate || calm() || document.hidden) return
  stopGesture(el)
  const control = animate(el, { transform: frames }, { duration, delay, ease: 'easeInOut' })
  running.set(el, control)
  const clear = () => {
    if (running.get(el) === control) {
      running.delete(el)
      el.style.removeProperty('transform')
    }
  }
  control.finished.then(clear, clear)
}

export function travel(from, to, duration = 0.34) {
  if (!from || !to || calm()) return
  const a = from.getBoundingClientRect()
  const b = to.getBoundingClientRect()
  // Dans une scène agrandie (lib/fit.js), un pixel du dessin en vaut plusieurs à l'écran.
  const zoom = to.currentCSSZoom || 1
  const x = (a.left - b.left + (a.width - b.width) / 2) / zoom
  const y = (a.top - b.top + (a.height - b.height) / 2) / zoom
  gesture(to, [`translate(${x}px, ${y}px) scale(.85)`, 'translate(0px, 0px) scale(1)'], duration)
}

export function syncMotion() {
  const root = document.documentElement
  root.dataset.motion = calm() ? 'calm' : lively() ? 'lively' : 'normal'
  root.toggleAttribute('data-motion-paused', document.hidden)
  if (calm() || document.hidden) {
    for (const el of running.keys()) stopGesture(el)
  }
}

export function installMotion() {
  syncMotion()
  reduced?.addEventListener?.('change', syncMotion)
  document.addEventListener('visibilitychange', syncMotion)
  window.addEventListener('storage', syncMotion)
}

export function bounce(el, delay = 0) {
  gesture(el, ['scale(1)', 'scale(1.16)', 'scale(.97)', 'scale(1)'], 0.38, delay)
}

export function rewards(root) {
  if (calm()) return
  const stars = root.querySelectorAll('.reward-star.on')
  stars.forEach((star, i) => {
    gesture(
      star,
      ['scale(.15) rotate(-30deg)', 'scale(1.18) rotate(6deg)', 'scale(1) rotate(0deg)'],
      0.4,
      0.28 + i * 0.3,
    )
  })
  const end = 0.45 + stars.length * 0.3
  bounce(root.querySelector('.level-up'), end)
  root.querySelectorAll('.pochette-art').forEach((art, i) => {
    gesture(
      art,
      ['rotate(0deg)', 'rotate(-8deg)', 'rotate(7deg)', 'rotate(-4deg)', 'rotate(0deg)'],
      0.62,
      end + 0.25 + i * 0.36,
    )
  })
}

export function illustrate(root) {
  if (calm()) return
  const groups = root.querySelectorAll('.story-box')
  groups.forEach((box, i) => {
    const start = box.classList.contains('story-gone') ? 'translateY(-8px)' : `translateX(${i ? 12 : -12}px)`
    gesture(box, [start, 'translate(0px,0px)'], 0.38, 0.1)
  })
  root.querySelectorAll('.obj-crossed').forEach((item, i) => {
    gesture(item, ['translateY(0px)', 'translateY(-6px)', 'translateY(0px)'], 0.36, 0.18 + i * 0.06)
  })
}
