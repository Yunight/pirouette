import { shuffle, sample } from '../../lib/utils.js'
import { slots, mountSequence } from '../sequence.js'

export function game(world, id, title, icon, tile, skill, levels, makeQuestion) {
  return {
    world,
    id,
    title,
    icon,
    tile: 'tile-' + tile,
    skill,
    levels: 10,
    levelInfo: levels.length === 5 ? levels.flatMap((x) => [x, x + ' · approfondissement']) : levels,
    intro: title + ' !',
    makeQuestion,
  }
}

export function quiz(key, prompt, visual, correct, others, count, label = (x) => x) {
  const values = shuffle([
    correct,
    ...sample(
      [...new Set(others)].filter((x) => x !== correct),
      count - 1,
    ),
  ])
  return {
    key,
    prompt,
    speech: prompt,
    visual,
    answer: correct,
    kind: 'gs',
    choices: values.map((value) => ({ value, label: label(value) })),
  }
}

export const picture = (html) => `<div class="gs-picture">${html}</div>`

export function sequence(key, prompt, model, order, extra = [], given = 0, speak = (x) => x) {
  const cards = shuffle([...order.slice(given), ...extra]).map((id) => ({ id, html: id, aria: speak(id) }))
  const boxes = slots(order.length, { given, fill: (i) => order[i], cls: 'gs-slot', label: () => '?' })
  return {
    key,
    type: 'custom',
    prompt,
    speech: prompt,
    order,
    visual: `<div>${picture(model)}<div class="gs-row">${boxes}</div></div>`,
    mount(zones, api) {
      mountSequence({
        zones,
        api,
        cards,
        order,
        given,
        cls: 'gs-cards',
        placed: (c) => c.id,
        said: (c) => speak(c.id),
        wrong: (c, i) => `Tu as choisi ${speak(c.id)}. Cherche ${speak(order[i])}.`,
      })
    },
  }
}
