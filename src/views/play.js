import {finishChapter} from './histoires.js'
import { demo } from '../components/coach.js'
import { bounce, calm, illustrate, lively, rewards, travel } from '../lib/animation.js'
import { hint } from '../lib/hints.js'
import { concept, reviewTarget } from '../lib/review.js'
// Le moteur commun à tous les jeux : une partie = 5 questions, puis la récompense.
import { GAMES_BY_ID } from '../games/index.js'
import { nextQuestion } from '../games/next-question.js'
import { store } from '../lib/store.js'
import { englishVoice, pause, say, sayList, speechAvailable, stopSpeech } from '../lib/speech.js'
import { useClips } from '../lib/clips.js'
import { sfx } from '../lib/sound.js'
import { burst, celebrate } from '../lib/fx.js'
import { nb, palettes, pick, sleep, typo } from '../lib/utils.js'
import { refresh } from '../lib/router.js'
import { whenVisible } from '../lib/tablet.js'
import { bindMascot, mascotSvg } from '../components/mascot.js'
import { backButton, restartAnim } from '../components/ui.js'
import { icon } from '../components/icon.js'
import { pokemonImage } from '../components/pokemon.js'
import { fillReserve } from '../lib/pokemon-cache.js'
import { fitScene } from '../lib/fit.js'
import { enter, pop } from '../lib/motion.js'
import { renderExplore } from './explore.js'
import { renderStudio } from './studio/index.js'
import { sayZh } from '../lib/zh.js'

export const TOTAL = 5
// « | » marque un silence pour la voix : il ne s'écrit pas.
const shown = (text) => typo(text.replaceAll(' | ', ' : '))
const PRAISES = ['Bravo !', 'Super !', 'Génial !', 'Bien joué !', 'Excellent !', 'Waouh !', 'Trop fort !', 'Parfait !', 'Magnifique !', 'Youpi !']
const OOPS = ['Oups ! Essaie encore.', 'Presque ! Encore un essai.', "Hmm, ce n'est pas ça. Essaie encore !", 'Pas tout à fait… Essaie encore !']

export function renderPlay(app, id) {
  const game = GAMES_BY_ID[id]
  if (!game) {
    location.hash = '#/'
    return
  }
  if (game.studio) return renderStudio(app, game)
  store.touch(id)
  if (game.explore) return renderExplore(app, game)

  useClips(game)
  let alive = true
  const timers = new Set()
  const later = (fn, ms) => {
    const t = setTimeout(() => {
      timers.delete(t)
      if (alive) fn()
    }, ms)
    timers.add(t)
  }

  const round = { index: 0, firstTry: 0, results: [], level: store.practice ?? store.game(id).level, ctx: { recent: [] } }
  let current = null

  app.innerHTML = `
    <div class="screen play-screen in-${game.world}">
      <header class="topbar">
        ${backButton(`#/monde/${game.world}`)}
        <div class="dots" data-dots aria-label="Progression"></div>
        <button type="button" aria-label="Choisir le niveau" class="level-chip" data-practice="${!!store.practice}"><span class="level-short" aria-label="Niveau ${round.level} sur ${game.levels}">⭐ ${round.level}/${game.levels}</span></button>
      </header>
      <section class="mascot-row">
        <button type="button" class="mascot-wrap" data-mascot aria-label="Répéter la consigne">${mascotSvg()}</button>
        <div class="bubble">
          <span data-prompt></span>
          <button type="button" class="btn btn-circle btn-secondary btn-lg text-xl" data-repeat aria-label="Répéter la consigne">${icon('sound')}</button>
          <button type="button" class="btn rounded-full" data-guide-game aria-label="Montre-moi">☝️<span>Montre-moi</span></button>
        </div>
      </section>
      <section class="visual-zone" data-visual></section>
      <section class="choices-zone" data-choices></section>
    </div>`

  const $ = (s) => app.querySelector(s)
  $('[data-guide-game]').onclick=()=>{
    if(!current || current.locked)return
    if($('[data-demo]')) return $('[data-demo]').click()
    current.assisted=round.assisted=true
    demo(app,game,current.q)
  }
  const dotsEl = $('[data-dots]')
  const promptEl = $('[data-prompt]')
  const visualEl = $('[data-visual]')
  const choicesEl = $('[data-choices]')
  let mascot = bindMascot($('[data-mascot]'))
  const zones = { visual: visualEl, choices: choicesEl }
  const stopFit = fitScene(visualEl, choicesEl)
  $('.play-screen').addEventListener('pointerdown', () => {
    if (current) current.interacted = true
  }, { passive: true })

  // Laisser un silence entre la consigne française et le mot à reconnaître.
  const listen = (q, interrupt) => {
    if (q.zh) return sayZh(q.zh, { interrupt })
    if (!englishVoice()) return say(q.translation, { interrupt })
    return say(q.en, { lang: 'en', rate: 0.8, interrupt })
  }
  const speak = async (text, q) => {
    const ended = await say(text)
    if (!ended || !(q?.zh || q?.en)) return ended
    return (await pause()) && listen(q, false)
  }
  const speakPrompt = () => current && speak(current.instruction ?? current.q.speech, current.q)
  $('[data-mascot]').addEventListener('click', () => {
    sfx.tap()
    mascot.mood('love', 700)
    speakPrompt()
  })
  $('[data-repeat]').addEventListener('click', () => {
    sfx.tap()
    speakPrompt()
  })

  // Ce que les jeux peuvent utiliser pour leurs interactions spéciales.
  const api = {
    bounce, calm, travel,
    sound: store.state.settings.sound,
    say: (text, opts) => (alive ? say(text, opts) : Promise.resolve(false)),
    sayList: (parts, opts) => (alive ? sayList(parts, opts) : Promise.resolve(false)),
    sleep,
    sfx,
    alive: () => alive,
    locked: () => !current || current.locked,
    instruction(text) {
      current.instruction = text
      promptEl.textContent = shown(text)
    },
    correct: (el) => onCorrect(el),
    wrong: (el, msg) => onWrong(el, msg),
  }

  function renderDots() {
    dotsEl.innerHTML = Array.from({ length: TOTAL }, (_, i) => {
      const r = round.results[i]
      if (r === 'star') return '<span class="dot dot-star">★</span>'
      if (r === 'ok') return '<span class="dot dot-ok">✓</span>'
      return `<span class="dot ${i === round.index ? 'dot-current' : ''}"></span>`
    }).join('')
  }

  function renderChoices(q) {
    const pals = palettes(q.choices.length)
    choicesEl.innerHTML = `<div class="choices choices-${q.choices.length}">${q.choices
      .map(
        (c, i) =>
          `<button type="button" class="choice kind-${q.kind ?? 'emoji'} pal-${pals[i]}" data-i="${i}" style="--i:${i}" ${
            c.aria ? `aria-label="${c.aria}"` : ''
          }>${c.label}</button>`,
      )
      .join('')}</div>`
    enter(choicesEl, '.choice')
    choicesEl.querySelectorAll('.choice').forEach((btn) =>
      btn.addEventListener('click', () => {
        if (!current || current.locked || btn.disabled) return
        const choice = q.choices[Number(btn.dataset.i)]
        if (choice.value === q.answer) onCorrect(btn)
        else onWrong(btn)
      }),
    )
  }

  function next(first = false) {
    if (round.index >= TOTAL) return finish()
    const q = nextQuestion(game, round.level, round.ctx, reviewTarget(store.game(id).concepts, round.index))
    current = { q, attempts: 0, locked: false }
    renderDots()

    const voiceOn = speechAvailable() && store.state.settings.voice
    promptEl.innerHTML = shown(voiceOn ? q.prompt : (q.reveal ?? q.prompt))
    visualEl.innerHTML =
      q.visual ??
      (q.listen
        ? '<button type="button" class="listen-btn" data-listen aria-label="Écouter encore"><svg viewBox="0 0 24 24" width="55%" height="55%" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg></button>'
        : '')
    restartAnim(visualEl, 'pop-in')

    if (q.type === 'custom') {
      choicesEl.innerHTML = ''
      q.mount(zones, api)
    } else {
      renderChoices(q)
    }
    q.onMount?.(zones, api)
    illustrate(visualEl)
    if (store.mode==='learn' && first) bounce($('[data-guide-game]'))
    // Signaler la possibilité de réécouter, sans donner la réponse ni couper la voix.
    if (lively()) {
      const idle = () => current?.q === q && !current.locked && !document.hidden &&
        !app.querySelector('dialog[open], .is-talking') && !current.interacted
      later(() => {
        if (idle()) mascot.mood('think')
      }, 8000)
      later(() => {
        if (idle()) bounce($('[data-repeat]'))
      }, 15000)
      later(() => {
        if (idle()) bounce(choicesEl.querySelector('[data-demo]'))
      }, 25000)
    }
    visualEl.querySelector('[data-listen]')?.addEventListener('click', () => {
      sfx.tap()
      if (q.zh || q.en) listen(q, true)
      else speakPrompt()
    })

    speakPrompt()
  }

  async function onCorrect(el) {
    const q = current.q
    current.locked = true
    const firstTry = current.attempts === 0 && !current.assisted
    if (firstTry) round.firstTry++
    round.results[round.index] = firstTry ? 'star' : 'ok'
    store.recordAnswer(id, firstTry, concept(id,q))
    // La partie est acquise même si on quitte pendant les félicitations.
    if (round.index === TOTAL - 1) round.reward = saveReward()

    el?.classList.add('is-correct')
    choicesEl.querySelectorAll('.choice').forEach((b) => {
      if (b !== el) b.classList.add('is-dim')
      b.disabled = true
    })
    sfx.correct()
    if (firstTry) later(() => sfx.star(), 380)
    burst(el)
    mascot.mood(lively() && round.results.slice(-3).join() === 'star,star,star' ? 'dance' : 'happy')
    renderDots()
    const dot = dotsEl.children[round.index]
    if (firstTry && el && lively()) travel(el, dot, .48)
    else bounce(dot)
    if (q.afterHtml) visualEl.innerHTML = q.afterHtml

    const praise = pick(PRAISES)
    promptEl.innerHTML = `${typo(praise)} ${firstTry ? '⭐' : '🎉'}`
    pop(promptEl.closest('.bubble'), 0.9)
    const said = say(`${praise} ${q.success ?? ''}`).then((ended) => ended && q.zhAfter && sayZh(q.zhAfter, { interrupt: false }))
    await Promise.all([said, sleep(1300)])
    if (!alive || current?.q !== q) return
    round.index++
    // Tablette en veille : la question suivante attend que l'enfant revienne.
    later(() => whenVisible(() => alive && next()), 400)
  }

  function onWrong(el, message) {
    const q = current.q
    current.attempts++
    if (el?.classList.contains('choice')) {
      el.classList.add('is-wrong')
      el.disabled = true
    } else if (el) {
      restartAnim(el, 'shake')
    }
    sfx.wrong()
    mascot.mood('oops')
    const help = !message && store.mode!=="challenge" && hint(id,q)
    if (message && q.type === 'custom') promptEl.textContent = shown(message)
    const msg = message || help || pick(OOPS)
    speak(!message && q.again ? `${msg} ${q.again}` : msg, q)

    // Après 2 erreurs, on montre doucement la bonne réponse : pas de frustration.
    if (current.attempts >= (store.mode==="learn"?1:store.mode==="challenge"?3:2) && q.choices) {
      const idx = q.choices.findIndex((c) => c.value === q.answer)
      choicesEl.querySelector(`.choice[data-i="${idx}"]`)?.classList.add('is-hint')
    }
  }

  function saveReward() {
    const stars = round.firstTry
    const change = store.finishRound(id, stars, TOTAL, game.levels, round.assisted)
    const levelUp = change > 0 ? store.game(id).level : 0
    const sticker = store.awardSticker()
    if (!sticker) store.addStars(3)
    // Un Pokémon seulement pour un sans-faute : toutes les réponses justes du premier coup.
    const pokemon = stars === TOTAL ? store.awardPokemon() : null
    if (pokemon) fillReserve(store.state.pokemon)
    return { stars, levelUp, sticker, pokemon, chapter:finishChapter(id) }
  }

  function finish() {
    stopFit()
    current = null
    mascot.destroy()
    renderReward(round.reward)
  }

  function renderReward({ stars, levelUp, sticker, pokemon,chapter }) {
    const title = stars >= 4 ? 'Bravo !' : stars >= 2 ? 'Bien joué !' : 'Tu as fini !'
    const text =
      stars === TOTAL
        ? 'Parfait ! Toutes les étoiles !'
        : stars > 0
          ? `Tu as gagné ${stars} étoile${stars > 1 ? 's' : ''} !`
          : 'Tu as bien travaillé ! On réessaie ?'
    const spoken =
      stars === TOTAL
        ? 'Parfait ! Tu as gagné toutes les étoiles !'
        : stars > 0
          ? `${title} Tu as gagné ${nb(stars, true)} étoile${stars > 1 ? 's' : ''} !`
          : 'Tu as bien travaillé ! Bravo pour tes efforts !'

    app.innerHTML = `
      <div class="screen reward-screen">
        <div class="reward-card">
          <div class="reward-head">
            <div class="mascot-wrap reward-mascot is-happy" data-mascot>${mascotSvg()}</div>
            <h1 class="reward-title">${title}</h1>
            <div class="reward-stars" role="img" aria-label="${stars} étoiles sur ${TOTAL}">
              ${Array.from({ length: TOTAL }, (_, i) => `<span class="mask mask-star-2 reward-star ${i < stars ? 'on' : ''}" style="--i:${i}"></span>`).join('')}
            </div>
            <p class="reward-text">${text}</p>
            ${levelUp ? `<div class="level-up pop-in">🚀 Niveau ${levelUp} débloqué !</div>` : ''}
          </div>
          <div class="reward-prizes">
            <div data-sticker-zone class="min-h-40 grid place-items-center">
              ${
                sticker
                  ? `<button type="button" class="pochette" data-pochette aria-label="Ouvrir la pochette surprise">
                       <span class="pochette-art">🎁</span><span class="pochette-label">Touche la pochette surprise !</span>
                     </button>`
                  : '<p class="text-xl font-semibold">🏆 Tu as tous les autocollants ! +3 étoiles</p>'
              }
            </div>
            ${
              pokemon
                ? `<div data-pokemon-zone class="min-h-40 grid place-items-center">
                     <button type="button" class="pochette pochette-gold" data-pokeball aria-label="Ouvrir la pochette dorée">
                       <span class="pochette-art">🎁</span><span class="pochette-label">Sans-faute ! Un Pokémon !</span>
                     </button>
                   </div>`
                : ''
            }
          </div>
          <div class="reward-actions">
            ${chapter?'<a class="btn btn-primary" href="#/histoires">📖 La suite</a>':''}
            <button type="button" class="btn btn-primary btn-xl rounded-full shadow-pop" data-again>${icon('replay')} Rejouer</button>
            <a href="#/monde/${game.world}" class="btn btn-secondary btn-xl rounded-full shadow-pop">${icon('games')} Autres jeux</a>
            <a href="#/" class="btn btn-xl btn-circle bg-base-200 border-0 shadow-pop text-2xl text-secondary" aria-label="Accueil">${icon('home')}</a>
          </div>
        </div>
      </div>`

    mascot = bindMascot(app.querySelector('[data-mascot]'))
    rewards(app)
    sfx.fanfare()
    celebrate()
    for (let i = 0; i < stars; i++) later(() => sfx.star(), 450 + i * 300)
    if (levelUp) later(() => sfx.levelUp(), 650 + stars * 300)

    // Tout le message de fin d'un seul souffle, plutôt que trois phrases hachées.
    const message = [
      spoken,
      levelUp ? `Tu passes au niveau ${levelUp} ! C'est un peu plus difficile maintenant.` : '',
      sticker ? 'Touche la pochette surprise !' : '',
      pokemon ? 'Sans faute ! Un Pokémon se cache dans la pochette dorée !' : '',
    ].join(' ')
    later(() => say(message), 400)

    app.querySelector('[data-again]').addEventListener('click', () => refresh())
    app.querySelector('[data-pochette]')?.addEventListener('click', () => {
      const zone = app.querySelector('[data-sticker-zone]')
      sfx.magic()
      zone.innerHTML = `
        <div class="sticker-reveal">
          <span class="sticker-big">${sticker.e}</span>
          <p class="text-xl font-bold">Nouvel autocollant !</p>
          <a href="#/album" class="btn btn-accent rounded-full shadow-pop">${icon('sticker')} Voir mon album</a>
        </div>`
      bounce(zone.querySelector('.sticker-big'))
      burst(zone)
      mascot.mood('happy')
      say(`Tu as gagné ${sticker.n} ! Il va dans ton album.`)
    })
    app.querySelector('[data-pokeball]')?.addEventListener('click', () => {
      const zone = app.querySelector('[data-pokemon-zone]')
      sfx.magic()
      zone.innerHTML = `
        <div class="sticker-reveal">
          ${pokemonImage(pokemon, 'poke-big', true)}
          <p class="text-xl font-bold">${pokemon.name}</p>
          <a href="#/album/pokemon" class="btn btn-accent rounded-full shadow-pop">${icon('sticker')} Mes Pokémon</a>
        </div>`
      bounce(zone.querySelector('.sticker-big'))
      burst(zone)
      mascot.mood('happy')
      say(`Tu as gagné | ${pokemon.say} !`)
    })
  }

  next(true)

  return () => {
    alive = false
    stopFit()
    timers.forEach(clearTimeout)
    mascot.destroy()
    stopSpeech()
    useClips(null)
  }
}
