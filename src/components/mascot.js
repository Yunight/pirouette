import { store } from '../lib/store.js'
import { clothes, collars, featherColors, glasses, hats, optionIndex, tipColors } from '../data/maison.js'
import { garment, isCape, isHeadband, owlPiece } from '../data/tenues.js'
import { calm, gesture, lively, stopGesture } from '../lib/animation.js'
// Pirouette, la petite chouette qui accompagne l'enfant.
import { onTalk } from '../lib/speech.js'

/** Pirouette, habillée comme l'enfant l'a choisi. Chaque articulation est un groupe : ailes, tête, yeux, bouche. */
export function mascotSvg() {
  const { hat, owl } = store.state.settings
  const feathers = optionIndex(featherColors, owl?.feathers)
  const tips = optionIndex(tipColors, owl?.tips)
  const dressed = optionIndex(clothes, owl?.clothes)
  const clothing = garment('habit', dressed)
  const worn = optionIndex(hats, hat)
  const headgear = garment('chapeau', worn)
  const wing = owlPiece.wing(feathers, tips)
  const wings = `
      <g class="wing wing-l">${wing}</g>
      <g transform="matrix(-1 0 0 1 120 0)"><g class="wing wing-r">${wing}</g></g>`
  return `
  <svg class="mascot" viewBox="0 0 120 124" aria-hidden="true">
    <ellipse cx="60" cy="118" rx="30" ry="5" fill="rgb(59 42 74 / .12)" class="mascot-shadow"/>
    <g class="mascot-body"><g class="owl-pose">
      ${owlPiece.body(feathers)}
      ${isCape(dressed) ? wings + clothing : clothing + wings}
      ${garment('cou', optionIndex(collars, owl?.collar))}
      <g class="owl-face">
        ${isHeadband(worn) ? headgear : ''}
        ${owlPiece.head(feathers)}${owlPiece.tufts(tips)}
        <g class="eyes">
          <g class="eyes-open">
            <circle cx="44.9" cy="46.4" r="12.2" fill="#fff"/>
            <circle cx="75.1" cy="46.4" r="12.2" fill="#fff"/>
            <g class="pupils">
              <circle cx="47.4" cy="46.2" r="6.9" fill="#2b2140"/>
              <circle cx="72.6" cy="46.2" r="6.9" fill="#2b2140"/>
              <circle cx="49.8" cy="43.6" r="2.4" fill="#fff"/>
              <circle cx="75" cy="43.6" r="2.4" fill="#fff"/>
            </g>
          </g>
          <path class="owl-smile" d="M36 49Q45 38 54 49M66 49Q75 38 84 49" fill="none" stroke="#2b2140" stroke-width="3.2" stroke-linecap="round"/>
        </g>
        <g class="beak-open"><g class="jaw">${owlPiece.mouth()}</g>${owlPiece.beak()}</g>
        <g class="beak-closed">${owlPiece.closedBeak()}</g>
        ${garment('lunettes', optionIndex(glasses, owl?.glasses))}
        ${isHeadband(worn) ? '' : headgear}
      </g>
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
    // L'aile droite est le reflet de la gauche : les mêmes angles la lèvent aussi.
    for (const wing of ['wing-l', 'wing-r']) {
      const angles = hello && wing === 'wing-r' ? [0, 118, 88, 115, 0] : [0, 80, 40, 72, 0]
      gesture(
        part(wing),
        angles.map((a) => `rotate(${a}deg)`),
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
      gesture(jaw, ['scaleY(1)', 'scaleY(.6)', 'scaleY(1.1)', 'scaleY(1)'], 0.21)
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
