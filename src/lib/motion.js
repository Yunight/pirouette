// Les mouvements de Pirouette, avec Motion (https://motion.dev).
// Des ressorts plutôt que des durées fixes : les cartes arrivent en cascade, rebondissent un peu,
// et s'enfoncent sous le doigt comme de vrais objets. Si la tablette demande « moins d'animations »
// (réglage d'accessibilité), rien ne bouge.
import { animate, spring, stagger } from 'motion'
import { animate as start } from 'motion/mini'

import { calm } from './animation.js'
import { tapSound } from './sound.js'
export { calm }

/** Ressort vif, sans rebond : la carte s'enfonce dès que le doigt la touche. */
const PRESS = { type: 'spring', visualDuration: 0.12, bounce: 0 }
/** Ressort joyeux : la carte remonte avec un petit rebond. */
const RELEASE = { type: 'spring', visualDuration: 0.3, bounce: 0.4 }
/** Ressort des arrivées à l'écran. */
const ARRIVE = { type: spring, visualDuration: 0.35, bounce: 0.25 }
/** Toute la cascade part en un tiers de seconde, qu'il y ait 5 cartes ou 40 autocollants. */
const CASCADE = 0.32

// Le mouvement s'écrit en entier dans « transform » : la carte graphique le fait alors toute seule.
// Avec les raccourcis de Motion (x, y, scale), il est recalculé en JavaScript à chaque image, et il
// saccade quand la tablette prépare l'écran suivant. Toujours la même forme, pour passer de l'un à l'autre.
const pose = (scale = 1, y = 0) => `translateY(${y}px) scale(${scale})`

/** Ce qui arrive en cascade quand un écran s'ouvre. */
export const SCREEN_ITEMS = '.trail > section, .world-card, .mission, .dock-btn, .game-entry, .gallery-item, .mem-card, .album-grid > *, .zh-key, .abc-key, .num-key'

// Une fois l'animation finie, on rend la main au CSS (états « choisi », « grisé », « trouvé »…).
// Au plus tard après 1,5 s : une animation interrompue ne prévient pas toujours qu'elle a fini,
// et son opacité restait collée sur le bouton (les réponses ne se grisaient pas toutes).
const settle = (anim, els, wait = 1500) => {
  let done = false
  const release = () => {
    if (done) return
    done = true
    els.forEach((el) => (el.style.removeProperty('transform'), el.style.removeProperty('opacity')))
  }
  Promise.resolve(anim).then(release, release)
  setTimeout(release, wait)
}

// Les arrivées partent avec « start » (motion/mini) : l'animation existe dès cet instant et cache elle-même
// l'élément jusqu'à son tour. Ne jamais le cacher avec style.opacity = '0' : à la fin de l'animation, Firefox et
// Safari font repartir la transition d'opacité du CSS depuis ce zéro, et toutes les images clignotent.

/** Fait arriver des éléments l'un après l'autre (cartes d'un écran, réponses d'une question). */
export function enter(root, selector = SCREEN_ITEMS) {
  if (calm() || !root) return
  const els = [...root.querySelectorAll(selector)].slice(0, 40)
  if (!els.length) return
  const step = Math.min(0.045, CASCADE / els.length)
  const anim = start(els, { opacity: [0, 1], transform: [pose(0.94, 18), pose()] }, { ...ARRIVE, delay: stagger(step) })
  settle(anim, els)
}

/** Les cubes tombent sur leur carte, l'un après l'autre : une seule fois, à l'ouverture de l'appli. */
export function land(root) {
  if (calm() || !root) return
  const els = [...root.querySelectorAll('.cube')]
  if (!els.length) return
  const drop = { type: spring, visualDuration: 0.4, bounce: 0.4, delay: stagger(0.035, { startDelay: 0.22 }) }
  settle(start(els, { opacity: [0, 1], transform: [pose(1, -36), pose()] }, drop), els, 2500)
}

/** Petit bond, pour attirer l'œil (bulle de Pirouette qui change de texte…). */
export function pop(el, from = 0.85) {
  if (calm() || !el) return
  settle(animate(el, { transform: [pose(from), pose()] }, { type: 'spring', visualDuration: 0.4, bounce: 0.55 }), [el])
}

// Tout ce qui se touche s'enfonce un peu sous le doigt. Les objets à compter, les pièces de puzzle
// et les zones à colorier ont déjà leur propre réaction : on n'y touche pas.
const PRESSABLE = 'button, a[href], .choice, [data-press]'
const SKIP = '.obj, .piece, .pot, [data-no-press], [disabled]'

/**
 * Un rond de lumière sous le doigt : même un toucher très bref se voit.
 * Seulement transform et opacity, et l'élément disparaît aussitôt : rien à recalculer pour la tablette.
 */
function ripple({ clientX, clientY }, el) {
  const ring = document.createElement('span')
  ring.className = 'touch-ring'
  ring.setAttribute('aria-hidden', 'true')
  // Une fenêtre ouverte passe devant toute la page : le rond doit y être aussi.
  ;(el.closest('dialog[open]') ?? document.body).append(ring)
  const at = `translate(${clientX}px, ${clientY}px) translate(-50%, -50%)`
  const light = ring.animate(
    [{ transform: `${at} scale(.35)`, opacity: 1 }, { transform: `${at} scale(.9)`, opacity: 0.9, offset: 0.55 }, { transform: `${at} scale(1)`, opacity: 0 }],
    { duration: 420, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'both' },
  )
  const done = () => ring.remove()
  light.finished.then(done, done)
}

/** À appeler une fois : un seul écouteur pour toute l'appli. */
export function installPress() {
  if (typeof document === 'undefined') return
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      const el = e.target.closest(PRESSABLE)
      if (!el || el.matches('[data-no-press], [disabled]') || calm()) return
      ripple(e, el)
      // Un tout petit « toc » dans les doigts (Android ; l'iPad n'a pas de vibreur).
      if (e.pointerType === 'touch') navigator.vibrate?.(8)
      if (el.matches(SKIP)) return
      // Le départ est écrit : sans lui, Motion part d'une taille nulle, le bouton disparaît sous le doigt
      // et, sur une tablette lente, le toucher tombe à côté.
      animate(el, { transform: [pose(), pose(0.93)] }, PRESS)
      const up = () => {
        el.removeEventListener('pointerup', up)
        el.removeEventListener('pointercancel', up)
        el.removeEventListener('pointerleave', up)
        settle(animate(el, { transform: pose() }, RELEASE), [el])
      }
      el.addEventListener('pointerup', up)
      el.addEventListener('pointercancel', up)
      el.addEventListener('pointerleave', up)
    },
    { passive: true },
  )
  // Après les écouteurs du bouton : si le jeu a déjà fait son bruit, on n'en ajoute pas.
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.(PRESSABLE)
    // Le piano joue sa note dès le contact.
    if (el && !el.matches('[data-no-press], [disabled], .piano-key')) tapSound(e)
  })
}
