import { say } from '../lib/speech.js'
import { hint } from '../lib/hints.js'
import { calm, travel } from '../lib/animation.js'

const patterns = {
  robot: ['🤖', '➡️', '▶', '⭐', 'Choisis une flèche puis appuie sur le triangle pour avancer.'],
  panier: ['🍎', '🍎', '🧺', '✓', 'Touche les fruits demandés pour les déposer dans le panier, puis vérifie.'],
  restaurant: ['🍅', '🍄', '🍕', '✓', 'Touche les ingrédients de la recette, puis valide.'],
  marchande: ['1 €', '1 €', '👛', '✓', 'Choisis des pièces pour faire le prix demandé, puis valide.'],
  miroir: ['🟩', '⬜', '⬜', '🟩', 'Pars du milieu et recopie les couleurs de l’autre côté.'],
  musique: ['🔴', '🔵', '🔴', '🔵', 'Écoute, puis touche les mêmes couleurs dans le même ordre.'],
  disparu: ['🦊', '🐻', '🙈', '🐻', 'Regarde les objets, cache-les puis retrouve celui qui a disparu.'],
  cahier: ['🟢', '✍️', '→', '✓', 'Pars du point vert. Suis le modèle avec ton doigt.'],
}

/** Un jeu dont le geste a sa propre explication (robot, panier…). */
export const hasGestures = (game) => Object.hasOwn(patterns, game.id)

/** La main de Pirouette va toucher la carte `to` ; la promesse finit quand elle l'a touchée. */
export async function handTouches(root, to) {
  const hand = document.createElement('span')
  hand.className = 'demo-hand'
  hand.textContent = '☝️'
  hand.setAttribute('aria-hidden', 'true')
  root.append(hand)
  const card = to.getBoundingClientRect()
  const at = (x, y, scale = 1) => `translate(${x}px, ${y}px) scale(${scale})`
  const [x, y] = [card.left + card.width / 2 - hand.offsetWidth / 2, card.top + card.height * 0.55]
  hand.style.transform = at(x, y)
  if (calm()) await new Promise((r) => setTimeout(r, 900))
  else {
    const from = at(innerWidth / 2, innerHeight)
    await hand.animate({ transform: [from, at(x, y), at(x, y), at(x, y - 12, 0.86)], offset: [0, 0.65, 0.85, 1] }, { duration: 1500, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {})
  }
  return hand
}

export function demo(root, game, q) {
  const box = document.createElement('dialog')
  box.className = 'modal'
  const choice = q.choices?.find((c) => c.value === q.answer)
  const pattern = game.id === 'robot' && !root.querySelector('.robot-steps [data-go]')
    ? ['🤖', '➡️', '⭐', 'Touche une flèche pour faire un pas vers l’étoile.']
    : patterns[game.id]
  const order = q.order
  const explain =
    pattern?.at(-1) ??
    (order
      ? 'Touche les cartes dans l’ordre pour remplir les cases.'
      : (hint(game.id, q) ?? (choice ? 'Écoute la question, puis touche la bonne carte.' : game.intro)))
  box.innerHTML = `<form method="dialog" class="modal-box text-center">
    <h2 class="text-xl font-bold">${game.title}</h2><p class="my-4" data-explain></p>
    <div class="gs-row coach-cards"></div><div class="text-4xl my-4" data-hand>☝️</div>
    <button class="btn btn-lg rounded-full btn-primary">À moi !</button></form>`
  box.querySelector('[data-explain]').textContent = explain
  const area = box.querySelector('.coach-cards')
  const steps = pattern?.slice(0, -1) ?? order ?? (choice ? [choice.label] : [game.icon])
  for (const step of steps) {
    const card = document.createElement('span')
    card.className = 'gs-slot'
    card.innerHTML = step
    area.append(card)
  }
  root.append(box)
  box.showModal()
  say(explain + ' | ' + (q.speech ?? q.prompt))
  const hand = box.querySelector('[data-hand]')
  let i = 0
  function move() {
    if (!box.isConnected || !box.open || i >= steps.length) return
    const el = area.children[i++]
    el.style.background = '#ffe5ad'
    travel(hand, el, 0.4)
    if (i < steps.length) setTimeout(move, 700)
  }
  move()
  box.onclose = () => box.remove()
}
