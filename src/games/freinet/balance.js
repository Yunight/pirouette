import { capitalize, pick, sample, shuffle } from '../../lib/utils.js'
import { mountSequence, slots } from '../sequence.js'

// La balance : le tâtonnement expérimental de Freinet. Des boules de la même taille n'ont pas
// le même poids : on les pose sur la balance pour savoir laquelle est la plus lourde.
// Puis on range, on raisonne sur deux pesées (si la rouge est plus lourde que la bleue, et la bleue
// plus lourde que la verte…), et on se méfie des apparences (le ballon est gros, mais léger).

export const BALLS = [
  { id: 'rouge', n: 'la boule rouge' },
  { id: 'bleu', n: 'la boule bleue' },
  { id: 'vert', n: 'la boule verte' },
  { id: 'jaune', n: 'la boule jaune' },
  { id: 'violet', n: 'la boule violette' },
]
// Le piège des apparences : un gros objet léger, un petit objet lourd.
const LIGHT_BIG = [
  { id: 'ballon', e: '🎈', n: 'le ballon' },
  { id: 'plume', e: '🪶', n: 'la plume', f: true },
  { id: 'nounours', e: '🧸', n: 'le nounours' },
  { id: 'feuille', e: '🍃', n: 'la feuille', f: true },
]
const HEAVY_SMALL = [
  { id: 'caillou', e: '🪨', n: 'le caillou' },
  { id: 'cle', e: '🔑', n: 'la clé', f: true },
  { id: 'boulon', e: '🔩', n: 'le boulon' },
  { id: 'aimant', e: '🧲', n: "l'aimant" },
]

const look = (o, cls = '') => (o.e ? `<span class="bal-thing ${o.big ? 'is-big' : ''} ${cls}" aria-hidden="true">${o.e}</span>` : `<span class="ball ball-${o.id} ${cls}" aria-hidden="true"></span>`)

/** Une balance : left, right (les objets posés ou null), tilt : -1 (penche à gauche), 0, 1. */
export function balance(left, right, { mini = false, tilt = 0 } = {}) {
  return `<div class="bal ${mini ? 'bal-mini' : ''}" data-bal style="--tilt:${tilt}">
    <div class="bal-beam"></div>
    <div class="bal-pan bal-left" data-pan="0">${left ? look(left) : ''}</div>
    <div class="bal-pan bal-right" data-pan="1">${right ? look(right) : ''}</div>
    <div class="bal-post"></div>
  </div>`
}

/** Le côté qui penche : -1 si la gauche est plus lourde, 1 si c'est la droite, 0 si c'est pareil. */
export const tiltOf = (left, right) => Math.sign((right?.w ?? 0) - (left?.w ?? 0))

/** Des objets avec des poids tous différents (w), dans le désordre. */
function weighed(count) {
  const ws = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, count)
  return sample(BALLS, count).map((b, i) => ({ ...b, w: ws[i] }))
}

/** Une pesée déjà faite, la plus lourde à gauche ou à droite. */
function weighing(heavy, light) {
  const [l, r] = Math.random() < 0.5 ? [heavy, light] : [light, heavy]
  return balance(l, r, { mini: true, tilt: tiltOf(l, r) })
}

const answerButtons = (objs) =>
  objs.map((o, i) => `<button type="button" class="choice kind-ball pal-${i}" data-o="${o.id}" aria-label="${o.n}">${look(o)}</button>`).join('')

/** On pèse soi-même : on touche une boule pour la poser sur la balance (ou la reprendre). */
function workbench(zones, api, objs, { onAnswer, ask = true, askHeavy }) {
  const pans = [null, null]
  zones.visual.innerHTML = `<div class="bal-zone">
    ${balance(null, null)}
    <div class="bal-tray">${objs.map((o) => `<button type="button" class="bal-item" data-tray="${o.id}" aria-label="Poser ${o.n} sur la balance">${look(o)}</button>`).join('')}</div>
  </div>`
  const bal = zones.visual.querySelector('[data-bal]')
  const render = () => {
    bal.querySelectorAll('[data-pan]').forEach((p, i) => (p.innerHTML = pans[i] ? look(pans[i]) : ''))
    bal.style.setProperty('--tilt', String(tiltOf(pans[0], pans[1])))
    zones.visual.querySelectorAll('[data-tray]').forEach((b) => b.classList.toggle('is-on', pans.some((p) => p?.id === b.dataset.tray)))
  }
  let older = 0
  zones.visual.querySelector('.bal-tray').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tray]')
    if (!b || api.locked()) return
    const o = objs.find((x) => x.id === b.dataset.tray)
    const at = pans.findIndex((p) => p?.id === o.id)
    if (at >= 0) pans[at] = null
    else {
      // La première place libre ; sinon, on remplace la boule posée depuis le plus longtemps.
      const free = pans.indexOf(null)
      const i = free >= 0 ? free : older
      pans[i] = o
      older = 1 - i
    }
    api.sfx.pop()
    render()
    if (ask && pans.every(Boolean)) {
      const instruction = askHeavy
        ? 'Touche la réponse pour l’objet le plus lourd.'
        : 'Touche la réponse pour l’objet le plus léger.'
      api.instruction(instruction)
      api.say(instruction)
    }
  })
  bal.addEventListener('click', (e) => {
    const p = e.target.closest('[data-pan]')
    if (!p || api.locked() || !pans[p.dataset.pan]) return
    pans[p.dataset.pan] = null
    api.sfx.unpop()
    render()
  })
  if (ask) {
    zones.choices.innerHTML = `<div class="choices choices-${objs.length}">${answerButtons(objs)}</div>`
    zones.choices.querySelector('.choices').addEventListener('click', (e) => {
      const b = e.target.closest('[data-o]')
      if (!b || api.locked() || b.disabled) return
      onAnswer(b.dataset.o, b)
    })
  }
}

export default {
  id: 'balance',
  world: 'freinet',
  title: 'La balance',
  icon: '⚖️',
  tile: 'tile-teal',
  levels: 10,
  skill: 'Comparer des masses avec une balance : le plus lourd, le plus léger, autant ; ranger trois objets ; raisonner sur deux pesées ; se méfier de la taille.',
  levelInfo: [
    'Le plus lourd : la balance penche',
    'Le plus léger',
    'Plus lourd, plus léger, ou pareil ?',
    'À toi de peser : deux boules',
    'Trois boules : trouve la plus lourde',
    'Trois boules : trouve la plus légère',
    'Deux pesées déjà faites : qui est le plus lourd, ou le plus léger ?',
    'Attention : le plus gros n’est pas toujours le plus lourd !',
    'Range trois boules, de la plus légère à la plus lourde',
    'Range quatre boules',
  ],
  intro: 'Voici la balance : elle penche du côté le plus lourd.',

  makeQuestion(level, ctx) {
    // Niveaux 1 à 3 : la pesée est déjà faite, on lit la balance.
    if (level <= 3) {
      const [a, b] = weighed(2)
      const same = level === 3 && Math.random() < 0.34
      if (same) b.w = a.w
      const heavy = a.w > b.w ? a : b
      const light = a.w > b.w ? b : a
      if (level === 3) {
        return {
          key: `${a.id}${b.id}${same}`,
          kind: 'ball',
          prompt: 'Quelle boule est <b>la plus lourde</b> ? Ou pèsent-elles <b>pareil</b> ?',
          speech: "Regarde bien la balance. | Quelle boule est la plus lourde ? | Ou bien, est-ce qu'elles pèsent pareil ?",
          again: 'Regarde comment penche la balance.',
          visual: `<div class="bal-zone">${balance(a, b, { tilt: tiltOf(a, b) })}</div>`,
          choices: [
            { value: a.id, label: look(a), aria: a.n },
            { value: b.id, label: look(b), aria: b.n },
            { value: 'pareil', label: '<span class="bal-same">=</span>', aria: 'Elles pèsent pareil' },
          ],
          answer: same ? 'pareil' : heavy.id,
          success: same ? 'La balance ne penche pas : elles pèsent pareil !' : `${capitalize(heavy.n)} est plus lourde : la balance penche de son côté !`,
        }
      }
      const askHeavy = level === 1
      const target = askHeavy ? heavy : light
      return {
        key: `${a.id}${b.id}`,
        kind: 'ball',
        prompt: askHeavy ? 'Touche la boule <b>la plus lourde</b>' : 'Touche la boule <b>la plus légère</b>',
        speech: askHeavy ? 'La balance penche du côté le plus lourd. | Touche la boule la plus lourde.' : 'Touche la boule | la plus légère.',
        again: 'Regarde comment penche la balance.',
        visual: `<div class="bal-zone">${balance(a, b, { tilt: tiltOf(a, b) })}</div>`,
        choices: shuffle([a, b]).map((o) => ({ value: o.id, label: look(o), aria: o.n })),
        answer: target.id,
        success: askHeavy
          ? `${capitalize(heavy.n)} est la plus lourde : la balance descend de son côté !`
          : `${capitalize(light.n)} est la plus légère : son côté monte !`,
      }
    }

    // Niveau 7 : deux pesées déjà faites ; on raisonne (si A > B et B > C, alors A est le plus lourd).
    if (level === 7) {
      const objs = weighed(3).sort((x, y) => y.w - x.w)
      const [h, m, l] = objs
      const askHeavy = Math.random() < 0.5
      const target = askHeavy ? h : l
      return {
        key: objs.map((o) => o.id).join('') + askHeavy,
        kind: 'ball',
        prompt: askHeavy ? 'Quelle boule est <b>la plus lourde</b> des trois ?' : 'Quelle boule est <b>la plus légère</b> des trois ?',
        speech: `Regarde les deux pesées. | Quelle boule est | ${askHeavy ? 'la plus lourde' : 'la plus légère'} | des trois ?`,
        again: 'Regarde bien les deux balances.',
        visual: `<div class="bal-zone bal-two">${weighing(h, m)}${weighing(m, l)}</div>`,
        choices: shuffle(objs).map((o) => ({ value: o.id, label: look(o), aria: o.n })),
        answer: target.id,
        success: askHeavy
          ? `${capitalize(h.n)} est plus lourde que ${m.n}, qui est plus lourde que ${l.n} : c'est ${h.n} la plus lourde !`
          : `${capitalize(l.n)} est plus légère que ${m.n}, qui est plus légère que ${h.n} : c'est ${l.n} la plus légère !`,
      }
    }

    // Niveau 8 : un gros objet léger contre un petit objet lourd.
    if (level === 8) {
      const big = { ...pick(LIGHT_BIG), w: 1, big: true }
      const small = { ...pick(HEAVY_SMALL), w: 6 }
      const objs = shuffle([big, small])
      const askHeavy = Math.random() < 0.6
      const target = askHeavy ? small : big
      return {
        type: 'custom',
        key: big.id + small.id,
        answer: target.id,
        prompt: `Touche les deux objets pour les peser. Cherche ${askHeavy ? 'le plus lourd' : 'le plus léger'}.`,
        speech: `Touche les deux objets près de la balance pour les peser. | Puis choisis ${askHeavy ? 'le plus lourd' : 'le plus léger'} parmi les réponses.`,
        success: askHeavy
          ? `${capitalize(small.n)} est ${small.f ? 'petite, mais elle est plus lourde' : 'petit, mais il est plus lourd'} que ${big.n} !`
          : `${capitalize(big.n)} est ${big.f ? 'grosse, mais elle est plus légère' : 'gros, mais il est plus léger'} que ${small.n} !`,
        mount(zones, api) {
          workbench(zones, api, objs, {
            askHeavy,
            onAnswer: (id, btn) =>
              id === target.id ? api.correct(btn) : api.wrong(btn, 'Attention, la taille peut tromper ! Pose-les sur la balance.'),
          })
        },
      }
    }

    // Niveaux 9 et 10 : peser, puis ranger du plus léger au plus lourd.
    if (level >= 9) {
      const objs = weighed(level === 9 ? 3 : 4)
      const order = [...objs].sort((x, y) => x.w - y.w)
      return {
        type: 'custom',
        key: order.map((o) => o.id).join('-'),
        answer: order.map((o) => o.id).join('-'),
        prompt: 'Pèse les boules, puis range-les : <b>de la plus légère à la plus lourde</b>',
        speech: 'Pèse les boules sur la balance. | Puis range-les, de la plus légère à la plus lourde.',
        success: `Bravo ! De la plus légère à la plus lourde : ${order.map((o) => o.n.replace('la boule ', '')).join(', ')} !`,
        mount(zones, api) {
          workbench(zones, api, objs, { ask: false })
          zones.visual.querySelector('.bal-zone').insertAdjacentHTML('beforeend', `<div class="bal-order">${slots(objs.length, { cls: 'bal-slot', label: (i) => (i === 0 ? '🪶' : i === objs.length - 1 ? '🏋️' : '') })}</div>`)
          mountSequence({
            zones,
            api,
            cls: 'seq-balls',
            cards: shuffle(objs).map((o) => ({ id: o.id, html: look(o), aria: o.n })),
            order: order.map((o) => o.id),
            placed: (c) => look(objs.find((o) => o.id === c.id)),
            wrong: (c, i) => (i === 0 ? 'Ce n’est pas la plus légère. Pèse-les pour voir !' : 'Pas encore celle-là ! Pèse-la avec les autres.'),
          })
        },
      }
    }

    // Niveaux 4 à 6 : on pèse soi-même pour trouver la plus lourde (ou la plus légère).
    const objs = weighed(level === 4 ? 2 : 3)
    const askHeavy = level !== 6
    const target = [...objs].sort((x, y) => (askHeavy ? y.w - x.w : x.w - y.w))[0]
    return {
      type: 'custom',
      key: objs.map((o) => o.id).join(''),
      answer: target.id,
      prompt: `Touche deux boules pour les peser. Cherche ${askHeavy ? 'la plus lourde' : 'la plus légère'}.`,
      speech: `Touche deux boules près de la balance pour les peser. | Puis cherche ${askHeavy ? 'la plus lourde' : 'la plus légère'}.`,
      success: `C'est ${target.n} : ${askHeavy ? 'la plus lourde' : 'la plus légère'} !`,
      mount(zones, api) {
        workbench(zones, api, objs, {
          askHeavy,
          onAnswer: (id, btn) => (id === target.id ? api.correct(btn) : api.wrong(btn, 'Ce n’est pas celle-là. Pèse-les sur la balance pour voir !')),
        })
      },
    }
  },
}
