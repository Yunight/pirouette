// Registre des jeux. Pour ajouter un jeu : créer un fichier qui exporte
// { id, world, title, icon, tile, levels, skill, intro, makeQuestion(level, ctx) }
// puis l'ajouter à la liste ci-dessous.
import trouveLettre from './lettres/trouve-lettre.js'
import jumelles from './lettres/jumelles.js'
import premierSon from './lettres/premier-son.js'
import lettreCachee from './lettres/lettre-cachee.js'
import syllabes from './lettres/syllabes.js'
import compter from './nombres/compter.js'
import panier from './nombres/panier.js'
import comparer from './nombres/comparer.js'
import train from './nombres/train.js'
import problemes from './nombres/problemes.js'
import formes from './nombres/formes.js'
import suites from './nombres/suites.js'

// Modes « découverte » : pas de score, on explore librement.
const abecedaire = {
  id: 'abecedaire',
  world: 'lettres',
  title: "L'abécédaire",
  icon: '📖',
  tile: 'tile-coral',
  explore: true,
  skill: "Découvrir le nom de chaque lettre, sa forme capitale et script, et un mot qui commence par elle.",
}

const fileNombres = {
  id: 'file-nombres',
  world: 'nombres',
  title: "Compter jusqu'à 30",
  icon: '🔢',
  tile: 'tile-mint',
  explore: true,
  skill: 'Dire la suite des nombres jusqu’à 30 et voir comment ils s’écrivent.',
}

export const GAMES = [
  trouveLettre, jumelles, premierSon, lettreCachee, syllabes, abecedaire,
  compter, panier, comparer, train, problemes, formes, suites, fileNombres,
]

export const GAMES_BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g]))

export const WORLDS = {
  lettres: {
    id: 'lettres',
    title: 'Les lettres',
    subtitle: 'et les sons',
    big: 'ABC',
    css: 'world-letters',
    speech: 'Le monde des lettres ! Choisis un jeu.',
  },
  nombres: {
    id: 'nombres',
    title: 'Les nombres',
    subtitle: 'et les formes',
    big: '123',
    css: 'world-numbers',
    speech: 'Le monde des nombres ! Choisis un jeu.',
  },
}

export const gamesOf = (world) => GAMES.filter((g) => g.world === world)
