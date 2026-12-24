// Agrandir le matériel d'un jeu pour qu'il remplisse la scène, sur un téléphone comme sur une tablette.
// Les jeux dessinent leurs objets à une taille fixe ; ici on choisit le plus grand zoom qui tient.
// Une seule mesure par dessin, aucune animation : rien ne se recalcule pendant que l'enfant joue.
const STEPS = [0.6, 0.75, 0.85, 1, 1.15, 1.3, 1.45, 1.6, 1.8, 2, 2.3]

// Ce qui déborde de sa boîte en largeur (une pastille posée sur un coin déborde toujours, exprès).
const spilling = (el) => [el, ...el.querySelectorAll('*')].filter((x) => x.clientWidth > 0 && x.scrollWidth > x.clientWidth + 2)

/**
 * Le plus grand zoom de `el` qui tient dans `room` (largeur, hauteur, en pixels).
 * `min` : ne jamais descendre plus bas (1 pour ce qui se touche du doigt).
 */
function enlarge(el, room, min) {
  // Sans cela, une transition (même très courte) retarde la taille d'une image, et la mesure est fausse.
  el.classList.add('is-fitting')
  // La scène arrive en grandissant : on ramène la mesure à sa taille finale.
  const parent = el.parentElement
  const pop = parent.getBoundingClientRect().width / parent.offsetWidth || 1
  const usual = new Set(spilling(el))
  const fits = (z) => {
    el.style.zoom = z
    const r = el.getBoundingClientRect()
    return r.width / pop <= room.width + 1 && r.height / pop <= room.height + 1 && spilling(el).every((x) => usual.has(x))
  }
  const steps = STEPS.filter((z) => z >= min)
  let low = 0
  let high = steps.length - 1
  while (low < high) {
    const mid = Math.ceil((low + high) / 2)
    if (fits(steps[mid])) low = mid
    else high = mid - 1
  }
  fits(steps[low])
  el.classList.remove('is-fitting')
}

/**
 * Des réglettes à choisir pour un modèle : la même unité en haut et en bas, sinon on ne peut pas comparer
 * les longueurs. On prend la plus grande qui tient dans la scène, dans les cartes et dans l'écran.
 */
function matchRods(el, choices, roomOf) {
  const cards = choices.querySelector('.choices')
  el.style.zoom = 1
  el.classList.add('is-fitting')
  cards.classList.add('is-fitting')
  const pop = el.parentElement.getBoundingClientRect().width / el.parentElement.offsetWidth || 1
  const fits = () => {
    const r = el.getBoundingClientRect()
    const room = roomOf()
    if (r.width / pop > room.width + 1 || r.height / pop > room.height + 1 || overflow() >= 4) return false
    return [...cards.children].every((b) => {
      const s = getComputedStyle(b)
      return b.firstElementChild.offsetWidth <= b.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) + 1
    })
  }
  for (let u = 64; u >= 10; u -= u > 30 ? 3 : 1.5) {
    for (const x of [el, cards]) x.style.setProperty('--cz-u', `${u}px`)
    if (fits()) break
  }
  el.classList.remove('is-fitting')
  cards.classList.remove('is-fitting')
}

const overflow = () => document.documentElement.scrollHeight - innerHeight

/** Des réponses sous le bord de l'écran : on les resserre, sans passer sous 46 px. */
function squeeze(cards) {
  if (!cards || overflow() < 4) return
  cards.classList.add('is-fitting')
  const small = () => [...cards.children].some((b) => Math.min(b.offsetWidth, b.offsetHeight) * (cards.currentCSSZoom || 1) < 46)
  for (const z of [0.9, 0.8, 0.7, 0.6]) {
    const before = cards.style.zoom
    cards.style.zoom = z
    if (small()) {
      cards.style.zoom = before
      break
    }
    if (overflow() < 4) break
  }
  cards.classList.remove('is-fitting')
}

/** Suit la scène d'une partie : à chaque nouveau dessin, il prend toute la place. Renvoie de quoi arrêter. */
export function fitScene(visual, choices) {
  const arrange = () => {
    const el = visual.firstElementChild
    if (!el) {
      const cards = choices.querySelector('.choices')
      // Ces réponses-là se règlent toutes seules sur la hauteur de l'écran (scene.css).
      if (!cards || cards.querySelector('.kind-gs')) return
      cards.style.zoom = 1
      const box = getComputedStyle(choices)
      enlarge(cards, { width: choices.clientWidth, height: (choices.clientHeight - parseFloat(box.paddingBottom)) * 0.92 }, 1)
      return
    }
    // Un tracé au doigt garde son échelle ; les scènes « container-type: size » se règlent en CSS.
    if (visual.children.length > 1 || el.matches('.rough, :has(canvas, .trace-paper)')) return
    const box = getComputedStyle(visual)
    if (box.containerType === 'size') return
    const roomOf = () => ({
      width: visual.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight),
      height: visual.clientHeight - parseFloat(box.paddingTop) - parseFloat(box.paddingBottom) - Math.max(0, overflow()),
    })
    if (el.matches('.cz-zone') && choices.querySelector('.kind-cz .cz')) return matchRods(el, choices, roomOf)
    el.style.zoom = 1
    const room = roomOf()
    enlarge(el, room, el.querySelector('button') ? 1 : 0.6)
  }
  const refit = () => {
    arrange()
    squeeze(choices.querySelector('.choices'))
  }
  const watch = new MutationObserver(refit)
  watch.observe(visual, { childList: true })
  watch.observe(choices, { childList: true })
  addEventListener('resize', refit)
  return () => {
    watch.disconnect()
    removeEventListener('resize', refit)
  }
}
