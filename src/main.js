import {renderStories} from './views/histoires.js'
import {renderHouse} from './views/maison.js'
import { calm, installMotion, gesture } from './lib/animation.js'
import { renderAdventure } from './views/adventure.js'
import { installLevels } from './components/levels.js'
import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import '@fontsource-variable/fredoka'
import './style.css'
import './scene.css'
import './accueil.css'
import './paysage.css'
import './monde.css'
import './telephone.css'

import { store } from './lib/store.js'
import { unlockSpeech } from './lib/speech.js'
import { setupTablet } from './lib/tablet.js'
import { fillReserve } from './lib/pokemon-cache.js'
import { unlockAudio, sfx } from './lib/sound.js'
import { defineRoute, startRouter } from './lib/router.js'
import { installPress } from './lib/motion.js'
import { drawingUrls, startEmoji } from './lib/emoji.js'
import { preload } from './lib/preload.js'
import { mission } from './lib/shortcuts.js'
import { sceneUrls } from './data/scenes.js'
import { handUrls } from './data/mains.js'
import { pieceUrls } from './data/tenues.js'
import { vignetteUrl, vignetteUrls } from './data/vignettes.js'
import { icon } from './components/icon.js'
import { mascotSvg, bindMascot } from './components/mascot.js'
import { landscape } from './components/landscape.js'
import { GAMES_BY_ID, menuOf } from './games/index.js'
import { HOME_EMOJI, renderHome } from './views/home.js'
import { renderWorld } from './views/world.js'
import { renderPlay } from './views/play.js'
import { renderAlbum } from './views/album.js'
import { renderParents } from './views/parents.js'
import { renderWelcome } from './views/welcome.js'

defineRoute(/^#?\/?$/, renderHome)
defineRoute(/^#\/aventure$/, renderAdventure)
defineRoute(/^#\/histoires$/, renderStories)
defineRoute(/^#\/maison$/, renderHouse)
defineRoute(/^#\/bienvenue$/, renderWelcome)
defineRoute(/^#\/monde\/([\w-]+)$/, renderWorld)
defineRoute(/^#\/jeu\/([\w-]+)$/, renderPlay)
defineRoute(/^#\/album(?:\/([\w-]+))?$/, renderAlbum)
defineRoute(/^#\/parents$/, renderParents)

const app = document.getElementById('app')
// Le décor, derrière tous les écrans : il reste en place, seules ses couleurs changent.
document.body.insertAdjacentHTML('afterbegin', landscape({ backdrop: true }))
installMotion()
installPress()
// Les émojis deviennent des dessins Fluent, les mêmes sur toutes les tablettes.
startEmoji(document.body).then(preloadImages)

/** Pendant l'écran « Jouer » : les images de l'accueil, puis celles des mondes, de l'album et du reste. */
async function preloadImages() {
  const { profile, games } = store.state
  await preload([
    ...drawingUrls([profile.avatar, ...HOME_EMOJI]),
    ...mission(games).map((t) => vignetteUrl(t.game.id)),
  ])
  await preload([...vignetteUrls, ...drawingUrls(), ...sceneUrls, ...pieceUrls, ...handUrls], true)
}

// Écran d'accueil : le premier toucher débloque le son et la voix (obligatoire sur tablette).
function splash() {
  const title = 'Pirouette'
    .split('')
    .map((c) => `<span>${c}</span>`)
    .join('')
  app.innerHTML = `
    <button type="button" class="splash" data-start data-no-press aria-label="Commencer à jouer">
      ${landscape()}
      <span class="splash-head">
        <h1 class="splash-title rainbow cutout" data-text="Pirouette" aria-label="Pirouette">${title}</h1>
        <span class="splash-sub">Apprendre en s'amusant</span>
      </span>
      <span class="mascot-wrap splash-mascot">${mascotSvg()}</span>
      <span class="btn btn-primary btn-xl rounded-full shadow-pop splash-go text-2xl px-12">${icon('play')} Jouer</span>
    </button>`
  const owl = bindMascot(app.querySelector('.splash-mascot'))
  owl.mood('hello')
  app.querySelectorAll('.splash-title span').forEach((letter, i) =>
    gesture(letter, ['translateY(12px) scale(.82)', 'translateY(-5px) scale(1.04)', 'translateY(0px) scale(1)'], .38, .18 + i * .04))
  app.querySelector('[data-start]').addEventListener(
    'click',
    () => {
      owl.destroy()
      unlockAudio()
      sfx.correct()
      const { profile } = store.state
      // replaceState ne déclenche pas « hashchange » : pas de double affichage.
      if (!profile.name && !profile.skipped) history.replaceState(null, '', '#/bienvenue')
      const opening = app.querySelector('.splash')
      if (!calm()) document.body.append(opening)
      startRouter(app, (id) => GAMES_BY_ID[id] && menuOf(GAMES_BY_ID[id]))
      enterLandscape(opening)
      // Sur iPad, la toute première phrase doit partir pendant le toucher.
      unlockSpeech()
    },
    { once: true },
  )
}

// L'écran « Jouer » reste un instant par-dessus l'accueil, le temps d'y entrer. L'accueil, lui, est affiché
// tout de suite : sur iPad, sa première phrase doit partir pendant le toucher.
function enterLandscape(opening) {
  if (!opening.isConnected) return
  opening.inert = true
  opening.classList.add('is-leaving')
  const leave = opening.animate(
    [{ opacity: 1, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.5)' }],
    { duration: 520, easing: 'ease-in', fill: 'forwards' },
  )
  const done = () => opening.remove()
  leave.finished.then(done, done)
}

setupTablet()
installLevels(app)
splash()
// Les images des prochains Pokémon, gardées à l'avance dès qu'il y a internet.
for (const type of ['load', 'online']) window.addEventListener(type, () => fillReserve(store.state.pokemon))
