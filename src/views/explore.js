// Modes découverte : l'abécédaire et la file des nombres jusqu'à 30.
import { gameIcon } from '../data/vignettes.js'
import { ABC_WORDS, ALPHABET, LETTER_NAMES } from '../data/letters.js'
import { say, sayVerses, stopSpeech } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import { mascotSvg } from '../components/mascot.js'
import { menuOf } from '../games/index.js'
import { backButton, restartAnim } from '../components/ui.js'
import { icon } from '../components/icon.js'

export function renderExplore(app, game) {
  let alive = true
  let token = 0 // change à chaque arrêt de la comptine

  const isAbc = game.id === 'abecedaire'
  const keys = isAbc ? ALPHABET : Array.from({ length: 30 }, (_, i) => i + 1)

  const chantLabel = `${icon('music')} <span class="chant-text">${isAbc ? "Écoute l'alphabet" : 'Compte avec moi'}</span>`
  app.innerHTML = `
    <div class="screen">
      <header class="topbar">
        ${backButton(`#/monde/${menuOf(game)}`)}
        <h1 class="world-heading">${gameIcon(game)} ${game.title}</h1>
        <button type="button" class="btn btn-primary btn-lg rounded-full shadow-pop" data-chant>${chantLabel}</button>
      </header>
      <section class="detail-card" data-detail>
        <div class="mascot-wrap">${mascotSvg()}</div>
        <p class="text-2xl font-bold">${isAbc ? 'Touche une lettre !' : 'Touche un nombre !'}</p>
      </section>
      <section class="${isAbc ? 'abc-grid' : 'num-grid'}">
        ${keys
          .map((k, i) =>
            isAbc
              ? `<button type="button" class="abc-key pal-${i % 6}" data-k="${k}" aria-label="lettre ${k}"><span class="up">${k}</span><span class="low">${k.toLowerCase()}</span></button>`
              : `<button type="button" class="num-key pal-${Math.floor(i / 10) % 6}" data-k="${k}">${k}</button>`,
          )
          .join('')}
      </section>
    </div>`

  const detail = app.querySelector('[data-detail]')
  const chantBtn = app.querySelector('[data-chant]')
  const keyEl = (k) => app.querySelector(`[data-k="${k}"]`)

  function showLetter(l) {
    const [word, emoji] = ABC_WORDS[l]
    const w = word.toUpperCase()
    detail.innerHTML = `
      <div class="abc-letters"><span>${l}</span><span>${l.toLowerCase()}</span></div>
      <div class="abc-word"><span class="emoji">${emoji}</span><span class="word"><b>${w.charAt(0)}</b>${w.slice(1)}</span></div>`
    restartAnim(detail, 'pop-in')
  }

  function dotsFor(n) {
    const rows = []
    for (let i = 0; i < n; i += 10) {
      const inRow = Math.min(10, n - i)
      const first = Math.min(5, inRow)
      rows.push(
        `<div class="dots-row"><span>${'<i></i>'.repeat(first)}</span>${inRow > 5 ? `<span>${'<i></i>'.repeat(inRow - 5)}</span>` : ''}</div>`,
      )
    }
    return `<div class="dots-grid">${rows.join('')}</div>`
  }

  function showNumber(n) {
    detail.innerHTML = `<span class="num-big">${n}</span>${dotsFor(n)}`
    restartAnim(detail, 'pop-in')
  }

  function speakKey(k) {
    if (isAbc) {
      const name = LETTER_NAMES[k]
      return say(`${name}. ${name}, comme ${ABC_WORDS[k][0]}.`)
    }
    return say(String(k))
  }

  app.querySelectorAll('[data-k]').forEach((btn) =>
    btn.addEventListener('click', () => {
      stopChant()
      const k = isAbc ? btn.dataset.k : Number(btn.dataset.k)
      sfx.tap()
      restartAnim(btn, 'pop-in')
      if (isAbc) showLetter(k)
      else showNumber(k)
      speakKey(k)
    }),
  )

  function stopChant() {
    token++
    chantBtn.innerHTML = chantLabel
    app.querySelectorAll('.is-singing').forEach((e) => e.classList.remove('is-singing'))
  }

  // La comptine part par phrases entières (comme la chanson de l'alphabet,
  // ou les nombres dix par dix) : la voix coule, et la touche dite s'allume.
  const PHRASES = isAbc ? ['ABCDEFG', 'HIJKLMNOP', 'QRSTUV', 'WXYZ'].map((p) => p.split('')) : [0, 10, 20].map((s) => keys.slice(s, s + 10))

  function sing(k) {
    const el = keyEl(k)
    app.querySelectorAll('.is-singing').forEach((e) => e.classList.remove('is-singing'))
    el.classList.add('is-singing')
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    if (isAbc) showLetter(k)
    else showNumber(k)
  }

  async function chant() {
    const my = ++token
    chantBtn.innerHTML = `${icon('stop')} Stop`
    const ended = await sayVerses(
      PHRASES.map((phrase) => phrase.map((k) => (isAbc ? LETTER_NAMES[k] : String(k)))),
      { rate: 0.95, onPart: (v, i) => alive && my === token && sing(PHRASES[v][i]) },
    )
    if (!alive || my !== token) return
    stopChant()
    if (!ended) return // tablette en veille : la comptine s'arrête là
    sfx.fanfare()
    say(isAbc ? "Bravo ! Tu connais tout l'alphabet !" : "Bravo ! On a compté jusqu'à 30 !")
  }

  chantBtn.addEventListener('click', () => {
    sfx.tap()
    if (chantBtn.textContent.includes('Stop')) {
      stopChant()
      stopSpeech()
    } else {
      chant()
    }
  })

  say(isAbc ? "Voici l'abécédaire. Touche une lettre pour l'écouter !" : 'Touche un nombre pour l’écouter, ou compte avec moi !')

  return () => {
    alive = false
    token++
  }
}
