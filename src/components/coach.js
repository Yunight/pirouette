import { say } from '../lib/speech.js'
import { hint } from '../lib/hints.js'
import { travel } from '../lib/animation.js'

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
    if (choice && !order && !pattern) card.innerHTML = step
    else card.textContent = step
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
