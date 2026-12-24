// Petits morceaux d'interface réutilisés par plusieurs écrans.
import { icon } from './icon.js'

export function levelStars(level, max = 3) {
  const stars = Array.from(
    { length: max },
    (_, i) => `<span class="mask mask-star-2 lvl-star ${i < level ? 'bg-accent' : 'bg-base-300'}" aria-hidden="true"></span>`,
  ).join('')
  return `<span class="lvl-stars ${max > 5 ? 'lvl-stars-10' : ''}" role="img" aria-label="Niveau ${level} sur ${max}">${stars}</span>`
}

/** Le niveau d'un jeu sur sa carte : une barre qui avance vers l'étoile, lisible même sur une petite carte. */
export function levelBar(level, max) {
  return `<span class="tile-level" role="img" aria-label="Niveau ${level} sur ${max}"><span class="tile-level-bar" style="--p:${Math.round((level / max) * 100)}%"></span><span class="mask mask-star-2 bg-accent"></span></span>`
}

export function backButton(href, label = 'Retour') {
  return `<a href="${href}" class="btn btn-circle btn-lg bg-white border-0 shadow-pop text-2xl text-secondary" aria-label="${label}">${icon('back')}</a>`
}

export function starsBadge(stars) {
  return `<a href="#/album" class="stars-badge shadow-pop" aria-label="${stars} étoiles"><span class="mask mask-star-2 bg-accent w-7 h-7"></span><span>${stars}</span></a>`
}

/**
 * La carte d'un monde : des cubes à jouer (A B C, 1 2 3, des images) posés au-dessus de son nom.
 * Les cubes sont blancs : ce qu'ils portent se voit bien, quelle que soit la couleur de la carte.
 */
export function worldCard({ id, href = `#/monde/${id}`, css, cubes, title, subtitle }) {
  return `<a href="${href}" class="world-card ${css}" data-world="${id}">
    <span class="cubes" aria-hidden="true">${cubes.map((c) => `<span class="cube">${c}</span>`).join('')}</span>
    <span class="world-name">
      <span class="world-title">${title}</span>
      <span class="world-sub">${subtitle}</span>
    </span>
  </a>`
}

/** Relance une animation CSS sur un élément. */
export function restartAnim(el, cls) {
  if (el.classList.contains(cls)) {
    el.classList.remove(cls)
    // Relire le style suffit à relancer l'animation ; relire une taille referait toute la mise en page.
    void getComputedStyle(el).animationName
  }
  el.classList.add(cls)
}
