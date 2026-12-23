import { store } from '../lib/store.js'
import { featherColors, optionIndex } from '../data/maison.js'
import { calm, gesture, lively, stopGesture } from '../lib/animation.js'
// Pirouette, la petite chouette qui accompagne l'enfant.
import { onTalk } from '../lib/speech.js'

const headwear = [
  '',
  '<path d="M37 5L49 15L60 1L71 15L83 5L78 25H42Z" fill="#ffd442" stroke="#e69329" stroke-width="2"/>',
  '<path d="M40 23Q60 -21 80 23Z" fill="#ff687d"/><rect x="34" y="19" width="52" height="7" rx="3" fill="#ffb5ab"/>',
  '<path d="M42 22L60 0L78 22Z" fill="#28b8a7"/><ellipse cx="60" cy="22" rx="32" ry="5" fill="#37d8ac"/>',
  '<ellipse cx="62" cy="17" rx="27" ry="12" fill="#ee698a" transform="rotate(-12 62 17)"/><path d="M60 7l-4 -5" stroke="#a23355" stroke-width="4" stroke-linecap="round"/>',
  '<g fill="#fff1ea" stroke="#ca789b" stroke-width="2"><ellipse cx="47" cy="12" rx="7" ry="16" transform="rotate(-14 47 12)"/><ellipse cx="73" cy="12" rx="7" ry="16" transform="rotate(14 73 12)"/></g><path d="M39 24q21 -8 42 0" fill="none" stroke="#f59bbd" stroke-width="5"/>',
  '<path d="M60 1l5 8 9 2-6 7 1 9-9-4-9 4 1-9-6-7 9-2Z" fill="#fff08c" stroke="#d8913a" stroke-width="2"/>',
  `<g>
    <path d="M31 25Q36 5 54 3Q75 -1 89 21L83 25Q72 16 69 13L75 28Z" fill="#d63f52" stroke="#a42b47" stroke-width="2"/>
    <path d="M33 24Q57 16 78 24" fill="none" stroke="#fff9ee" stroke-width="10" stroke-linecap="round"/>
    <circle cx="87" cy="21" r="6" fill="#fff9ee"/>
  </g>`,
  `<g fill="none" stroke="#965a3b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M43 32Q28 24 27 5M34 22Q20 18 18 11M29 15Q37 11 35 4M77 32Q92 24 93 5M86 22Q100 18 102 11M91 15Q83 11 85 4"/>
    <path d="M40 25Q59 14 80 25" stroke="#a93348" stroke-width="4"/>
  </g>`,
  `<g>
    <path d="M33 27Q37 3 62 3Q75 3 89 12Q76 11 73 26Z" fill="#3ba878" stroke="#296c53" stroke-width="2"/>
    <path d="M31 25l9-8 9 6 9-7 9 7 11-5 2 12H32Z" fill="#e75256"/>
    <circle cx="90" cy="12" r="5" fill="#ffd974"/>
  </g>`,
  `<g>
    <path d="M21 43C21 2 99 2 99 43" fill="none" stroke="#477bba" stroke-width="5"/>
    <g fill="#e4f6ff" stroke="#6bace1" stroke-width="2.5"><rect x="14" y="35" width="17" height="27" rx="8"/><rect x="89" y="35" width="17" height="27" rx="8"/></g>
  </g>`,
]
const eyewear = [
  '',
  '<g stroke="#44305e" stroke-width="3.5" fill="none"><circle cx="43" cy="51" r="16"/><circle cx="77" cy="51" r="16"/><path d="M59 50h3"/></g>',
  '<g fill="none" stroke="#de4679" stroke-width="3.5"><path d="M43 62C17 47 37 34 43 46C52 35 68 48 43 62Z"/><path d="M77 62C51 47 71 34 77 46C86 35 102 48 77 62Z"/><path d="M58 50h4"/></g>',
  '<g fill="#352a52"><path d="M27 44h32v9q0 12-15 12T27 53Zm34 0h32v9q0 12-15 12T61 53Z"/><path d="M58 48h4v5h-4Z"/></g><path d="M33 51l8-3m26 3 8-3" stroke="#a4b1ef" stroke-width="2"/>',
  `<g fill="none" stroke="#d49725" stroke-width="3.1" stroke-linejoin="round">
    <path d="M43 36l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Zm34 0 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z"/>
    <path d="M57 49h6"/>
  </g>`,
  `<g fill="none" stroke="#5184c3" stroke-width="3">
    <rect x="28" y="37" width="30" height="27" rx="10"/><rect x="62" y="37" width="30" height="27" rx="10"/><path d="M58 48h4"/>
    <path d="M33 44l4-3m31 3 4-3" stroke="#9cdef0" stroke-linecap="round"/>
  </g>`,
]
const neckwear = [
  '',
  '<path d="M60 84Q39 70 40 83t20 4Q81 96 81 82t-21 2Z" fill="#ea587f"/><circle cx="60" cy="84" r="5" fill="#b73361"/>',
  '<path d="M35 76q25 12 50 0l-2 10q-24 9-46 0Zm34 12 13-4 4 23-11 2Z" fill="#35a8c0"/><path d="m76 103 9-2" stroke="#bcebe8" stroke-width="3"/>',
  '<path d="M38 77l22 16 22-16" fill="none" stroke="#e96086" stroke-width="5"/><circle cx="60" cy="95" r="9" fill="#ffd65a" stroke="#df9e36" stroke-width="2"/>',
  '<text x="60" y="96" text-anchor="middle" font-size="24">🌼</text>',
  `<g>
    <path d="M34 76q26 12 52 0l-2 10q-24 10-48 0Zm34 13 13-4 4 22-11 3Z" fill="#bb3652"/>
    <path d="M45 80l-1 10m10-8-1 10m11-10-1 10m10-11-1 9m2 12 10-2" stroke="#ffedd1" stroke-width="2.7"/>
  </g>`,
  `<path d="M39 78q21 13 42 0" fill="none" stroke="#bf364a" stroke-width="5"/>
    <path d="M53 94q4-5 4-9q3-5 6 0q1 6 4 9q-7 3-14 0Z" fill="#ffd660" stroke="#bf7c26" stroke-width="1.5"/><circle cx="60" cy="97" r="2" fill="#bf7c26"/>`,
  `<path d="M60 83Q42 70 41 83t19 3Q80 97 80 82t-20 1Z" fill="#ffd273" stroke="#bb792e" stroke-width="2"/><circle cx="60" cy="84" r="4" fill="#eea645"/>`,
  `<path d="M40 78q20 13 40 0" fill="none" stroke="#829fe9" stroke-width="4"/>
    <path d="M60 83v16m-7-12 14 8m-14 0 14-8" stroke="#558ac0" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M60 83v16m-7-12 14 8m-14 0 14-8" stroke="#f2feff" stroke-width="1.8" stroke-linecap="round"/>`,
]

const clothing = [
  '',
  `<g>
    <path d="M24 79q35 9 72 0l-2 15q-6 19-34 19T26 94Z" fill="#af3d51"/>
    <path d="M28 94h64M35 105h50" stroke="#f6c7ad" stroke-width="3"/>
    <path d="M60 88v17m-7-13 14 8m-14 0 14-8" stroke="#fff4dd" stroke-width="2.3" stroke-linecap="round"/>
  </g>`,
  `<g>
    <path d="M24 78q37 17 72 0l-2 17q-7 18-34 18T26 95Z" fill="#cf384d"/>
    <path d="M28 94q32 10 64 0" stroke="#593749" stroke-width="7" fill="none"/>
    <rect x="54" y="94" width="12" height="9" rx="2" fill="#593749" stroke="#ffda76" stroke-width="3"/>
    <path d="M33 105q27 13 54 0" stroke="#fff4e2" stroke-width="6" stroke-linecap="round" fill="none"/>
  </g>`,
  `<g>
    <path d="M24 78q37 17 72 0l-2 17q-7 18-34 18T26 95Z" fill="#347859"/>
    <path d="M40 84l20 12 19-12M59 96v15" fill="none" stroke="#efcc75" stroke-width="3"/>
    <circle cx="66" cy="100" r="2" fill="#ffdd70"/><circle cx="66" cy="107" r="2" fill="#ffdd70"/>
  </g>`,
  `<g>
    <path d="M31 76q29 18 58 0l11 30q-9-3-18 4q-12-5-22 2q-10-7-22-2q-9-7-18-4Z" fill="#889fe1" stroke="#577bb9" stroke-width="2"/>
    <path d="M60 96v12m-5-9 10 6m-10 0 10-6" stroke="#e9faff" stroke-width="2" stroke-linecap="round"/>
  </g>`,
  `<g fill="#4a77b7">
    <path d="M29 82l15 5 1 7h30l1-7 15-5 2 17q-9 14-33 14T27 99Z"/>
    <path d="M51 99h18q0 10-9 10t-9-10Z" fill="#8bb4e1"/>
    <circle cx="46" cy="94" r="2" fill="#ffdb7d"/><circle cx="74" cy="94" r="2" fill="#ffdb7d"/>
  </g>`,
]

export function mascotSvg() {
  const { hat, owl } = store.state.settings
  const feathers = featherColors[optionIndex(featherColors, owl?.feathers)]
  return `
  <svg class="mascot" viewBox="0 0 120 124" aria-hidden="true">
    <ellipse cx="60" cy="118" rx="30" ry="5" fill="rgb(59 42 74 / .12)" class="mascot-shadow"/>
    <g class="mascot-body"><g class="owl-pose">
      <path d="M30 34 L37 9 L52 30 Z" fill="${feathers.accent}"/>
      <path d="M90 34 L83 9 L68 30 Z" fill="${feathers.accent}"/>
      <g class="wing wing-l"><ellipse cx="22" cy="74" rx="10" ry="20" fill="${feathers.accent}" transform="rotate(18 22 74)"/></g>
      <g class="wing wing-r"><ellipse cx="98" cy="74" rx="10" ry="20" fill="${feathers.accent}" transform="rotate(-18 98 74)"/></g>
      <ellipse cx="60" cy="68" rx="41" ry="45" fill="${feathers.color}"/>
      <ellipse cx="60" cy="85" rx="27" ry="24" fill="#ffd9a8"/>
      <path d="M47 80 q4.5 4.5 9 0 M64 80 q4.5 4.5 9 0 M55 91 q4.5 4.5 9 0" stroke="#eab37a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      ${clothing[optionIndex(clothing, owl?.clothes)]}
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
      ${headwear[optionIndex(headwear, hat)]}
      ${eyewear[optionIndex(eyewear, owl?.glasses)]}
      ${neckwear[optionIndex(neckwear, owl?.collar)]}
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
