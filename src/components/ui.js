// Petits morceaux d'interface réutilisés par plusieurs écrans.
import { icon } from './icon.js'
import { mascotSvg } from './mascot.js'

/** Les niveaux 1 à 5 suivent le programme de grande section ; de 6 à 10, c'est pour aller plus loin. */
export const isAdvanced = (level) => level > 5
/** « Niveau 3 sur 5 » ou « Niveau avancé 7 », pour les lecteurs d'écran et les récompenses. */
export const levelName = (level) => (isAdvanced(level) ? `Niveau avancé ${level}` : `Niveau ${level}`)

export function levelStars(level, max = 3) {
  const stars = Array.from(
    { length: max },
    (_, i) => `<span class="mask mask-star-2 lvl-star ${i >= level ? 'bg-base-300' : isAdvanced(i + 1) ? 'bg-advanced' : 'bg-accent'}" aria-hidden="true"></span>`,
  ).join('')
  return `<span class="lvl-stars ${max > 5 ? 'lvl-stars-10' : ''}" role="img" aria-label="${levelName(level)} sur ${max}">${stars}</span>`
}

/** Le niveau atteint, sur l'image d'un jeu. Rien au premier niveau : l'image reste seule. */
export function levelBadge(level, max) {
  return level > 1
    ? `<span class="tile-level ${isAdvanced(level) ? 'is-advanced' : ''}" role="img" aria-label="${levelName(level)} sur ${max}">${icon(isAdvanced(level) ? 'rocket' : 'steps')}${level}</span>`
    : ''
}

/** Pirouette, posée sur la carte d'un jeu qu'elle conseille. */
export const advisedMark = () => `<span class="tile-owl" role="img" aria-label="Conseillé par Pirouette">${mascotSvg()}</span>`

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
