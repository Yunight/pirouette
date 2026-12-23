// Coloriage : on choisit un pot de peinture, on touche une zone du dessin.
// - libre : toutes les couleurs, le fond aussi se colorie ;
// - magique : chaque zone porte un numéro, et chaque numéro a sa couleur ;
// - zh : comme le libre, mais chaque couleur est dite en chinois.
import { COLORS, DRAWINGS_BY_ID, DRAWING_FAMILIES, PALETTE, drawingSvg, labelPoint, regionsOf } from '../../data/drawings.js'
import { fitLabels } from '../../lib/label-fit.js'
import { ZH_COLORS_BY_KEY } from '../../data/chinese.js'
import { store } from '../../lib/store.js'
import { say } from '../../lib/speech.js'
import { sfx } from '../../lib/sound.js'
import { burst } from '../../lib/fx.js'
import { sayFrZh } from '../../lib/zh.js'
import { bareName, rand } from '../../lib/utils.js'
import { theColor } from '../../games/chinois/ecoute-couleur.js'
import { levelStars, restartAnim } from '../../components/ui.js'
import { backHere, lifecycle, showDone, studioTop } from './common.js'
import { icon } from '../../components/icon.js'

/** Les couleurs d'un coloriage magique, dans l'ordre : la 1re couleur rencontrée porte le numéro 1… */
export function magicNumbers(drawing) {
  const order = []
  for (const r of regionsOf(drawing)) if (!order.includes(r.color)) order.push(r.color)
  return order
}

/**
 * Les niveaux du coloriage magique : le premier numéro des pots de peinture, et ce qui est écrit
 * dans les zones (le nombre, une addition, une soustraction, les deux, 10 + quelque chose, un double).
 */
export const MAGIC_LEVELS = {
  1: { first: 1, op: 'num' },
  2: { first: 2, op: 'add' },
  3: { first: 1, op: 'sub', most: 3 },
  4: { first: 4, op: 'add' },
  5: { first: 3, op: 'sub', most: 5 },
  6: { first: 2, op: 'mix', most: 3 },
  7: { first: 11, op: 'ten' },
  8: { first: 5, op: 'sub', most: 7 },
  9: { first: 2, op: 'double' },
  10: { first: 5, op: 'mix', most: 6 },
}

/** « Le 4, c'est l'orange. » */
export const potLine = (n, color) => `Le ${n}, c'est ${theColor(COLORS[color].name)}.`

/** La consigne, avec le numéro du premier pot (il change avec le niveau). */
export const magicIntro = (drawing, level) =>
  `Touche une couleur, puis les zones qui ont son numéro. ${potLine((MAGIC_LEVELS[level] ?? MAGIC_LEVELS[1]).first, magicNumbers(drawing)[0])}`

/** Ce qui est écrit dans une zone du coloriage magique pour le nombre n, au niveau donné. */
export function magicCalc(n, level) {
  const { op, most = 3 } = MAGIC_LEVELS[level] ?? MAGIC_LEVELS[1]
  const add = () => {
    const a = n === 1 ? rand(0, 1) : rand(1, n - 1)
    return { text: `${a}+${n - a}`, said: `${a} plus ${n - a}` }
  }
  const sub = () => {
    const b = rand(Math.min(2, most), most)
    return { text: `${n + b}−${b}`, said: `${n + b} moins ${b}` }
  }
  if (op === 'add') return add()
  if (op === 'sub') return sub()
  if (op === 'mix') return Math.random() < 0.5 ? add() : sub()
  if (op === 'ten') return { text: `10+${n - 10}`, said: `10 plus ${n - 10}` }
  if (op === 'double') {
    // Les doubles (3+3), et les presque doubles (3+4).
    const a = Math.floor(n / 2)
    return { text: `${a}+${n - a}`, said: `${a} plus ${n - a}` }
  }
  return { text: String(n), said: '' }
}

const saveKey = (mode, id) => (mode === 'magique' ? `magique:${id}` : id)

// La famille de dessins ouverte en dernier : on la retrouve en revenant à la galerie.
let lastFamily = DRAWING_FAMILIES[0].id

export function renderColoring(app, game, { mode = 'libre' } = {}) {
  const life = lifecycle()
  const magic = mode === 'magique'
  const zh = mode === 'zh'

  // ---------- Choix du dessin ----------
  // Plus de 100 dessins : rangés en familles, une famille à la fois (onglets en haut).
  function gallery({ family = lastFamily, firstVisit = true } = {}) {
    const fam = DRAWING_FAMILIES.find((f) => f.id === family) ?? DRAWING_FAMILIES[0]
    lastFamily = fam.id
    const done = (d) => {
      const fills = store.state.coloring[saveKey(mode, d.id)] ?? {}
      return magic && regionsOf(d).every((r) => fills[r.i] === r.color)
    }
    app.innerHTML = `
      <div class="screen studio">
        ${studioTop(game)}
        <nav class="gallery-tabs" aria-label="Familles de dessins">
          ${DRAWING_FAMILIES.map(
            (f) => `<button type="button" class="gallery-tab ${f.id === fam.id ? 'is-on' : ''}" data-family="${f.id}"
              aria-label="${f.name}" aria-pressed="${f.id === fam.id}"><span aria-hidden="true">${f.emoji}</span></button>`,
          ).join('')}
        </nav>
        <p class="studio-hint">${fam.name} · choisis un dessin !</p>
        <main class="gallery-grid">
          ${fam.drawings.map((d, i) => {
            const fills = store.state.coloring[saveKey(mode, d.id)] ?? {}
            return `<button type="button" class="gallery-item" data-d="${d.id}" style="--i:${i}" aria-label="${d.name}">
              ${drawingSvg(d, { fills, bg: fills.bg ? COLORS[fills.bg].hex : null })}
              ${done(d) ? '<span class="gallery-done" aria-hidden="true">⭐</span>' : ''}
            </button>`
          }).join('')}
        </main>
      </div>`
    app.querySelectorAll('[data-d]').forEach((b) =>
      b.addEventListener('click', () => {
        sfx.tap()
        open(DRAWINGS_BY_ID[b.dataset.d])
      }),
    )
    app.querySelectorAll('[data-family]').forEach((b) =>
      b.addEventListener('click', () => {
        if (b.dataset.family === fam.id) return
        sfx.tap()
        gallery({ family: b.dataset.family, firstVisit: false })
        window.scrollTo({ top: 0 })
      }),
    )
    if (!firstVisit) {
      say(fam.name)
      return
    }
    say(
      magic
        ? 'Le coloriage magique ! Chaque numéro a sa couleur. Choisis un dessin.'
        : zh
          ? 'On colorie en chinois ! Choisis un dessin.'
          : 'Choisis un dessin à colorier !',
    )
  }

  // ---------- Colorier ----------
  function open(drawing) {
    const key = saveKey(mode, drawing.id)
    let fills = { ...(store.state.coloring[key] ?? {}) }
    const regions = regionsOf(drawing)
    // Un coloriage magique déjà fini repart à zéro : on peut le refaire.
    if (magic && regions.every((r) => fills[r.i] === r.color)) fills = {}
    const numbers = magic ? magicNumbers(drawing) : []
    const level = magic ? store.practice ?? store.game(game.id).level : 1
    // Avec les additions, les pots commencent au 2 au moins : pas de « 1+0 » partout.
    const first = (MAGIC_LEVELS[level] ?? MAGIC_LEVELS[1]).first
    const potNum = (c) => numbers.indexOf(c) + first
    const numOf = (r) => potNum(r.color)
    const calc = Object.fromEntries(regions.map((r) => [r.i, magicCalc(numOf(r), level)]))
    const pots = magic ? numbers : PALETTE
    let color = pots[0]
    let eraser = false
    const undo = []
    let finished = false

    const labels = magic
      ? `<g class="num-labels ${level > 1 ? 'is-calc' : ''}" aria-hidden="true">${regions
          .filter((r) => fills[r.i] !== r.color)
          .map((r) => {
            const [x, y] = labelPoint(r)
            return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" data-label="${r.i}">${calc[r.i].text}</text>`
          })
          .join('')}</g>`
      : ''

    app.innerHTML = `
      <div class="screen studio coloring-screen">
        ${studioTop(game, {
          back: backHere('Revenir aux dessins'),
          title: `<span class="capitalize">${bareName(drawing.name)}</span>`,
          right: magic
            ? `<button type="button" aria-label="Choisir le niveau" class="level-chip">${levelStars(level, game.levels)}</button>`
            : `<button type="button" class="btn btn-circle btn-lg bg-white border-0 shadow-pop text-2xl text-secondary" data-undo aria-label="Annuler">${icon('undo')}</button>`,
        })}
        <div class="coloring-layout">
          <div class="coloring-board" data-board>
            ${drawingSvg(drawing, { fills, bg: magic ? '#ffffff' : fills.bg ? COLORS[fills.bg].hex : '#ffffff', extra: labels, cls: magic ? 'is-magic' : 'is-free' })}
          </div>
          <div class="palette ${magic ? 'palette-magic' : ''}" role="radiogroup" aria-label="Couleurs">
            ${zh ? '<div class="zh-chip" data-zh><span class="text-base">Touche une couleur</span></div>' : ''}
            ${pots
              .map(
                (c) =>
                  `<button type="button" class="pot ${c === 'blanc' ? 'is-white' : ''}" data-color="${c}" style="--c:${COLORS[c].hex}" role="radio" aria-label="${magic ? `${potNum(c)}, ${COLORS[c].name}` : COLORS[c].name}">${
                    magic ? `<span class="pot-num">${potNum(c)}</span>` : ''
                  }</button>`,
              )
              .join('')}
            ${
              magic
                ? ''
                : `<button type="button" class="pot pot-tool" data-eraser aria-label="Gomme">${icon('eraser')}</button>
                   <button type="button" class="pot pot-tool" data-clear aria-label="Page blanche">${icon('trash')}</button>`
            }
            <button type="button" class="btn btn-success btn-lg rounded-full shadow-pop palette-done ${magic ? 'hidden' : ''}" data-finish>${icon('check')} J'ai fini</button>
          </div>
        </div>
      </div>`

    const svg = app.querySelector('svg.drawing')
    // Un numéro caché sous une autre forme, ou collé à un autre, va là où on le voit bien.
    if (magic) fitLabels(svg)
    const bgRect = svg.querySelector('[data-bg]')
    const shapeOf = (i) => svg.querySelector(`[data-r="${i}"]`)
    const zhChip = app.querySelector('[data-zh]')

    function selectPot(c, speak = true) {
      color = c
      eraser = false
      app.querySelectorAll('.pot').forEach((p) => {
        const on = p.dataset.color === c
        p.classList.toggle('is-on', on)
        p.setAttribute('aria-checked', on)
      })
      if (!speak) return
      if (magic) say(potLine(potNum(c), c))
      else if (zh) {
        const z = ZH_COLORS_BY_KEY[c]
        zhChip.innerHTML = `<span class="pot-mini" style="--c:${COLORS[c].hex}"></span><span lang="zh-CN" class="zh-char">${z.zh}</span><span class="zh-py">${z.py}</span>`
        restartAnim(zhChip, 'pop-in')
        sayFrZh(`${COLORS[c].name} :`, z)
      } else say(COLORS[c].name)
    }

    function paint(i, c) {
      if (i === 'bg') {
        bgRect.setAttribute('fill', c ? COLORS[c].hex : '#ffffff')
      } else {
        const el = shapeOf(i)
        el.setAttribute('fill', c ? COLORS[c].hex : '#ffffff')
        el.classList.remove('just-filled')
        void el.getBoundingClientRect()
        el.classList.add('just-filled')
      }
      if (c) fills[i] = c
      else delete fills[i]
    }

    const save = () => store.saveColoring(key, { ...fills })

    function onShape(target) {
      if (finished) return
      const isBg = target.hasAttribute('data-bg')
      if (isBg && magic) return
      const i = isBg ? 'bg' : Number(target.dataset.r)
      if (magic) return onMagic(i)
      const next = eraser ? undefined : color
      if (fills[i] === next) return
      undo.push([[i, fills[i]]])
      if (undo.length > 60) undo.shift()
      paint(i, next)
      eraser ? sfx.unpop() : sfx.pop()
      save()
    }

    function onMagic(i) {
      const region = regions.find((r) => r.i === i)
      if (fills[i] === region.color) return
      if (region.color !== color) {
        const n = numOf(region)
        const { said } = calc[i]
        sfx.wrong()
        say(
          said
            ? `Oups ! Ici, c'est ${said}. Ça fait ${n}. ${potLine(n, region.color)}`
            : `Oups ! Ici, c'est le ${n}. ${potLine(n, region.color)}`,
        )
        const pot = app.querySelector(`.pot[data-color="${region.color}"]`)
        restartAnim(pot, 'is-hint')
        return
      }
      paint(i, color)
      svg.querySelector(`[data-label="${i}"]`)?.remove()
      sfx.pop()
      save()
      if (regions.every((r) => fills[r.i] === r.color)) magicDone()
    }

    function magicDone() {
      finished = true
      bgRect.setAttribute('fill', drawing.bg)
      bgRect.classList.add('just-filled')
      sfx.magic()
      burst(svg)
      life.later(
        () =>
          showDone(app, game, life, {
            stars: 3,
            title: 'Magique !',
            text: level > 1 ? `Tu as calculé et colorié ${drawing.name} !` : `Tu as colorié ${drawing.name} !`,
            speech: `Magique ! Tu as colorié ${drawing.name} avec les bonnes couleurs !`,
            again: gallery,
            againLabel: `${icon('replay')} Un autre dessin`,
          }),
        1100,
      )
    }

    svg.addEventListener('click', (e) => {
      const t = e.target.closest('[data-r], [data-bg]')
      if (t) onShape(t)
    })
    app.querySelectorAll('[data-color]').forEach((p) =>
      p.addEventListener('click', () => {
        sfx.tap()
        selectPot(p.dataset.color)
      }),
    )
    app.querySelector('[data-back]').addEventListener('click', () => {
      sfx.tap()
      gallery()
    })
    app.querySelector('[data-eraser]')?.addEventListener('click', (e) => {
      sfx.tap()
      eraser = true
      app.querySelectorAll('.pot').forEach((p) => {
        p.classList.toggle('is-on', p === e.currentTarget)
        p.setAttribute('aria-checked', p === e.currentTarget)
      })
      say('La gomme : touche une zone pour l’effacer.')
    })
    app.querySelector('[data-clear]')?.addEventListener('click', () => {
      const all = Object.keys(fills)
      if (!all.length) return
      sfx.unpop()
      undo.push(all.map((i) => [i === 'bg' ? 'bg' : Number(i), fills[i]]))
      all.forEach((i) => paint(i === 'bg' ? 'bg' : Number(i), undefined))
      save()
      say('Page blanche ! Tu peux tout recommencer. La flèche te rend ton coloriage.')
    })
    app.querySelector('[data-undo]')?.addEventListener('click', () => {
      const step = undo.pop()
      if (!step) return
      sfx.unpop()
      step.forEach(([i, c]) => paint(i, c))
      save()
    })
    app.querySelector('[data-finish]')?.addEventListener('click', () => {
      sfx.tap()
      const colored = regions.filter((r) => fills[r.i]).length
      if (colored < Math.ceil(regions.length / 2)) {
        say("Colorie encore un peu ton dessin, puis touche « J'ai fini ».")
        return
      }
      showDone(app, game, life, {
        stars: 2,
        title: 'Magnifique !',
        text: 'Ton coloriage est rangé avec tes dessins.',
        speech: 'Magnifique ! Quel beau coloriage !',
        again: gallery,
        againLabel: `${icon('replay')} Un autre dessin`,
      })
    })

    selectPot(color, false)
    if (magic) {
      say(magicIntro(drawing, level))
    } else if (zh) {
      say('Touche une couleur : je te dis son nom en chinois. Puis touche le dessin !')
    } else {
      say('Choisis une couleur, puis touche le dessin !')
    }
  }

  gallery()
  return () => life.end()
}
