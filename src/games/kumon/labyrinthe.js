// Les labyrinthes, comme dans les premiers cahiers de Kumon : on trace le chemin avec le doigt, sans se presser.
import { game } from '../gs/kit.js'
import { pick, range, shuffle } from '../../lib/utils.js'

const SIZES = [[3, 2], [4, 3], [5, 3], [5, 4], [6, 4], [7, 4], [7, 5], [8, 5], [9, 6], [10, 6]]
const PAIRS = [['🐰', '🥕', 'Aide le lapin à trouver sa carotte.'], ['🐭', '🧀', 'Aide la souris à trouver son fromage.'], ['🐶', '🦴', 'Aide le chien à trouver son os.'], ['🐝', '🌼', 'Aide l’abeille à trouver sa fleur.'], ['🐒', '🍌', 'Aide le singe à trouver sa banane.'], ['🚀', '🪐', 'Aide la fusée à trouver sa planète.']]

/** Un labyrinthe sans boucle : links[i] = les cases voisines ouvertes. Un seul chemin mène de la première à la dernière case. */
export function maze(w, h) {
  const links = Array.from({ length: w * h }, () => [])
  const seen = new Set([0])
  const stack = [0]
  while (stack.length) {
    const i = stack.at(-1)
    const [x, y] = [i % w, Math.floor(i / w)]
    const next = shuffle([x > 0 && i - 1, x < w - 1 && i + 1, y > 0 && i - w, y < h - 1 && i + w].filter((j) => j !== false && !seen.has(j)))[0]
    if (next === undefined) {
      stack.pop()
      continue
    }
    links[i].push(next)
    links[next].push(i)
    seen.add(next)
    stack.push(next)
  }
  return links
}

function labyrinth(l) {
  const [w, h] = SIZES[l - 1]
  const [hero, goal, prompt] = pick(PAIRS)
  const links = maze(w, h)
  const end = w * h - 1
  const S = 40
  const center = (i) => [(i % w) * S + S / 2, Math.floor(i / w) * S + S / 2]
  const walls = range(0, end).flatMap((i) => {
    const [x, y] = [(i % w) * S, Math.floor(i / w) * S]
    return [
      i % w < w - 1 && !links[i].includes(i + 1) && `M${x + S} ${y}V${y + S}`,
      i + w <= end && !links[i].includes(i + w) && `M${x} ${y + S}H${x + S}`,
    ].filter(Boolean)
  })
  return {
    key: hero + walls.join(''),
    type: 'custom',
    prompt,
    speech: `${prompt} | Trace le chemin avec ton doigt.`,
    hint: 'Si le chemin est bouché, reviens en arrière.',
    success: 'Tu as trouvé le chemin !',
    mount({ visual }, api) {
      visual.innerHTML = `<div class="stage"><div class="maze" style="--w:${w};--h:${h}"><svg viewBox="-3 -3 ${w * S + 6} ${h * S + 6}">
        <rect width="${w * S}" height="${h * S}" rx="8" class="maze-floor"/><polyline class="maze-path"/><path class="maze-walls" d="M0 0H${w * S}V${h * S}H0Z${walls.join('')}"/></svg>
        <span class="maze-hero">${hero}</span><span class="maze-goal">${goal}</span></div></div>`
      const box = visual.querySelector('.maze')
      const svg = visual.querySelector('svg')
      const line = visual.querySelector('polyline')
      const player = visual.querySelector('.maze-hero')
      const put = (el, i) => {
        const [x, y] = center(i)
        el.style.left = `${((x + 3) / (w * S + 6)) * 100}%`
        el.style.top = `${((y + 3) / (h * S + 6)) * 100}%`
      }
      const path = [0]
      const draw = () => {
        line.setAttribute('points', path.map((i) => center(i).join()).join(' '))
        put(player, path.at(-1))
      }
      put(visual.querySelector('.maze-goal'), end)
      draw()
      /** Avance vers la case sous le doigt, tant que le passage est ouvert ; revenir sur ses pas efface le trait. */
      const go = (e) => {
        if (api.locked()) return
        const r = svg.getBoundingClientRect()
        const x = Math.floor((((e.clientX - r.left) / r.width) * (w * S + 6) - 3) / S)
        const y = Math.floor((((e.clientY - r.top) / r.height) * (h * S + 6) - 3) / S)
        if (x < 0 || y < 0 || x >= w || y >= h) return
        const target = y * w + x
        // Un doigt rapide saute des cases : on suit la ligne droite, case par case.
        for (let guard = 0; guard < w + h && path.at(-1) !== target; guard++) {
          const at = path.at(-1)
          const [dx, dy] = [x - (at % w), y - Math.floor(at / w)]
          const next = [Math.abs(dx) >= Math.abs(dy) ? at + Math.sign(dx) : at + w * Math.sign(dy), dx && dy ? (Math.abs(dx) >= Math.abs(dy) ? at + w * Math.sign(dy) : at + Math.sign(dx)) : at].find((j) => links[at].includes(j))
          if (next === undefined) break
          if (path.at(-2) === next) path.pop()
          else path.push(next)
        }
        draw()
        if (path.at(-1) === end) {
          api.correct(visual.querySelector('.maze-goal'))
        }
      }
      let down = false
      box.addEventListener('pointerdown', (e) => {
        e.preventDefault()
        box.setPointerCapture?.(e.pointerId)
        down = true
        go(e)
      })
      box.addEventListener('pointermove', (e) => down && go(e))
      for (const type of ['pointerup', 'pointercancel']) box.addEventListener(type, () => (down = false))
    },
  }
}
export default game('kumon', 'labyrinthes', 'Les labyrinthes', '🌀', 'mint', 'Tenir un tracé et anticiper un chemin, dans des labyrinthes de plus en plus grands.',
  SIZES.map(([w, h], i) => `${w * h} cases${i === 0 ? ', pour commencer' : ''}`), labyrinth)
