import {finishChapter} from './histoires.js'
import { demo, handTouches, hasGestures } from '../components/coach.js'
import { bounce, calm, illustrate, lively, rewards, travel } from '../lib/animation.js'
import { hint } from '../lib/hints.js'
import { concept, reviewTarget } from '../lib/review.js'
// Le moteur commun à tous les jeux : une partie = 5 questions, puis la récompense.
import { GAMES_BY_ID, menuOf } from '../games/index.js'
import { nextQuestion } from '../games/next-question.js'
import { store } from '../lib/store.js'
import { pause, say, sayEn, sayList, speechAvailable, stopSpeech } from '../lib/speech.js'
import { useClips } from '../lib/clips.js'
import { sfx } from '../lib/sound.js'
import { burst, celebrate } from '../lib/fx.js'
import { nb, palettes, pick, sleep, typo } from '../lib/utils.js'
import { refresh } from '../lib/router.js'
import { whenVisible } from '../lib/tablet.js'
import { bindMascot, mascotSvg } from '../components/mascot.js'
import { backButton, isAdvanced, levelName, restartAnim } from '../components/ui.js'
import { bindFavorites, favoriteButton } from '../components/favorite.js'
import { icon } from '../components/icon.js'
import { giftButton, openGift, stickerSurprise, surprise } from '../components/gift.js'
import { landscape } from '../components/landscape.js'
import { pokemonImage } from '../components/pokemon.js'
import { fillReserve } from '../lib/pokemon-cache.js'
import { fitScene } from '../lib/fit.js'
import { enter, pop } from '../lib/motion.js'
import { renderExplore } from './explore.js'
import { renderStudio } from './studio/index.js'
import { sayZh } from '../lib/zh.js'
import { cardName, namingStart } from '../lib/said-cards.js'
import { splitPauses } from '../lib/speech-text.js'

export const TOTAL = 5
// « | » marque un silence pour la voix : il ne s'écrit pas.
const shown = (text) => typo(text.replaceAll(' | ', ' : '))
const PRAISES = ['Bravo !', 'Super !', 'Génial !', 'Bien joué !', 'Excellent !', 'Waouh !', 'Trop fort !', 'Parfait !', 'Magnifique !', 'Youpi !']
const OOPS = ['Oups ! Essaie encore.', 'Presque ! Encore un essai.', "Hmm, ce n'est pas ça. Essaie encore !", 'Pas tout à fait… Essaie encore !']

// « Rejouer » : on ne redit pas le nom du jeu.
let replayed = ''

export function renderPlay(app, id) {
  const known = replayed === id
  replayed = ''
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
        ${backButton(`#/monde/${menuOf(game)}`)}
        <div class="dots" data-dots aria-label="Progression"></div>
        <button type="button" aria-label="Choisir le niveau" class="level-chip ${isAdvanced(round.level) ? 'is-advanced' : ''}" data-practice="${!!store.practice}"><span class="level-short" aria-label="${levelName(round.level)} sur ${game.levels}">${icon(isAdvanced(round.level) ? 'rocket' : 'steps')} ${isAdvanced(round.level) ? round.level : `${round.level}/5`}</span></button>
      </header>
      <section class="mascot-row">
        <button type="button" class="mascot-wrap" data-mascot aria-label="Répéter la consigne">${mascotSvg()}</button>
        <div class="bubble">
          <span data-prompt></span>
          <button type="button" class="btn btn-circle btn-secondary btn-lg text-xl" data-repeat aria-label="Répéter la consigne">${icon('sound')}</button>
          <button type="button" class="btn rounded-full" data-guide-game aria-label="Montre-moi">${icon('hand')}<span>Montre-moi</span></button>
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
    showExample()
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
    return sayEn(q.en, { translation: q.translation, interrupt })
  }
  const speak = async (text, q) => {
    // Quand la voix énumère les réponses, chaque carte brille à son tour.
    const cards = [...choicesEl.querySelectorAll('button')]
    const start = namingStart(splitPauses(text), cards.map(cardName))
    const light = (i) => cards.forEach((card, k) => card.classList.toggle('is-said', k === i))
    const ended = await say(text, start < 0 ? {} : { onPart: (i) => light(i - start) })
    if (start >= 0) light(-1)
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

  /** Pose une question à l'écran, sans la dire. */
  function show(q) {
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
    visualEl.querySelector('[data-listen]')?.addEventListener('click', () => {
      sfx.tap()
      if (q.zh || q.en) listen(q, true)
      else speakPrompt()
    })
  }

  /**
   * « Montre-moi » : Pirouette joue une autre question du même jeu, la main touche la bonne carte,
   * puis la question de l'enfant revient. Sa réponse n'est jamais montrée.
   */
  async function showExample() {
    const mine = current
    const { q } = mine
    const other = hasGestures(game) ? null : anotherQuestion(q)
    if (!other) return demo(app, game, q)
    if (other.type === 'custom') return demo(app, game, other)
    const screen = $('.play-screen')
    const running = () => alive && current === mine && screen.classList.contains('is-demo')
    const back = () => {
      if (!running()) return
      stopSpeech()
      screen.classList.remove('is-demo')
      screen.querySelectorAll('.demo-hand, .demo-stop').forEach((el) => el.remove())
      mine.locked = false
      show(q)
      if (mine.attempts) showAnswerIfStuck()
      speak(`À toi ! | ${q.speech}`, q)
    }
    mine.locked = true
    screen.classList.add('is-demo')
    show(other)
    const stop = document.createElement('button')
    stop.type = 'button'
    stop.className = 'btn btn-success rounded-full text-white demo-stop'
    stop.innerHTML = `${icon('check')} À moi !`
    stop.onclick = back
    $('.bubble').append(stop)
    await speak(`Regarde Pirouette ! | ${other.speech}`, other)
    if (!running()) return
    const card = choicesEl.querySelector(`.choice[data-i="${other.choices.findIndex((c) => c.value === other.answer)}"]`)
    await handTouches(screen, card)
    if (!running()) return
    card.classList.add('is-correct')
    sfx.pop()
    await Promise.all([say(other.success ?? ''), sleep(1300)])
    back()
  }

  /** Une autre question du même niveau, avec une autre réponse si le jeu en a plusieurs. */
  function anotherQuestion(q) {
    let near = null
    for (let i = 0; i < 40; i++) {
      const x = nextQuestion(game, round.level, { recent: [q.key ?? q.answer] })
      if (x.type === 'custom' ? !x.order : x.type !== q.type) continue
      const same = x.type === 'custom' ? String(x.order) === String(q.order) : String(x.key ?? x.answer) === String(q.key ?? q.answer)
      if (same) continue
      if (x.type === 'custom' || String(x.answer) !== String(q.answer)) return x
      near ??= x
    }
    return near
  }

  function next(first = false) {
    if (round.index >= TOTAL) return finish()
    const q = nextQuestion(game, round.level, round.ctx, reviewTarget(store.game(id).concepts, round.index))
    current = { q, attempts: 0, locked: false }
    renderDots()
    show(q)

    // L'enfant ne lit pas le titre : la voix dit où il est, puis la première question.
    if (first && !known) speak(`${game.title}. | ${q.speech}`, q)
    else speakPrompt()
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

    showAnswerIfStuck()
  }

  // Après 2 erreurs, on montre doucement la bonne réponse : pas de frustration.
  function showAnswerIfStuck() {
    const { q, attempts } = current
    if (attempts >= (store.mode==="learn"?1:store.mode==="challenge"?3:2) && q.choices) {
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
    // Une première partie réussie : encore une, et le niveau monte.
    const almost = !store.practice && change === 0 && store.game(id).streak === 1 && store.game(id).level < game.levels
    return { stars, levelUp, almost, sticker, pokemon, chapter:finishChapter(id) }
  }

  function finish() {
    stopFit()
    current = null
    mascot.destroy()
    renderReward(round.reward)
  }

  function renderReward({ stars, levelUp, almost, sticker, pokemon,chapter }) {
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
        ${landscape({ rays: true })}
        <div class="reward-card">
          <div class="reward-head">
            <div class="mascot-wrap reward-mascot is-happy" data-mascot>${mascotSvg()}</div>
            <h1 class="reward-title cutout" data-text="${title}" style="--len:${title.length}">${title}</h1>
            <div class="reward-stars" role="img" aria-label="${stars} étoiles sur ${TOTAL}">
              ${Array.from({ length: TOTAL }, (_, i) => `<span class="mask mask-star-2 reward-star ${i < stars ? 'on' : ''}" style="--i:${i}"></span>`).join('')}
            </div>
            <p class="reward-text">${text}</p>
            ${levelUp ? `<div class="level-up pop-in">🚀 ${levelName(levelUp)} débloqué !</div>` : almost ? `<p class="reward-text">🌱 Encore une partie comme ça, et tu montes !</p>` : ''}
          </div>
          <div class="reward-prizes">
            <div data-sticker-zone class="min-h-40 grid place-items-center">
              ${sticker ? giftButton() : '<p class="reveal-name">🏆 Tu as tous les autocollants ! +3 étoiles</p>'}
            </div>
            ${pokemon ? `<div data-pokemon-zone class="min-h-40 grid place-items-center">${giftButton(true)}</div>` : ''}
          </div>
          <div class="reward-actions">
            ${chapter?'<a class="btn btn-primary" href="#/histoires">📖 La suite</a>':''}
            <button type="button" class="btn btn-primary btn-xl rounded-full shadow-pop" data-again>${icon('replay')} Rejouer</button>
            <a href="#/monde/${menuOf(game)}" class="btn btn-secondary btn-xl rounded-full shadow-pop">${icon('games')} Autres jeux</a>
            <a href="#/" class="btn btn-xl btn-circle bg-base-200 border-0 shadow-pop text-2xl text-secondary" aria-label="Accueil">${icon('home')}</a>
            ${favoriteButton(game)}
          </div>
        </div>
      </div>`

    mascot = bindMascot(app.querySelector('[data-mascot]'))
    bindFavorites(app)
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

    app.querySelector('[data-again]').addEventListener('click', () => {
      replayed = id
      refresh()
    })
    // Le coffret s'ouvre, puis la surprise en sort.
    const reveal = async (button, zone, html, line) => {
      await openGift(button)
      if (!alive) return
      sfx.magic()
      zone.innerHTML = html
      burst(zone)
      mascot.mood('happy')
      say(line)
    }
    const prize = (selector, zone, html, line) =>
      app.querySelector(selector)?.addEventListener('click', (e) => reveal(e.currentTarget, app.querySelector(zone), html(), line), { once: true })
    prize(
      '[data-pochette]',
      '[data-sticker-zone]',
      () => stickerSurprise(sticker),
      sticker && `Tu as gagné ${sticker.n} ! Il va dans ton album.`,
    )
    prize(
      '[data-pokeball]',
      '[data-pokemon-zone]',
      () => surprise(pokemonImage(pokemon, 'poke-big', true), pokemon.name, '#/album/pokemon', `${icon('sticker')} Mes Pokémon`),
      pokemon && `Tu as gagné | ${pokemon.say} !`,
    )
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
