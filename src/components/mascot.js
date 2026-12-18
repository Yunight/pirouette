// Pirouette, la petite chouette qui accompagne l'enfant.
import { onTalk } from '../lib/speech.js'

export function mascotSvg() {
  return `
  <svg class="mascot" viewBox="0 0 120 124" aria-hidden="true">
    <ellipse cx="60" cy="118" rx="30" ry="5" fill="rgb(59 42 74 / .12)" class="mascot-shadow"/>
    <g class="mascot-body">
      <path d="M30 34 L37 9 L52 30 Z" fill="#6f4ef0"/>
      <path d="M90 34 L83 9 L68 30 Z" fill="#6f4ef0"/>
      <g class="wing wing-l"><ellipse cx="22" cy="74" rx="10" ry="20" fill="#6f4ef0" transform="rotate(18 22 74)"/></g>
      <g class="wing wing-r"><ellipse cx="98" cy="74" rx="10" ry="20" fill="#6f4ef0" transform="rotate(-18 98 74)"/></g>
      <ellipse cx="60" cy="68" rx="41" ry="45" fill="#8b6cff"/>
      <ellipse cx="60" cy="85" rx="27" ry="24" fill="#ffd9a8"/>
      <path d="M47 80 q4.5 4.5 9 0 M64 80 q4.5 4.5 9 0 M55 91 q4.5 4.5 9 0" stroke="#eab37a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <g class="eyes">
        <circle cx="43" cy="51" r="15.5" fill="#fff"/>
        <circle cx="77" cy="51" r="15.5" fill="#fff"/>
        <g class="pupils">
          <circle cx="45" cy="53" r="7.5" fill="#2b2140"/>
          <circle cx="79" cy="53" r="7.5" fill="#2b2140"/>
          <circle cx="47.6" cy="50.2" r="2.6" fill="#fff"/>
          <circle cx="81.6" cy="50.2" r="2.6" fill="#fff"/>
        </g>
      </g>
      <circle cx="31" cy="68" r="5.5" fill="#ff8fab" opacity=".75"/>
      <circle cx="89" cy="68" r="5.5" fill="#ff8fab" opacity=".75"/>
      <g class="beak"><path d="M54 63 L66 63 L60 73 Z" fill="#ffb020" stroke="#f59f00" stroke-width="1.5" stroke-linejoin="round"/></g>
      <path d="M48 111 l-4 6 M52 112 v7 M56 111 l4 6 M64 111 l-4 6 M68 112 v7 M72 111 l4 6" stroke="#ffb020" stroke-width="3.2" stroke-linecap="round"/>
    </g>
  </svg>`
}

/**
 * Branche l'animation de la mascotte : elle parle quand la voix parle,
 * saute de joie ou penche la tête quand on se trompe.
 */
export function bindMascot(wrapper) {
  let moodTimer
  const off = onTalk((isTalking) => wrapper.classList.toggle('is-talking', isTalking))
  return {
    mood(name, ms = 1400) {
      wrapper.classList.remove('is-happy', 'is-oops')
      void wrapper.offsetWidth // relance l'animation
      wrapper.classList.add(`is-${name}`)
      clearTimeout(moodTimer)
      moodTimer = setTimeout(() => wrapper.classList.remove(`is-${name}`), ms)
    },
    destroy() {
      off()
      clearTimeout(moodTimer)
    },
  }
}
