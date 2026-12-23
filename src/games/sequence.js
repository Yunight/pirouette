// Toucher des cartes dans le bon ordre : les lettres d'un mot (l'imprimerie), les images
// d'une histoire, des réglettes ou des boules à ranger. Chaque bonne carte va dans la case
// suivante ; une carte touchée trop tôt n'est pas perdue : elle servira plus tard.

/**
 * zones, api : ceux du moteur de jeu (voir views/play.js).
 * cards : [{ id, html, aria }] ; order : la suite des id, une par case, y compris les cases déjà remplies (un id peut revenir : P, A, P, A).
 * given : le nombre de cases déjà remplies au départ (la première image d'une histoire).
 * Le visuel doit contenir les cases [data-slot="i"] (voir slots()).
 * placed(card, i) : ce qu'on pose dans la case i ; said(card, i) : ce que dit la voix (sauf à la fin).
 * wrong(card, i) : le message quand ce n'est pas la bonne carte.
 */
export function mountSequence({ zones, api, cards, order, given = 0, cls = '', placed, said, wrong }) {
  zones.choices.innerHTML = `<div class="seq-cards ${cls}">${cards
    .map(
      (c, i) =>
        `<button type="button" class="seq-card" data-c="${i}" style="--i:${i}" ${c.aria ? `aria-label="${c.aria}"` : ''}>${c.html}</button>`,
    )
    .join('')}</div>`
  let step = given
  let misses = 0
  const currentSlot = () => zones.visual.querySelector(`[data-slot="${step}"]`)
  currentSlot()?.classList.add('is-next')

  const hint = () => {
    const i = cards.findIndex((c, k) => c.id === order[step] && !used.has(k))
    zones.choices.querySelector(`[data-c="${i}"]`)?.classList.add('is-hint')
  }
  const used = new Set()

  zones.choices.querySelector('.seq-cards').addEventListener('click', (e) => {
    const btn = e.target.closest('.seq-card')
    if (!btn || api.locked() || btn.disabled) return
    const k = Number(btn.dataset.c)
    const card = cards[k]
    if (card.id !== order[step]) {
      misses++
      api.wrong(btn, wrong(card, step))
      if (misses >= 2) hint()
      return
    }
    used.add(k)
    btn.disabled = true
    btn.classList.add('is-used')
    zones.choices.querySelectorAll('.is-hint').forEach((b) => b.classList.remove('is-hint'))
    const slot = currentSlot()
    if (slot) {
      slot.innerHTML = placed(card, step)
      slot.classList.remove('is-next')
      slot.classList.add('is-filled')
      if (slot.classList.contains?.('gs-slot')) api.travel?.(btn, slot)
    }
    step++
    if (step >= order.length) return api.correct(btn)
    misses = 0
    currentSlot()?.classList.add('is-next')
    api.sfx.pop()
    const words = said?.(card, step - 1)
    if (words) api.say(words, { rate: 1 })
  })
}

/** Les cases à remplir, de 0 à n − 1 ; les premières (given) déjà remplies avec fill(i). */
export const slots = (n, { given = 0, fill = () => '', cls = '', label = () => '' } = {}) =>
  Array.from(
    { length: n },
    (_, i) =>
      `<span class="seq-slot ${cls} ${i < given ? 'is-filled' : ''}" data-slot="${i}">${i < given ? fill(i) : label(i)}</span>`,
  ).join('')
