import { icon } from '../components/icon.js'
import { STICKERS, STICKER_PAGES } from '../data/stickers.js'
import { GENERATIONS, POKEMON, POKEMON_BY_ID } from '../data/pokemon.js'
import { store } from '../lib/store.js'
import { say, stopSpeech } from '../lib/speech.js'
import { useClips } from '../lib/clips.js'
import { sfx } from '../lib/sound.js'
import { capitalize, nb } from '../lib/utils.js'
import { backButton, restartAnim } from '../components/ui.js'
import { pokemonImage } from '../components/pokemon.js'

/**
 * L'album : les autocollants (#/album, ou #/album/licorne pour montrer celui qu'on vient de gagner)
 * et les Pokémon, qui se gagnent une fois tous les autocollants trouvés (#/album/pokemon).
 */
export function renderAlbum(app, tab) {
  const isPoke = tab === 'pokemon'
  const stickers = new Set(store.state.stickers)
  const pokemon = new Set(store.state.pokemon)
  const total = isPoke ? POKEMON.length : STICKERS.length
  const n = isPoke ? pokemon.size : stickers.size

  app.innerHTML = `
    <div class="screen">
      <header class="topbar album-top">
        ${backButton('#/', 'Accueil')}
        <h1 class="world-heading">📒 Mon album</h1>
        <nav class="album-tabs" aria-label="Pages de l'album">
          <a href="#/album" class="album-tab ${isPoke ? '' : 'is-on'}" ${isPoke ? '' : 'aria-current="page"'}>
            <span aria-hidden="true">🦄</span> Autocollants
          </a>
          <a href="#/album/pokemon" class="album-tab ${isPoke ? 'is-on' : ''}" ${isPoke ? 'aria-current="page"' : ''}>
            <span aria-hidden="true">⚡</span> Pokémon
          </a>
        </nav>
      </header>
      <div class="album-progress">
        <progress class="progress progress-accent h-4 flex-1 bg-white" value="${n}" max="${total}" aria-label="Album rempli"></progress>
        <span>${n} / ${total}</span>
      </div>
      ${isPoke ? pokemonPage(pokemon) : stickerPage(stickers)}
    </div>
    <dialog class="modal" data-dialog aria-labelledby="detail-name">
      <div class="modal-box poke-detail" data-detail></div>
      <form method="dialog" class="modal-backdrop"><button>Fermer</button></form>
    </dialog>`

  if (isPoke) bindPokemon(app, pokemon)
  else bindStickers(app, tab)

  // Les descriptions des autocollants ont leur paquet de voix, chargé dès l'ouverture de l'album.
  useClips(isPoke ? null : { world: 'album' })
  say(isPoke ? pokemonIntro(pokemon.size) : stickerIntro(stickers.size))
  return () => useClips(null)
}

function stickerPage(owned) {
  return `
    ${
      owned.size === 0
        ? '<div class="alert bg-white border-0 shadow-pop text-lg"><span>🎁</span><span>Termine une partie pour gagner ton premier autocollant !</span></div>'
        : ''
    }
    <main class="album-pages">
      ${STICKER_PAGES.map((page) => {
        const have = page.stickers.filter((s) => owned.has(s.id)).length
        return `
        <section class="poke-gen">
          ${pageTitle(page.title, have, page.stickers.length)}
          <div class="album-grid sticker-grid">
            ${page.stickers
              .map((s, i) =>
                owned.has(s.id)
                  ? `<button type="button" class="sticker" data-id="${s.id}" style="--r:${((i * 37) % 15) - 7}deg" aria-label="${s.n}">${s.e}</button>`
                  : `<div class="sticker sticker-empty" aria-hidden="true">${s.e}</div>`,
              )
              .join('')}
          </div>
        </section>`
      }).join('')}
    </main>`
}

const pageTitle = (title, have, total) =>
  `<h2 class="poke-gen-title">${title} <span class="badge badge-lg bg-white border-0 font-bold">${have === total ? '⭐ ' : ''}${have} / ${total}</span></h2>`

function pokemonPage(owned) {
  return `
    ${
      !store.stickersDone
        ? `<a href="#/album" class="alert bg-white border-0 shadow-pop text-lg"><span>🎁</span><span>Les Pokémon arrivent quand tous les autocollants sont dans l’album. Encore ${STICKERS.length - store.state.stickers.length} !</span></a>`
        : owned.size === 0
        ? '<div class="alert bg-white border-0 shadow-pop text-lg"><span>⭐</span><span>Fais un sans-faute (les 5 étoiles !) pour gagner ton premier Pokémon.</span></div>'
        : ''
    }
    ${GENERATIONS.map((g) => {
      const list = POKEMON.filter((p) => p.gen === g.n)
      const have = list.filter((p) => owned.has(p.id)).length
      return `
        <section class="poke-gen">
          ${pageTitle(g.title, have, list.length)}
          <div class="album-grid poke-grid">
            ${list
              .map((p) =>
                owned.has(p.id)
                  ? `<button type="button" class="poke-card" data-poke="${p.id}" aria-label="${p.name}">
                       ${pokemonImage(p)}<span class="poke-name">${p.name}</span>
                     </button>`
                  : `<button type="button" class="poke-card poke-empty" data-locked aria-label="Pokémon numéro ${p.id}, pas encore gagné">
                       ${pokemonImage(p, '', false, true)}<span class="poke-name">n° ${p.id}</span>
                     </button>`,
              )
              .join('')}
          </div>
        </section>`
    }).join('')}`
}

function bindStickers(app, won) {
  const latest = won && app.querySelector(`.sticker[data-id="${won}"]`)
  if (latest) {
    requestAnimationFrame(() => {
      latest.scrollIntoView({ block: 'center' })
      restartAnim(latest, 'wiggle')
    })
  }
  const dialog = app.querySelector('[data-dialog]')
  const detail = app.querySelector('[data-detail]')
  app.querySelectorAll('.sticker[data-id]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const s = STICKERS.find((x) => x.id === btn.dataset.id)
      sfx.pop()
      detail.innerHTML = `
        <div class="sticker-big" aria-hidden="true">${s.e}</div>
        <p class="poke-detail-name" id="detail-name">${capitalize(s.n)}</p>
        <p class="sticker-about">${s.d}</p>
        <form method="dialog"><button class="btn btn-secondary btn-lg rounded-full shadow-pop">Fermer</button></form>`
      dialog.showModal()
      say(`${capitalize(s.n)} ! ${s.d}`)
    }),
  )
  dialog.addEventListener('close', stopSpeech)
}

function bindPokemon(app) {
  const dialog = app.querySelector('[data-dialog]')
  const detail = app.querySelector('[data-detail]')
  app.querySelector('.screen').addEventListener('click', (e) => {
    const card = e.target.closest('.poke-card')
    if (!card) return
    if (card.hasAttribute('data-locked')) {
      sfx.tap()
      restartAnim(card, 'shake')
      say(
        store.stickersDone
          ? 'Ce Pokémon se cache encore ! Fais un sans faute pour le découvrir.'
          : LOCKED,
      )
      return
    }
    const p = POKEMON_BY_ID[card.dataset.poke]
    sfx.pop()
    detail.innerHTML = `
      ${pokemonImage(p, 'poke-big', true)}
      <p class="poke-detail-name" id="detail-name">${p.name}</p>
      <p class="poke-detail-num">n° ${p.id}</p>
      <button type="button" class="btn btn-secondary btn-lg rounded-full shadow-pop" data-say-again>${icon('sound')} Encore</button>`
    detail.querySelector('[data-say-again]').addEventListener('click', () => say(p.say))
    dialog.showModal()
    say(p.say)
  })
  // Toucher la grande image redit aussi le nom.
  detail.addEventListener('click', (e) => {
    if (!e.target.closest('.poke-img')) return
    const p = POKEMON_BY_ID[e.target.closest('.poke-img').dataset.n]
    restartAnim(e.target.closest('.poke-img'), 'wiggle')
    say(p.say)
  })
}

const LOCKED = 'Trouve d’abord tous les autocollants ! Après, tu gagneras des Pokémon !'

/** Au-delà de cent, le nombre exact ne dit plus rien à un enfant : « plus de 100 ». */
const many = (n) => (n > 100 ? `plus de ${Math.floor((n - 1) / 100) * 100}` : nb(n))

function stickerIntro(n) {
  return n === 0
    ? 'Ton album est encore vide. Joue pour gagner des autocollants !'
    : n === STICKERS.length
      ? 'Waouh ! Tu as tous les autocollants ! Tu es trop fort !'
      : `Tu as ${many(n)} autocollant${n > 1 ? 's' : ''} ! Touche-les pour les écouter.`
}

function pokemonIntro(n) {
  return n === 0
    ? !store.stickersDone
      ? LOCKED
      : 'Pour gagner un Pokémon, il faut faire un sans faute : toutes les étoiles !'
    : n === POKEMON.length
      ? 'Incroyable ! Tu as tous les Pokémon !'
      : `Tu as ${many(n)} Pokémon ! Touche-les pour entendre leur nom.`
}
