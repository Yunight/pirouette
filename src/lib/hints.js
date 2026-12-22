const letters = {
  B: 'Une barre à gauche et deux ventres à droite.',
  D: 'Une barre à gauche et un seul grand ventre à droite.',
  P: 'Une barre à gauche et un ventre en haut.',
  A: 'Deux traits penchés reliés par une petite barre.',
  O: 'Cherche une lettre toute ronde.',
  T: 'Une barre couchée en haut et une barre debout au milieu.',
}
export function hint(id, q) {
  if (q.hint) return q.hint
  if (id === 'trouve-lettre' && Object.hasOwn(letters, q.answer)) return letters[q.answer]
  if (id === 'compter') return 'Touche chaque objet une fois. Le dernier nombre donne la quantité.'
  if (id === 'additions' && /^\d+\+\d+$/.test(q.key)) {
    const [a, b] = q.key.split('+').map(Number)
    if (a + b <= 10) return `Compte les deux groupes ensemble. ${'🔵'.repeat(a)} + ${'🟡'.repeat(b)}`
    return `Pars de ${a} et avance de ${b}.`
  }
  if (id === 'soustractions') return 'Pars du premier nombre. Recule du nombre indiqué après le signe moins.'
  if (id === 'syllabes') return 'Dis le mot lentement. Frappe une fois pour chaque morceau.'
  if (id === 'rimes') return q.again
  if (id === 'jumelles') return 'Regarde le modèle. Cherche la même lettre dans une autre écriture.'
  return null
}
