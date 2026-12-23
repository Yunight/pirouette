import { OBJECTS } from '../../data/objects.js'
import { de, nb, noun, numberChoices, pick, pickAvoiding, rand, range, sample, shuffle } from '../../lib/utils.js'

/** Objets alignés par rangées de 5 (comme une boîte de dix). */
export function rowsHtml(n, emoji) {
  const rows = []
  for (let i = 0; i < n; i += 5) {
    const count = Math.min(5, n - i)
    rows.push(`<div class="objs-row">${`<button type="button" class="obj"><span class="obj-e">${emoji}</span></button>`.repeat(count)}</div>`)
  }
  return `<div class="objs objs-rows">${rows.join('')}</div>`
}

/** Objets éparpillés au hasard (plus difficile à compter). */
export function scatterHtml(n, emoji) {
  // Au-delà de 12 objets, une grille plus grande (6 × 5) pour qu'ils restent éparpillés.
  const [cols, rows] = n > 12 ? [6, 5] : [5, 4]
  const cells = sample(range(0, cols * rows - 1), n)
  return `<div class="objs objs-scatter ${n > 12 ? 'objs-scatter-big' : ''}">${cells
    .map(
      (c) =>
        `<button type="button" class="obj" style="grid-column:${(c % cols) + 1};grid-row:${Math.floor(c / cols) + 1};--dx:${rand(-16, 16)}%;--dy:${rand(-16, 16)}%;--rot:${rand(-25, 25)}deg"><span class="obj-e">${emoji}</span></button>`,
    )
    .join('')}</div>`
}

/** Objets rangés par paquets de dix (deux rangées de 5), pour compter de 15 à 30. */
export function tensHtml(n, emoji) {
  const blocks = []
  for (let i = 0; i < n; i += 10) {
    const count = Math.min(10, n - i)
    blocks.push(`<div class="objs-ten">${`<button type="button" class="obj"><span class="obj-e">${emoji}</span></button>`.repeat(count)}</div>`)
  }
  return `<div class="objs objs-tens">${blocks.join('')}</div>`
}

/** Deux sortes d'objets mélangés : on ne compte que la première. */
export function mixedHtml(n, emoji, m, other) {
  const cells = sample(range(0, 29), n + m)
  const kinds = shuffle([...Array(n).fill(emoji), ...Array(m).fill(other)])
  return `<div class="objs objs-scatter objs-scatter-big">${cells
    .map(
      (c, i) =>
        `<button type="button" class="obj" style="grid-column:${(c % 6) + 1};grid-row:${Math.floor(c / 6) + 1};--dx:${rand(-16, 16)}%;--dy:${rand(-16, 16)}%;--rot:${rand(-25, 25)}deg"><span class="obj-e">${kinds[i]}</span></button>`,
    )
    .join('')}</div>`
}

/** Toucher les objets un par un pour compter à voix haute. */
export function tapToCount(zones, api) {
  let count = 0
  const recount = zones.visual.querySelector('[data-recount]')
  const items = [...zones.visual.querySelectorAll('.obj')]
  items.forEach((b) =>
    b.addEventListener('click', () => {
      if (b.classList.contains('counted')) return
      count++
      b.classList.add('counted')
      api.bounce?.(b.querySelector('.obj-e'))
      b.insertAdjacentHTML('beforeend', `<span class="obj-tag">${count}</span>`)
      recount?.classList.remove('invisible')
      api.sfx.pop()
      api.say(String(count), { rate: 1 })
    }),
  )
  recount?.addEventListener('click', () => {
    count = 0
    items.forEach((b) => {
      b.classList.remove('counted')
      b.querySelector('.obj-tag')?.remove()
    })
    recount.classList.add('invisible')
    api.sfx.unpop()
  })
}

export default {
  id: 'compter',
  world: 'nombres',
  title: 'Combien ?',
  icon: '🍎',
  tile: 'tile-coral',
  levels: 10,
  skill: 'Dénombrer une collection (en pointant chaque objet) et associer la quantité au chiffre.',
  levelInfo: [
    'De 1 à 5, bien rangés',
    'De 3 à 8, bien rangés',
    'De 5 à 10, éparpillés',
    'De 8 à 15, rangés par 5',
    'De 10 à 20, éparpillés',
    'De 15 à 25, rangés par 10',
    'De 20 à 30, rangés par 10',
    'Deux sortes d’objets : on n’en compte qu’une (jusqu’à 10)',
    'En un clin d’œil : les objets se cachent vite !',
    'Deux sortes mélangées, jusqu’à 15',
  ],
  intro: 'Compte bien ! Tu peux toucher chaque objet pour compter.',

  makeQuestion(level, ctx) {
    const [min, max] = [[1, 5], [3, 8], [5, 10], [8, 15], [10, 20], [15, 25], [20, 30], [4, 10], [3, 8], [8, 15]][level - 1]
    const n = pickAvoiding(range(min, max), ctx.recent)
    const obj = pick(OBJECTS)
    const mixed = level === 8 || level === 10
    const flash = level === 9
    const other = mixed ? pick(OBJECTS.filter((o) => o.e !== obj.e)) : null
    const items = mixed
      ? mixedHtml(n, obj.e, level === 8 ? rand(3, 6) : rand(5, 8), other.e)
      : level >= 6 && level <= 7
        ? tensHtml(n, obj.e)
        : level === 3 || level === 5
          ? scatterHtml(n, obj.e)
          : rowsHtml(n, obj.e)
    return {
      key: n,
      kind: 'number',
      prompt: mixed ? `Compte seulement les ${obj.p} ${obj.e}` : flash ? `Regarde vite : combien ${de(obj.p)} ?` : `Combien y a-t-il ${de(obj.p)} ?`,
      speech: mixed
        ? `Attention, il y a aussi des ${other.p} ! | Combien y a-t-il | ${de(obj.p)} ?`
        : flash
          ? `Regarde vite ! | Combien | ${de(obj.p)} ?`
          : `Combien y a-t-il | ${de(obj.p)} ?${level === 1 ? " Tu peux toucher les objets un par un pour compter." : ""}`,
      again: `Combien | ${de(obj.p)} ?`,
      visual: flash
        ? `<div class="count-zone frame-flash" data-flash>${rowsHtml(n, obj.e)}<p class="frame-again">👀 Touche pour revoir</p></div>`
        : `<div class="count-zone">${items}<button type="button" class="btn btn-ghost btn-lg rounded-full invisible" data-recount>↺ Recompter</button></div>`,
      afterHtml: flash ? `<div class="count-zone">${rowsHtml(n, obj.e)}</div>` : undefined,
      choices: numberChoices(n, level === 1 ? 3 : level >= 6 ? 5 : 4, 1, Math.max(10, max)).map((v) => ({ value: v, label: String(v) })),
      answer: n,
      success: `Il y a ${nb(n, obj.f)} ${noun(n, obj.s, obj.p)} !`,
      onMount(zones, api) {
        const zone = zones.visual.querySelector('[data-flash]')
        if (!zone) return tapToCount(zones, api)
        // En un clin d'œil : on peut revoir les objets un instant en touchant la zone.
        zone.addEventListener('click', () => {
          zone.classList.remove('frame-flash')
          void zone.offsetWidth
          zone.classList.add('frame-flash')
        })
      },
    }
  },
}
