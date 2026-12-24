import { pick, shuffle, sample } from '../../lib/utils.js'
import { icon } from '../../components/icon.js'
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

/** Le bouton vert qui termine un exercice : le même dans tous les jeux. */
export const doneButton = (label) =>
  `<button type="button" class="btn btn-success btn-xl rounded-full shadow-pop text-white tool-done">${icon('check')} ${label}</button>`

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
    names: cards.map((c) => c.aria), // ce que la voix dit de chaque carte (voir scripts/voix/phrases.mjs)
    visual: `<div class="gs-board" style="--n:${order.length}">${model ? picture(model) : ''}<div class="gs-row gs-slots">${boxes}</div></div>`,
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

/** Une réponse illustrée : le dessin, et son nom en petit pour les parents (la voix le dit à l'enfant). */
export const captioned = (emoji, name) => `${emoji}<small>${name}</small>`

/**
 * La part d'une liste ouverte au niveau l : le vocabulaire s'élargit de niveau en niveau,
 * et la liste entière est disponible au niveau 8.
 */
export const opened = (items, l) => items.slice(0, Math.max(6, Math.ceil((items.length * (l + 2)) / 10)))

/**
 * Une question dont les réponses sont des dessins nommés [dessin, nom] : la voix lit la question puis les réponses.
 * spoken : ce qui est dit s'il faut en dire plus que ce qui est écrit ; reveal : ce qui est écrit quand la voix est
 * éteinte (l'histoire entière, par exemple) ; image vide : on écoute seulement.
 */
export function named({ key, prompt, spoken = prompt, reveal = spoken.replaceAll(' |', ''), image, good, bads, count, success, hint, again }) {
  const q = quiz(key, prompt, image ? `<div class="gs-picture gs-large">${image}</div>` : undefined, good, bads, count, (a) => captioned(...a))
  for (const c of q.choices) c.aria = c.value[1]
  q.speech = [spoken, ...q.choices.map((c) => c.value[1])].join(' | ')
  if (!image) q.listen = true
  q.reveal = reveal
  q.success = success ?? good[1] + '.'
  q.concept = key
  q.hint = hint
  q.again = again
  return q
}

/**
 * Un jeu de questions sur un thème. sets : { nom: { prompt, answers: [[dessin, nom]], items: [[dessin, phrase, n° de la réponse]] } }.
 * plan : pour chaque niveau, les thèmes ouverts et le nombre de réponses proposées.
 */
export const topic = (sets, plan) => (l) => {
  const [open, count] = plan[l - 1]
  const id = pick(open)
  const { prompt, answers, items } = sets[id]
  const [icon, text, n] = pick(open.length > 1 ? items : opened(items, l))
  const written = `${prompt} <b>${text[0].toUpperCase()}${text.slice(1)}</b>`
  return named({
    key: id + ' ' + text,
    prompt: written,
    reveal: written,
    spoken: `${prompt} | ${text}`,
    image: icon,
    good: answers[n],
    bads: answers,
    count: Math.min(count, answers.length),
  })
}
