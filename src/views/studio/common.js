import { rewards } from '../../lib/animation.js'
// Ce que partagent les écrans de l'atelier et de la découverte du chinois.
import { store } from '../../lib/store.js'
import { say, stopSpeech } from '../../lib/speech.js'
import { sfx } from '../../lib/sound.js'
import { burst, celebrate } from '../../lib/fx.js'
import { bindMascot, mascotSvg } from '../../components/mascot.js'
import { vignette } from '../../data/vignettes.js'
import { menuOf } from '../../games/index.js'
import { bindFavorites, favoriteButton } from '../../components/favorite.js'
import { backButton, levelName } from '../../components/ui.js'
import { giftButton, openGift, stickerSurprise } from '../../components/gift.js'
import { icon } from '../../components/icon.js'
import { landscape } from '../../components/landscape.js'

/** Barre du haut : retour, titre, et ce qu'on veut à droite. */
export function studioTop(game, { right = '', back = '', title = '' } = {}) {
  const icon = `<span aria-hidden="true">${vignette(game.id, game.iconIsText ? '' : game.icon)}</span>`
  return `<header class="topbar studio-top">
    <div class="studio-back">${back || backButton(`#/monde/${menuOf(game)}`)}</div>
    <h1 class="world-heading" data-title>${title || `${icon} ${game.title}`}</h1>
    <div class="studio-right">${right}</div>
  </header>`
}

/** Bouton « retour » qui reste sur le même écran (par exemple : revenir aux dessins). */
export const backHere = (label = 'Retour') =>
  `<button type="button" class="btn btn-circle btn-lg bg-white border-0 shadow-pop text-2xl text-secondary" data-back aria-label="${label}">${icon('back')}</button>`

/**
 * Minuteries et écouteurs annulés quand on quitte l'écran,
 * pour qu'une voix ou une animation ne parte pas sur l'écran suivant.
 */
export function lifecycle() {
  let alive = true
  const timers = new Set()
  const cleanups = []
  return {
    alive: () => alive,
    later(fn, ms) {
      const t = setTimeout(() => {
        timers.delete(t)
        if (alive) fn()
      }, ms)
      timers.add(t)
      return t
    },
    clear(t) {
      clearTimeout(t)
      timers.delete(t)
    },
    on(target, type, fn, opts) {
      target.addEventListener(type, fn, opts)
      cleanups.push(() => target.removeEventListener(type, fn, opts))
    },
    onEnd(fn) {
      cleanups.push(fn)
    },
    end() {
      alive = false
      timers.forEach(clearTimeout)
      timers.clear()
      cleanups.splice(0).forEach((fn) => fn())
      stopSpeech()
    },
  }
}

/**
 * La fête de fin d'activité : étoiles, niveau débloqué, pochette surprise (une fois sur trois).
 * again() relance l'activité.
 */
export function showDone(app, game, life, { stars = 1, title = 'Bravo !', text = '', speech = '', again, againLabel = `${icon('replay')} Encore` }) {
  const { levelUp, sticker } = store.finishActivity(game.id, { stars, maxLevel: game.levels ?? 0 })
  const more = `${icon('games')} ${game.world === 'atelier' ? 'Autres activités' : 'Autres jeux'}`
  const overlay = document.createElement('div')
  overlay.className = 'done-overlay reward-screen'
  overlay.innerHTML = `
    ${landscape({ rays: true })}
    <div class="reward-card done-card" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="reward-head">
        <div class="mascot-wrap reward-mascot is-happy" data-mascot>${mascotSvg()}</div>
        <h2 class="reward-title cutout" data-text="${title}" style="--len:${title.length}">${title}</h2>
        <div class="reward-stars" role="img" aria-label="${stars} étoile${stars > 1 ? 's' : ''} gagnée${stars > 1 ? 's' : ''}">
          ${Array.from({ length: stars }, (_, i) => `<span class="mask mask-star-2 reward-star on" style="--i:${i}"></span>`).join('')}
        </div>
        ${text ? `<p class="reward-text">${text}</p>` : ''}
        ${levelUp ? `<div class="level-up pop-in">🚀 ${levelName(levelUp)} débloqué !</div>` : ''}
      </div>
      ${sticker ? `<div class="reward-prizes"><div data-sticker-zone class="grid place-items-center">${giftButton()}</div></div>` : ''}
      <div class="reward-actions">
        <button type="button" class="btn btn-primary btn-xl rounded-full shadow-pop" data-again>${againLabel}</button>
        <a href="#/monde/${menuOf(game)}" class="btn btn-secondary btn-xl rounded-full shadow-pop">${more}</a>
        <a href="#/" class="btn btn-xl btn-circle bg-base-200 border-0 shadow-pop text-2xl text-secondary" aria-label="Accueil">${icon('home')}</a>
        ${favoriteButton(game)}
      </div>
    </div>`
  ;(app.querySelector('.screen') ?? app).append(overlay)
  const mascot = bindMascot(overlay.querySelector('[data-mascot]'))
  life.onEnd(() => mascot.destroy())

  bindFavorites(overlay)
  rewards(overlay)
  sfx.fanfare()
  celebrate()
  for (let i = 0; i < stars; i++) life.later(() => sfx.star(), 450 + i * 300)
  if (levelUp) life.later(() => sfx.levelUp(), 650 + stars * 300)
  const message = [
    speech || title,
    levelUp ? `Tu passes au niveau ${levelUp} ! C'est un peu plus difficile maintenant.` : '',
    sticker ? 'Touche la pochette surprise !' : '',
  ].join(' ')
  life.later(() => say(message), 400)

  overlay.querySelector('[data-again]').addEventListener('click', () => {
    sfx.tap()
    mascot.destroy()
    overlay.remove()
    again?.()
  })
  overlay.querySelector('[data-pochette]')?.addEventListener(
    'click',
    async (e) => {
      await openGift(e.currentTarget)
      if (!overlay.isConnected) return
      const zone = overlay.querySelector('[data-sticker-zone]')
      sfx.magic()
      zone.innerHTML = stickerSurprise(sticker)
      burst(zone)
      mascot.mood('happy')
      say(`Tu as gagné ${sticker.n} ! Il va dans ton album.`)
    },
    { once: true },
  )
  return overlay
}
