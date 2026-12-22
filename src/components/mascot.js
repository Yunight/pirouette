import {store} from '../lib/store.js'
import { calm, gesture, lively, stopGesture } from '../lib/animation.js'
// Pirouette, la petite chouette qui accompagne l'enfant.
import { onTalk } from '../lib/speech.js'

export function mascotSvg() {
  return `
  <svg class="mascot" viewBox="0 0 120 124" aria-hidden="true">
    <ellipse cx="60" cy="118" rx="30" ry="5" fill="rgb(59 42 74 / .12)" class="mascot-shadow"/>
    <g class="mascot-body"><g class="owl-pose">
      <path d="M30 34 L37 9 L52 30 Z" fill="#6f4ef0"/>
      <path d="M90 34 L83 9 L68 30 Z" fill="#6f4ef0"/>
      <g class="wing wing-l"><ellipse cx="22" cy="74" rx="10" ry="20" fill="#6f4ef0" transform="rotate(18 22 74)"/></g>
      <g class="wing wing-r"><ellipse cx="98" cy="74" rx="10" ry="20" fill="#6f4ef0" transform="rotate(-18 98 74)"/></g>
      <ellipse cx="60" cy="68" rx="41" ry="45" fill="#8b6cff"/>
      <ellipse cx="60" cy="85" rx="27" ry="24" fill="#ffd9a8"/>
      <path d="M47 80 q4.5 4.5 9 0 M64 80 q4.5 4.5 9 0 M55 91 q4.5 4.5 9 0" stroke="#eab37a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <g class="owl-face"><g class="eyes">
        <circle cx="43" cy="51" r="15.5" fill="#fff"/>
        <circle cx="77" cy="51" r="15.5" fill="#fff"/>
        <g class="pupils">
          <circle cx="45" cy="53" r="7.5" fill="#2b2140"/>
          <circle cx="79" cy="53" r="7.5" fill="#2b2140"/>
          <circle cx="47.6" cy="50.2" r="2.6" fill="#fff"/>
          <circle cx="81.6" cy="50.2" r="2.6" fill="#fff"/>
        </g>
      </g>
      <path class="owl-smile" d="M34 54 Q43 40 52 54 M68 54 Q77 40 86 54" fill="none" stroke="#382558" stroke-width="4" stroke-linecap="round"/>
      <g class="blush"><circle cx="31" cy="68" r="5.5" fill="#ff8fab" opacity=".75"/>
      <circle cx="89" cy="68" r="5.5" fill="#ff8fab" opacity=".75"/>
      </g>
      <path class="jaw" d="M55 65 Q60 76 65 65Z" fill="#803e54"/>
      <g class="beak"><path d="M54 63 L66 63 L60 73 Z" fill="#ffb020" stroke="#f59f00" stroke-width="1.5" stroke-linejoin="round"/></g>
      </g>
      <path d="M48 111 l-4 6 M52 112 v7 M56 111 l4 6 M64 111 l-4 6 M68 112 v7 M72 111 l4 6" stroke="#ffb020" stroke-width="3.2" stroke-linecap="round"/>
      ${['','<path d="M37 5L49 15L60 1L71 15L83 5L78 25H42Z" fill="#ffd442" stroke="#e69329" stroke-width="2"/>','<path d="M40 23Q60 -21 80 23Z" fill="#ff687d"/><rect x="34" y="19" width="52" height="7" rx="3" fill="#ffb5ab"/>','<path d="M42 22L60 0L78 22Z" fill="#28b8a7"/><ellipse cx="60" cy="22" rx="32" ry="5" fill="#37d8ac"/>'][store.state.settings.hat]||''}
    </g></g>
    <g class="owl-love" fill="#ff5981" stroke="#fff" stroke-width="1.5">
      <path d="M96 23 C74 8 96 1 96 11 C101 1 117 12 96 23Z"/>
    </g>
  </svg>`
}

export function bindMascot(wrapper) {
  const part = (name) => wrapper.querySelector('.' + name)
  const pose = part('owl-pose')
  const face = part('owl-face')
  const eyes = part('eyes')
  const pupils = part('pupils')
  const jaw = part('jaw')
  const shadow = part('mascot-shadow')
  const controller = new AbortController()
  const options = { signal: controller.signal, passive: true }
  let reset,
    blink,
    rest,
    frame,
    lastWord = 0
  let talking = false
  let destroyed = false

  const active = () => !destroyed && wrapper.isConnected && !document.hidden && !calm()
  function scheduleBlink() {
    clearTimeout(blink)
    if (!active()) return
    blink = setTimeout(
      () => {
        if (!active()) return
        if (!wrapper.dataset.mood) gesture(eyes, ['scaleY(1)', 'scaleY(.08)', 'scaleY(1)'], 0.16)
        scheduleBlink()
      },
      2800 + Math.random() * 4200,
    )
  }

  function mood(name, ms = 1050) {
    if (!active()) return
    clearTimeout(reset)
    wrapper.dataset.mood = name
    reset = setTimeout(() => delete wrapper.dataset.mood, ms)
    if (name === 'oops' || name === 'think') {
      gesture(face, ['rotate(0deg)', 'rotate(-9deg)', 'rotate(-6deg)', 'rotate(0deg)'], 0.85)
      return
    }
    const hello = name === 'hello'
    const dance = name === 'dance'
    const height = lively() ? 17 : 10
    gesture(
      pose,
      hello
        ? ['translateY(-32px) rotate(-8deg)', 'translateY(0px) scale(1.05,.94)', 'translateY(-5px)', 'translateY(0px)']
        : [
            'scale(1)',
            'scale(1.06,.92)',
            `translateY(-${height}px) rotate(${dance ? -12 : -4}deg)`,
            dance ? 'translateY(-7px) rotate(12deg)' : 'scale(1.04,.96)',
            'scale(1)',
          ],
      dance ? 0.88 : 0.62,
    )
    gesture(shadow, ['scaleX(1)', 'scaleX(.65)', 'scaleX(1)'], 0.62)
    for (const [wing, sign] of [
      ['wing-l', 1],
      ['wing-r', -1],
    ]) {
      const angles = hello && sign === -1 ? [0, 98, 68, 95, 0] : [0, 50, 16, 42, 0]
      gesture(
        part(wing),
        angles.map((a) => `rotate(${a * sign}deg)`),
        0.68,
      )
    }
    if (name === 'love')
      gesture(
        part('owl-love'),
        ['translateY(10px) scale(0)', 'translateY(0px) scale(1)', 'translateY(-10px) scale(0)'],
        0.88,
      )
  }

  function wake() {
    clearTimeout(rest)
    wrapper.classList.remove('owl-rest')
    if (active() && lively() && wrapper.closest('.home,.splash')) {
      rest = setTimeout(() => {
        if (active() && !talking) wrapper.classList.add('owl-rest')
      }, 30000)
    }
  }

  function look(e) {
    if (!active() || frame || wrapper.dataset.mood || (e.type === 'pointermove' && !lively())) return
    frame = requestAnimationFrame(() => {
      frame = null
      if (!active()) return
      const r = wrapper.getBoundingClientRect()
      const x = e.clientX - r.left - r.width / 2
      const y = e.clientY - r.top - r.height / 2
      const k = 3 / Math.max(48, Math.hypot(x, y))
      pupils.style.transform = `translate(${x * k}px, ${y * k}px)`
    })
  }
  function center() {
    cancelAnimationFrame(frame)
    frame = null
    pupils.style.removeProperty('transform')
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      wake()
      look(e)
    },
    options,
  )
  document.addEventListener('pointermove', look, options)
  document.addEventListener('pointerup', center, options)
  document.addEventListener('pointercancel', center, options)
  document.addEventListener('pointerleave', center, options)
  document.addEventListener(
    'visibilitychange',
    () => {
      center()
      scheduleBlink()
      wake()
    },
    options,
  )

  const off = onTalk((value, event) => {
    if (destroyed) return
    if (talking !== value) {
      talking = value
      wrapper.classList.toggle('is-talking', value)
      wrapper.classList.remove('word-sync')
      wake()
    }
    if (!active() || !value) return
    if (event === 'word') {
      const now = performance.now()
      if (now - lastWord < 100) return
      lastWord = now
      wrapper.classList.add('word-sync')
      gesture(jaw, ['scaleY(1)', 'scaleY(1.9)', 'scaleY(1)'], 0.21)
    } else if (!wrapper.dataset.mood) {
      gesture(face, ['rotate(0deg)', 'rotate(4deg)', 'rotate(0deg)'], 0.5)
    }
  })
  scheduleBlink()
  wake()
  if (wrapper.classList.contains('is-happy')) mood('dance')
  return {
    mood,
    destroy() {
      destroyed = true
      controller.abort()
      off()
      clearTimeout(blink)
      clearTimeout(rest)
      clearTimeout(reset)
      center()
      wrapper.querySelectorAll('svg *').forEach(stopGesture)
    },
  }
}
