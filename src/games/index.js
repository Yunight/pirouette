// Registre des jeux. Pour ajouter un jeu : créer un fichier qui exporte
// { id, world, title, icon, tile, levels, skill, intro, makeQuestion(level, ctx) }
// puis l'ajouter à la liste ci-dessous.
// Les activités « studio » (atelier, découverte du chinois) ont leur propre écran,
// sans série de questions : voir src/views/studio/.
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
import additions from './nombres/additions.js'
import soustractions from './nombres/soustractions.js'
import paquets from './nombres/paquets.js'
import partage from './nombres/partage.js'
import formes from './nombres/formes.js'
import suites from './nombres/suites.js'
import cadreDix from './singapour/cadre-dix.js'
import liensNombres from './singapour/liens-nombres.js'
import barres from './singapour/barres.js'
import lettresRugueuses from './montessori/lettres-rugueuses.js'
import barresNumeriques from './montessori/barres-numeriques.js'
import perles from './montessori/perles.js'
import ecouteNombre from './chinois/ecoute-nombre.js'
import ecouteCouleur from './chinois/ecoute-couleur.js'
import { ZH_HELLO } from '../data/chinese.js'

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

// L'atelier : des activités créatives, sans bonne ou mauvaise réponse à la chaîne.
const studio = (world, o) => ({ world, studio: true, ...o })

const ATELIER = [
  studio('atelier', {
    id: 'coloriage',
    title: 'Coloriage',
    icon: '🖍️',
    tile: 'tile-pink',
    skill: 'Choisir et nommer les couleurs, colorier une forme précise.',
  }),
  studio('atelier', {
    id: 'coloriage-magique',
    title: 'Coloriage magique',
    icon: '🪄',
    tile: 'tile-violet',
    levels: 10,
    levelInfo: [
      'Les nombres de 1 à 6',
      'Des petites additions (2+1…)',
      'Des soustractions (5−2…)',
      'Des additions jusqu’à 9',
      'Des soustractions un peu plus grandes',
      'Additions et soustractions mélangées',
      'Dix et encore : 10+3…',
      'Des soustractions jusqu’à 17',
      'Les doubles : 3+3, 3+4…',
      'Tout mélangé, jusqu’à 16',
    ],
    skill: 'Reconnaître les nombres, puis calculer des additions, des soustractions et des doubles pour trouver la couleur.',
  }),
  studio('atelier', {
    id: 'puzzle',
    title: 'Puzzle',
    icon: '🧩',
    tile: 'tile-sky',
    levels: 10,
    levelInfo: [
      '4 pièces',
      '6 pièces',
      '9 pièces',
      '12 pièces',
      '16 pièces',
      '20 pièces',
      '25 pièces',
      '20 pièces, le dessin très pâle',
      '25 pièces, le dessin très pâle',
      '25 pièces, sans le dessin (juste un petit modèle)',
    ],
    skill: 'Reconstituer une image : observer, se repérer dans l’espace.',
  }),
  studio('atelier', {
    id: 'memory',
    title: 'Mémory',
    icon: '🃏',
    tile: 'tile-sun',
    levels: 10,
    levelInfo: ['3 paires', '4 paires', '6 paires', '8 paires', '10 paires', '12 paires', '14 paires', '15 paires', '18 paires', '20 paires'],
    skill: 'Mémoriser des emplacements, nommer des animaux, des fruits, des véhicules…',
  }),
  studio('atelier', {
    id: 'relie-points',
    title: 'Relie les points',
    icon: '✏️',
    tile: 'tile-mint',
    levels: 10,
    levelInfo: [
      'jusqu’à 8',
      'jusqu’à 12',
      'jusqu’à 20',
      'de 2 en 2 (2, 4, 6…)',
      'l’alphabet (A, B, C…)',
      'de 5 en 5 (5, 10, 15…)',
      'de 10 en 10 (10, 20… 100)',
      'à rebours (20, 19, 18…)',
      'les petites lettres (a, b, c…)',
      'de 11 jusqu’à 30',
    ],
    skill: 'Dire la suite des nombres (et de l’alphabet), reconnaître leur écriture, tenir un tracé.',
  }),
  studio('atelier', {
    id: 'dessin',
    title: 'Dessin libre',
    icon: '🖌️',
    tile: 'tile-coral',
    skill: 'Dessiner librement avec le doigt, des couleurs et des tampons.',
  }),
]

const CHINOIS = [
  studio('chinois', {
    id: 'zh-nombres',
    title: 'Compter en chinois',
    icon: '一二三',
    iconIsText: true,
    tile: 'tile-coral',
    explore: true,
    skill: 'Découvrir les nombres de 1 à 20 en chinois (mandarin) : les écouter, les répéter.',
  }),
  studio('chinois', {
    id: 'zh-couleurs',
    title: 'Les couleurs en chinois',
    icon: '🌈',
    tile: 'tile-sun',
    explore: true,
    skill: 'Découvrir le nom de dix couleurs en chinois.',
  }),
  ecouteNombre,
  ecouteCouleur,
  studio('chinois', {
    id: 'zh-coloriage',
    title: 'Colorie en chinois',
    icon: '🖍️',
    tile: 'tile-pink',
    skill: 'Colorier en entendant le nom de chaque couleur en chinois.',
  }),
]

export const GAMES = [
  trouveLettre, jumelles, premierSon, lettreCachee, syllabes, abecedaire,
  compter, panier, comparer, train, additions, soustractions, paquets, partage, problemes, formes, suites, fileNombres,
  cadreDix, liensNombres, barres,
  lettresRugueuses, barresNumeriques, perles,
  ...ATELIER,
  ...CHINOIS,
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
  singapour: {
    id: 'singapour',
    title: 'Singapour',
    subtitle: 'voir, puis calculer',
    big: '🧮',
    css: 'world-singapore',
    speech: 'La méthode de Singapour ! On regarde, on touche, puis on calcule. Choisis un jeu.',
  },
  montessori: {
    id: 'montessori',
    title: 'Montessori',
    subtitle: 'toucher pour apprendre',
    big: '✋',
    css: 'world-montessori',
    speech: 'Le coin Montessori ! On apprend avec ses mains. Choisis une activité.',
  },
  atelier: {
    id: 'atelier',
    title: "L'atelier",
    subtitle: 'coloriage, puzzle…',
    big: '🎨',
    css: 'world-atelier',
    speech: "Bienvenue à l'atelier ! On colorie, on fait des puzzles… Choisis une activité !",
  },
  chinois: {
    id: 'chinois',
    title: 'Le chinois',
    subtitle: 'couleurs et nombres',
    big: '你好',
    css: 'world-chinese',
    speech: 'Le monde du chinois ! En chinois, bonjour se dit :',
    speechZh: ZH_HELLO,
  },
}

export const gamesOf = (world) => GAMES.filter((g) => g.world === world)
