// Découverte du chinois : toucher un nombre ou une couleur pour l'entendre en chinois,
// ou tout écouter d'un coup (« Compte en chinois », « Toutes les couleurs »).
import { ZH_COLORS, ZH_NUMBERS, ZH_TEENS } from '../../data/chinese.js'
import { COLORS } from '../../data/drawings.js'
import { say, stopSpeech } from '../../lib/speech.js'
import { sfx } from '../../lib/sound.js'
import { sayFrZh, sayZh, zhApproximate } from '../../lib/zh.js'
import { restartAnim } from '../../components/ui.js'
import { paintBlob, theColor } from '../../games/chinois/ecoute-couleur.js'
import { lifecycle, studioTop } from './common.js'
import { icon } from '../../components/icon.js'

// Les points du nombre ; au-delà de 10, deux rangées de 10 (une dizaine pleine, puis le reste).
const dots = (n) => `<span class="zh-dots ${n > 10 ? 'zh-dots-wide' : ''}" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`

export const approxNote = () =>
  zhApproximate()
    ? '<p class="zh-note">🔈 Pas de voix chinoise sur cet appareil : la prononciation est approchée. (Les parents trouveront comment en ajouter une dans l’espace parents.)</p>'
    : ''

export function renderZhDiscovery(app, game) {
  const life = lifecycle()
  const numbers = game.id === 'zh-nombres'
  // Les nombres ont deux pages : de 1 à 10, puis de 11 à 20.
  const pages = numbers ? [ZH_NUMBERS, ZH_TEENS] : [ZH_COLORS]
  let items = pages[0]
  const chantLabel = `${icon('music')} <span class="chant-text">${numbers ? 'Compte en chinois' : 'Toutes les couleurs'}</span>`
  let token = 0

  const keys = () =>
    items
      .map((it, i) =>
        numbers
          ? `<button type="button" class="zh-key pal-${i % 6} ${it.n > 10 ? 'zh-key-teen' : ''}" data-i="${i}" aria-label="${it.n}">
               <span class="zh-key-char" lang="zh-CN">${it.zh}</span><span class="zh-key-num">${it.n}</span>
             </button>`
          : `<button type="button" class="zh-key zh-key-color" data-i="${i}" aria-label="${it.fr}">
               ${paintBlob(it.key)}<span class="zh-key-char" lang="zh-CN">${it.zh}</span>
             </button>`,
      )
      .join('')

  const pageTabs = numbers
    ? `<div class="zh-pages" role="group" aria-label="Quels nombres ?">
         <button type="button" class="zh-page is-on" data-page="0">1 → 10</button>
         <button type="button" class="zh-page" data-page="1">11 → 20</button>
       </div>`
    : ''

  app.innerHTML = `
    <div class="screen studio zh-screen">
      ${studioTop(game, {
        right: `${pageTabs}<button type="button" class="btn btn-primary btn-lg rounded-full shadow-pop" data-chant>${chantLabel}</button>`,
      })}
      ${approxNote()}
      <button type="button" class="detail-card zh-detail" data-detail aria-label="Réécouter">
        <span class="text-2xl font-bold">${numbers ? 'Touche un nombre !' : 'Touche une couleur !'}</span>
      </button>
      <main class="${numbers ? 'zh-num-grid' : 'zh-color-grid'}" data-keys>${keys()}</main>
    </div>`

  const detail = app.querySelector('[data-detail]')
  const chantBtn = app.querySelector('[data-chant]')
  const grid = app.querySelector('[data-keys]')
  let shown = null

  function show(i) {
    const it = items[i]
    shown = it
    detail.innerHTML = numbers
      ? `<span class="zh-digit">${it.n}</span>${dots(it.n)}<span class="zh-big"><span class="zh-char" lang="zh-CN">${it.zh}</span><span class="zh-py">${it.py}</span></span>`
      : `${paintBlob(it.key, true)}<span class="zh-fr">${it.fr}</span><span class="zh-big"><span class="zh-char" lang="zh-CN">${it.zh}</span><span class="zh-py">${it.py}</span></span>`
    restartAnim(detail, 'pop-in')
    app.querySelectorAll('.zh-key').forEach((k) => k.classList.toggle('is-singing', Number(k.dataset.i) === i))
  }

  const french = (it) => (numbers ? `${it.n}. En chinois :` : `${theColor(it.fr)}. En chinois :`)

  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.zh-key')
    if (!b) return
    stopChant()
    sfx.tap()
    const i = Number(b.dataset.i)
    show(i)
    sayFrZh(french(items[i]), items[i])
  })

  app.querySelectorAll('[data-page]').forEach((tab) =>
    tab.addEventListener('click', () => {
      const page = Number(tab.dataset.page)
      if (items === pages[page]) return
      stopChant()
      stopSpeech()
      sfx.tap()
      items = pages[page]
      shown = null
      app.querySelectorAll('[data-page]').forEach((t) => t.classList.toggle('is-on', t === tab))
      grid.innerHTML = keys()
      restartAnim(grid, 'pop-in')
      detail.innerHTML = `<span class="text-2xl font-bold">Touche un nombre !</span>`
      if (page === 1) say('De 11 à 20 ! En chinois, on dit dix-un, dix-deux… Facile !')
    }),
  )
  detail.addEventListener('click', () => {
    if (!shown) return
    sfx.tap()
    restartAnim(detail, 'pop-in')
    sayZh(shown)
  })

  function stopChant() {
    token++
    chantBtn.innerHTML = chantLabel
  }

  async function chant() {
    const my = ++token
    chantBtn.innerHTML = `${icon('stop')} Stop`
    for (let i = 0; i < items.length; i++) {
      if (!life.alive() || my !== token) return
      show(i)
      // Les couleurs : le nom en français, puis en chinois. Les nombres : seulement en chinois, comme une comptine.
      const ok = numbers ? await sayZh(items[i], { interrupt: i === 0 }) : await sayFrZh(`${items[i].fr} :`, items[i], { interrupt: i === 0 })
      if (!ok && my === token && life.alive()) await new Promise((r) => setTimeout(r, 700))
    }
    if (life.alive() && my === token) {
      stopChant()
      sfx.fanfare()
      const upTo = items[items.length - 1].n
      say(numbers ? `Bravo ! Tu sais compter jusqu'à ${upTo} en chinois !` : 'Bravo ! Tu connais les couleurs en chinois !')
    }
  }

  chantBtn.addEventListener('click', () => {
    sfx.tap()
    if (chantBtn.textContent.includes('Stop')) {
      stopChant()
      stopSpeech()
    } else chant()
  })

  say(
    numbers
      ? 'Touche un nombre pour l’entendre en chinois, ou compte avec moi !'
      : 'Touche une couleur pour l’entendre en chinois !',
  )

  return () => {
    token++
    life.end()
  }
}
