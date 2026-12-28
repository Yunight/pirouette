import { advance, samplePath, traceStar, zoomTo } from '../../components/trace-star.js'
import { game } from './kit.js'
import { pick, escapeHtml } from '../../lib/utils.js'
import { store } from '../../lib/store.js'
import { models } from '../../data/handwriting.js'

// Les accents des capitales, à poser au-dessus (ou dessous) d'une lettre de 100 de haut.
const ACCENTS = { '\u0301': 'M92 16L112 0', '\u0300': 'M88 0L108 16', '\u0302': 'M84 16L100 0L116 16', '\u0308': 'M84 8h1M116 8h1', '\u0303': 'M80 14Q90 0 100 8T120 2', '\u0327': 'M102 132Q118 146 96 154' }
const SMALL = { '-': ['M75 82H125'], ' ': ['M80 130h0M120 130h0'] }

/** Un mot en lettres d'un seul trait, comme on les trace ; null si une lettre n'a pas de modèle. */
export function strokes(word) {
  const letters = []
  for (const c of word.normalize('NFD')) {
    if (ACCENTS[c]) letters.at(-1)?.push(ACCENTS[c])
    else {
      const lines = models.upper[c] ?? models.digits[c] ?? SMALL[c]
      if (!lines) return null
      letters.push([...lines])
    }
  }
  return letters.map((lines) => `<g>${lines.map((d) => `<path d="${d}"/>`).join('')}</g>`).join('')
}

/** Pose les lettres côte à côte sur la ligne du cahier (146), aussi grandes que la feuille le permet. */
function layOut(group) {
  const letters = [...group.children]
  const boxes = letters.map((g) => g.getBBox())
  const total = boxes.reduce((sum, b) => sum + b.width, 0) + 34 * (letters.length - 1)
  const scale = Math.min(1.06, 350 / total)
  let x = 200 - (total * scale) / 2
  letters.forEach((g, i) => {
    g.setAttribute('transform', `translate(${x - boxes[i].x * scale} ${146 - 130 * scale}) scale(${scale})`)
    x += (boxes[i].width + 34) * scale
  })
  return scale * 100
}

const paths = [
  ['un trait couché', 'M40 95 H360'],
  ['un trait debout', 'M200 25 V165'],
  ['un trait qui monte', 'M60 155 L340 35'],
  ['un trait qui descend', 'M60 35 L340 155'],
  ['des ponts', 'M40 145 Q80 -65 120 145 Q160 -65 200 145 Q240 -65 280 145 Q320 -65 360 145'],
  ['des vagues', 'M40 95 Q80 -25 120 95 T200 95 T280 95 T360 95'],
  ['des boucles', 'M30 145 C190 -120 75 165 130 145 C290 -120 175 165 230 145 C390 -120 275 165 370 135'],
  ['une spirale', 'M200 90 C230 50 260 140 190 135 C80 115 165 -20 255 46 C345 120 185 220 110 133'],
]
const cursive = {
  e: 'M130 135 C260 60 150 45 150 105 Q150 175 245 115',
  l: 'M140 140 C280 -45 165 10 165 85 Q165 180 250 120',
  u: 'M120 125 L155 70 L150 135 Q180 165 215 70 L210 140 Q220 155 250 125',
  i: 'M125 130 L185 70 L180 135 Q185 160 245 120 M190 40 l2 0',
}
function write(l) {
  const raw = store.state.profile.name.trim().toUpperCase()
  const name = /^[A-ZÀ-ÖØ-Ü -]{1,12}$/.test(raw) ? raw : ''
  const [word, path] =
    l < 5
      ? pick(paths.slice(2 * l - 2, 2 * l))
      : l === 7
        ? pick(Object.entries(cursive))
        : [
            pick(
              [
                null,
                null,
                null,
                null,
                null,
                [...'ELTFHIA'],
                [...'0123456789'],
                null,
                ['LA', 'MI', 'LU', 'PA'],
                [name || 'LÉA', 'AMI', 'MOTO', 'LUNE'],
                ['LAPIN', 'POMME', 'ÉCOLE', name || 'VÉLO'],
              ][l],
            ),
          ]
  const prompt = l < 5 ? 'Trace ' + word : 'Écris ' + word
  return {
    type: 'custom',
    key: word,
    prompt,
    speech: prompt + '. Pars du point vert quand tu le vois.',
    mount({ visual, choices }, api) {
      const size = Math.min(135, 500 / word.length)
      const letters = path ? null : strokes(word)
      const guide = path
        ? `<path d="${path}"/>`
        : letters ?? `<text x="200" y="146" font-size="${size}" text-anchor="middle" font-family="Andika">${escapeHtml(word)}</text>`
      visual.innerHTML = `<div class="w-full text-center">
        <svg viewBox="0 0 400 190" class="trace-paper rounded-3xl bg-white shadow-pop" style="touch-action:none">
        <path stroke="#baddff" d="M-900 40H1300M-900 95H1300M-900 146H1300"/>
        <g fill="none" stroke="#afa1d8" stroke-linecap="round" stroke-linejoin="round" stroke-width="${path || letters ? 12 : 3}">${guide}</g>
        <g data-ink stroke="#5742be" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"></g></svg></div>`
      choices.innerHTML = `<div class="gs-row"><button class="btn btn-lg" data-clear>Effacer</button>
        ${path ? '<button class="btn btn-lg" data-demo aria-label="Voir le tracé">▶</button>' : ''}
        <button class="btn btn-lg btn-secondary" data-guide>Modèle</button>
        <button class="btn btn-lg btn-primary" data-done disabled>J’ai fini</button></div>`
      const svg = visual.querySelector('svg')
      const guideGroup = svg.querySelector('g')
      const tall = letters ? layOut(guideGroup) * (/[^\p{ASCII}]/u.test(word) ? 1.3 : 1) : size * 0.86
      const box = guideGroup.getBBox()
      // La boîte d'un texte compte aussi le vide autour des lettres : on garde des capitales, accents compris.
      if (path) zoomTo(svg, box, { pad: 24, width: 170 })
      else zoomTo(svg, { x: box.x, width: box.width, y: 146 - tall, height: tall }, { pad: 14 })
      const ink = svg.querySelector('[data-ink]')
      const done = choices.querySelector('[data-done]')
      const points = path ? samplePath(guideGroup.firstElementChild) : []
      const star = traceStar(svg)
      let index = 0
      if (path) {
        const start = guideGroup.firstElementChild.getPointAtLength(0)
        guideGroup.insertAdjacentHTML(
          'beforeend',
          `<circle cx="${start.x}" cy="${start.y}" r="8" fill="#14966e" stroke="none"/>`,
        )
      }
      const demo = choices.querySelector('[data-demo]')
      if (demo) {
        const line = guideGroup.firstElementChild.cloneNode()
        line.setAttribute('stroke', '#18966e')
        line.setAttribute('stroke-width', '5')
        line.setAttribute('fill', 'none')
        line.classList.add('trace-demo')
        ink.before(line)
        const distance = line.getTotalLength()
        line.style.strokeDasharray = distance
        line.style.strokeDashoffset = distance
        demo.onclick = () => {
          line.classList.remove('show-trace')
          line.getBoundingClientRect()
          line.classList.add('show-trace')
          api.say('Pars du point vert et suis la ligne.')
        }
      }
      let scale = svg.getScreenCTM().a
      // L'étoile ne montre le chemin que s'il y a un modèle à suivre.
      function guideStar() {
        if (path && mode !== 2) star.place(points, index, scale)
        else star.hide()
      }
      let mode = l >= 9 ? 2 : l >= 3 ? 1 : 0
      function show() {
        guideGroup.style.opacity = mode === 2 ? 0 : 1
        guideGroup.style.strokeDasharray = mode === 1 ? '2 14' : 'none'
        guideStar()
      }
      show()
      // Tablette tournée : la feuille change de taille, l'étoile garde la sienne.
      new ResizeObserver(() => {
        const matrix = svg.getScreenCTM()
        if (!matrix) return
        scale = matrix.a
        toPaper = matrix.inverse()
        guideStar()
      }).observe(svg)
      let pointer,
        toPaper, // la place de la feuille à l'écran, mesurée au début de chaque trait
        stroke,
        length = 0,
        last
      function draw(e) {
        if (pointer !== e.pointerId || api.locked()) return
        const point = svg.createSVGPoint()
        point.x = e.clientX
        point.y = e.clientY
        const p = point.matrixTransform(toPaper)
        if (last) length += Math.hypot(last.x - p.x, last.y - p.y)
        last = p
        stroke.points.appendItem(p)
        if (path) index = advance(points, index, p, 20)
        guideStar()
        done.disabled = length < 45
      }
      svg.onpointerdown = (e) => {
        if (pointer != null || api.locked()) return
        pointer = e.pointerId
        svg.setPointerCapture(pointer)
        toPaper = svg.getScreenCTM().inverse()
        stroke = document.createElementNS(svg.namespaceURI, 'polyline')
        ink.append(stroke)
        last = null
        draw(e)
      }
      svg.onpointermove = draw
      svg.onpointerup = svg.onpointercancel = svg.onlostpointercapture = (e) => {
        if (pointer !== e.pointerId) return
        pointer = null
      }
      choices.querySelector('[data-guide]').onclick = () => {
        mode = (mode + 1) % 3
        show()
        api.say(['Suis le chemin', 'Suis les pointillés', 'À toi, sans modèle'][mode])
      }
      choices.querySelector('[data-clear]').onclick = () => {
        ink.replaceChildren()
        length = 0
        index = 0
        guideStar()
        done.disabled = true
      }
      done.onclick = () => {
        if (!api.locked()) api.correct(done)
      }
    },
  }
}
export default [
  game(
    'lettres',
    'cahier',
    'Mon cahier',
    '✍️',
    'violet',
    'Graphisme et copie en autoévaluation, sans notation de la forme.',
    [
      'Traits droits',
      'Obliques',
      'Ponts et vagues',
      'Boucles et spirales',
      'Capitales',
      'Chiffres',
      'Gestes cursifs',
      'Syllabes',
      'Prénom et mots',
      'Copie libre',
    ],
    write,
  ),
]
