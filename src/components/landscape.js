// Le pays de Pirouette : le paysage de l'écran « Jouer » et de la récompense.
// Il suit l'heure de la tablette : le matin, le jour, le soir, la nuit (couleurs dans src/paysage.css).

export function dayPart(hour = new Date().getHours()) {
  if (hour >= 6 && hour < 10) return 'matin'
  if (hour >= 10 && hour < 17) return 'jour'
  if (hour >= 17 && hour < 20) return 'soir'
  return 'nuit'
}

const cloud = (n) => `
  <svg class="cloud cloud-${n}" viewBox="0 0 200 90">
    <path fill="var(--cloud-2)" d="M38 84a29 29 0 0 1-3-58 45 45 0 0 1 82-7 34 34 0 0 1 47 23 21 21 0 0 1-3 42z"/>
    <path fill="var(--cloud)" d="M38 76a25 25 0 0 1-1-50 42 42 0 0 1 77-6 31 31 0 0 1 44 23 17 17 0 0 1-2 33z"/>
  </svg>`

const round = (x, y, s) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-6" y="-40" width="12" height="46" rx="6" fill="var(--trunk)"/>
    <circle cy="-72" r="42" fill="var(--leaf-2)"/>
    <circle cx="4" cy="-76" r="37" fill="var(--leaf)"/>
    <ellipse cx="13" cy="-91" rx="13" ry="8" fill="#fff" opacity=".2" transform="rotate(28 13 -91)"/>
  </g>`

const pine = (x, y, s) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-5" y="-18" width="10" height="24" rx="5" fill="var(--trunk)"/>
    <path d="M0-128q7 0 11 9l30 88q5 17-12 17h-58q-17 0-12-17l30-88q4-9 11-9z" fill="var(--leaf-2)"/>
    <path d="M0-128q7 0 11 9l30 88q5 17-12 17H4q16-60-4-114z" fill="var(--leaf)" opacity=".5"/>
  </g>`

const flower = (x, y, s, color) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0 0V-24" stroke="var(--leaf-2)" stroke-width="5" stroke-linecap="round"/>
    <g fill="${color}">${[0, 72, 144, 216, 288].map((a) => `<circle cy="-9.5" r="7.5" transform="translate(0 -32) rotate(${a})"/>`).join('')}</g>
    <circle cy="-32" r="5.5" fill="#fff3c4"/>
  </g>`

const corner = (side) => `
  <svg class="land-corner land-corner-${side}" viewBox="0 0 260 170">
    <path d="M-20 180V96q22-46 62-24 22-40 62-10 36-14 46 24 34 0 38 38 22 14 16 56z" fill="var(--leaf-2)"/>
    <path d="M-20 180v-56q26-34 58-10 26-26 54 0 34-8 42 26 30 6 30 40z" fill="var(--leaf)"/>
    ${flower(74, 158, 1.05, '#ff8fb8')}${flower(128, 168, 0.85, '#ffc83d')}${flower(182, 172, 0.95, '#fff')}
  </svg>`

const STARS = [[6, 14, 5], [15, 34, 3], [24, 10, 4], [36, 24, 3], [47, 8, 5], [58, 30, 3], [67, 13, 4], [90, 36, 4], [94, 10, 3], [80, 44, 3], [9, 50, 3]]

/**
 * rays : un soleil de rayons qui tourne doucement derrière le sujet (récompense).
 * backdrop : le décor immobile de tous les écrans, aux couleurs du monde (src/monde.css) et sans l'heure.
 */
export function landscape({ rays = false, backdrop = false } = {}) {
  return `
  <div class="landscape${backdrop ? ' backdrop"' : `" data-time="${dayPart()}"`} aria-hidden="true">
    ${backdrop ? '' : `<div class="land-stars">${STARS.map(([x, y, r]) => `<i style="left:${x}%;top:${y}%;--s:${r}px"></i>`).join('')}</div>`}
    <div class="land-sun"></div>
    ${
      rays
        ? `<svg class="land-rays" viewBox="-100 -100 200 200">
             <defs><radialGradient id="land-rays" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100">
               <stop offset=".1" stop-color="var(--ray)" stop-opacity=".8"/><stop offset="1" stop-color="var(--ray)" stop-opacity="0"/>
             </radialGradient></defs>
             <path fill="url(#land-rays)" d="${Array.from({ length: 12 }, (_, i) => {
               const at = (deg) => [Math.cos((deg * Math.PI) / 180) * 100, Math.sin((deg * Math.PI) / 180) * 100].map((v) => v.toFixed(1)).join(' ')
               return `M0 0L${at(i * 30)}L${at(i * 30 + 15)}Z`
             }).join('')}"/>
           </svg>`
        : ''
    }
    ${cloud(1)}${cloud(2)}${backdrop ? '' : cloud(3)}
    <svg class="land-back" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice">
      <path fill="var(--far)" d="M-400 420V150C-300 70-160 60-40 110S140 60 290 70 420 130 550 90 720 20 880 90 1080 80 1240 100 1500 60 1600 150V420Z"/>
      ${pine(250, 128, 0.62)}${pine(205, 122, 0.8)}${pine(960, 118, 0.8)}${pine(1008, 124, 0.62)}
      <path fill="var(--mid)" d="M-400 420V210C-240 140-60 150 70 190S300 250 440 220 640 170 790 200 1000 140 1160 175 1450 170 1600 240V420Z"/>
      ${round(92, 206, 1)}${round(20, 200, 0.72)}${round(1098, 184, 1.05)}${round(1180, 196, 0.76)}${round(330, 236, 0.6)}
    </svg>
    <svg class="land-front" viewBox="0 0 100 100" preserveAspectRatio="none">
      <path fill="var(--near-2)" d="M0 100V30Q50-30 100 30V100Z"/>
      <path fill="var(--near)" d="M0 100V38Q50-22 100 38V100Z"/>
    </svg>
    ${corner('left')}${corner('right')}
  </div>`
}
