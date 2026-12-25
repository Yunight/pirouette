// La pochette surprise : un vrai coffret dessiné, dont le couvercle s'envole quand l'enfant le touche.
import { calm, gesture } from '../lib/animation.js'
import { sfx } from '../lib/sound.js'
import { store } from '../lib/store.js'
import { icon } from './icon.js'
import { sleep } from '../lib/utils.js'

const LOOKS = {
  violet: { box: ['#9a7bff', '#6a45e0'], lid: ['#b39bff', '#7d5af0'], ribbon: '#25c7c7', ribbon2: '#14a0a8' },
  or: { box: ['#ffd34d', '#f59a12'], lid: ['#ffe48a', '#ffb52e'], ribbon: '#ff5f6d', ribbon2: '#d93a55' },
}

/** look : 'violet' (autocollant) ou 'or' (Pokémon, après un sans-faute). */
export function giftSvg(look = 'violet') {
  const c = LOOKS[look]
  const fill = (id, [a, b]) =>
    `<linearGradient id="gift-${look}-${id}" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
  return `<svg class="gift" viewBox="0 0 140 140" aria-hidden="true">
    <defs>${fill('box', c.box)}${fill('lid', c.lid)}</defs>
    <ellipse cx="70" cy="130" rx="50" ry="6" fill="rgb(40 20 70 / .18)"/>
    <path d="M24 62h92v54q0 12-12 12H36q-12 0-12-12z" fill="url(#gift-${look}-box)"/>
    <path d="M24 62h92v11H24z" fill="rgb(40 20 70 / .16)"/>
    <path d="M59 62h22v66H59z" fill="${c.ribbon}"/><path d="M74 62h7v66h-7z" fill="${c.ribbon2}"/>
    <path d="M32 82v28" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>
    <g class="gift-lid">
      <path d="M70 42Q36 46 30 28 27 10 45 12 62 15 70 42Z" fill="${c.ribbon}"/>
      <path d="M70 42q34 4 40-14 3-18-15-16-17 3-25 30Z" fill="${c.ribbon}"/>
      <path d="M66 38Q46 37 41 27q-2-8 6-7 12 2 19 18Zm8 0q20-1 25-11 2-8-6-7-12 2-19 18Z" fill="${c.ribbon2}"/>
      <rect x="15" y="40" width="110" height="26" rx="9" fill="url(#gift-${look}-lid)"/>
      <path d="M58 40h24v26H58z" fill="${c.ribbon}"/><path d="M75 40h7v26h-7z" fill="${c.ribbon2}"/>
      <path d="M24 48h25" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>
      <circle cx="70" cy="39" r="9.5" fill="${c.ribbon}"/><circle cx="67" cy="36" r="3" fill="#fff" opacity=".45"/>
    </g>
  </svg>`
}

export function giftButton(gold = false) {
  return `<button type="button" class="pochette ${gold ? 'pochette-gold' : ''}" ${gold ? 'data-pokeball' : 'data-pochette'}
    aria-label="${gold ? 'Ouvrir la pochette dorée' : 'Ouvrir la pochette surprise'}">
    <span class="pochette-art">${giftSvg(gold ? 'or' : 'violet')}</span><span class="pochette-label">${gold ? 'Sans-faute ! Un Pokémon !' : 'Touche la pochette surprise !'}</span>
  </button>`
}

/** Le coffret tremble, puis son couvercle s'envole. Se termine quand la surprise peut sortir. */
export async function openGift(button) {
  button.disabled = true
  if (calm()) return
  sfx.rattle()
  gesture(
    button.querySelector('.pochette-art'),
    ['rotate(0deg) scale(1)', 'rotate(-7deg) scale(1.04,.96)', 'rotate(7deg) scale(1.02)', 'rotate(-6deg) scale(1.05,.95)', 'rotate(5deg)', 'rotate(0deg) scale(1.08,.9)'],
    0.42,
  )
  await sleep(400)
  gesture(
    button.querySelector('.gift-lid'),
    ['translate(0px,0px) rotate(0deg)', 'translate(14px,-46px) rotate(24deg)', 'translate(34px,-70px) rotate(58deg)'],
    0.26,
  )
  await sleep(200)
}

/** La surprise, posée sur un halo : elle jaillit du coffret, et un reflet la traverse une fois. */
export const surprise = (picture, name, href, action) => `
  <div class="sticker-reveal">
    <span class="shine">${picture}</span>
    <p class="reveal-name">${name}</p>
    <a href="${href}" class="btn btn-accent rounded-full shadow-pop">${action}</a>
  </div>`

export const stickerSurprise = (sticker) =>
  surprise(`<span class="sticker-big">${sticker.e}</span>`, 'Nouvel autocollant !', `#/album/${sticker.id}`, `${icon('sticker')} Voir mon album`)

/** Ce que dit Pirouette quand l'autocollant sort du coffret ; le dernier de l'album ouvre la chasse aux Pokémon. */
export const stickerLine = (sticker) =>
  `Tu as gagné ${sticker.n} ! ${store.stickersDone ? 'Ton album est complet ! Maintenant, fais un sans faute pour gagner un Pokémon !' : 'Il va dans ton album.'}`
