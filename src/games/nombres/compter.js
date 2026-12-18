import { OBJECTS } from '../../data/objects.js'
import { nb, noun, numberChoices, pick, pickAvoiding, rand, range, sample } from '../../lib/utils.js'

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
  const cells = sample(range(0, 19), n)
  return `<div class="objs objs-scatter">${cells
    .map(
      (c) =>
        `<button type="button" class="obj" style="grid-column:${(c % 5) + 1};grid-row:${Math.floor(c / 5) + 1};--dx:${rand(-16, 16)}%;--dy:${rand(-16, 16)}%;--rot:${rand(-25, 25)}deg"><span class="obj-e">${emoji}</span></button>`,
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
  levels: 3,
  skill: 'Dénombrer une collection (en pointant chaque objet) et associer la quantité au chiffre.',
  levelInfo: ['De 1 à 5, bien rangés', 'De 3 à 8, bien rangés', 'De 5 à 10, éparpillés'],
  intro: 'Compte bien ! Tu peux toucher chaque objet pour compter.',

  makeQuestion(level, ctx) {
    const [min, max] = level === 1 ? [1, 5] : level === 2 ? [3, 8] : [5, 10]
    const n = pickAvoiding(range(min, max), ctx.recent)
    const obj = pick(OBJECTS)
    const items = level === 3 ? scatterHtml(n, obj.e) : rowsHtml(n, obj.e)
    return {
      key: n,
      kind: 'number',
      prompt: `Combien y a-t-il de ${obj.p} ?`,
      speech: `Combien y a-t-il de ${obj.p} ?`,
      again: `Combien de ${obj.p} ?`,
      visual: `<div class="count-zone">${items}<button type="button" class="btn btn-ghost btn-lg rounded-full invisible" data-recount>↺ Recompter</button></div>`,
      choices: numberChoices(n, level === 1 ? 3 : 4, 1, 10).map((v) => ({ value: v, label: String(v) })),
      answer: n,
      success: `Il y a ${nb(n, obj.f)} ${noun(n, obj.s, obj.p)} !`,
      onMount: tapToCount,
    }
  },
}
