import decouvertes from './gs/decouvertes.js'
import monde from './gs/monde.js'
import mandarin from './gs/mandarin.js'
import maths from './gs/maths.js'
import phrases from './gs/phrases.js'
import robot from './gs/robot.js'
import logique from './gs/logique.js'
import cahier from './gs/cahier.js'
import langage from './gs/langage.js'
import mots from './gs/mots.js'
import explorer from './gs/explorer.js'
import decouvrir from './gs/decouvrir.js'
import ecoute from './gs/ecoute.js'
import observer from './gs/observer.js'
// Registre des jeux. Pour ajouter un jeu : créer un fichier qui exporte
// { id, world, title, icon, tile, levels, levelInfo, skill, intro, makeQuestion(level, ctx) }
// puis l'ajouter à la liste ci-dessous. world : une clé de WORLDS ; levelInfo : une ligne par niveau.
// Chaque question a une « key » (sinon, sa réponse sert de clé). ctx.recent garde les 4 dernières :
// un jeu qui veut varier ses tirages doit y chercher des valeurs du même format que key.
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
import solides from './nombres/solides.js'
import suites from './nombres/suites.js'
import cadreDix from './singapour/cadre-dix.js'
import liensNombres from './singapour/liens-nombres.js'
import barres from './singapour/barres.js'
import boulier from './singapour/boulier.js'
import nuances from './montessori/nuances.js'
import labyrinthe from './kumon/labyrinthe.js'
import fois from './cuisenaire/fois.js'
import pairs from './numicon/pairs.js'
import laboratoire from './freinet/laboratoire.js'
import mystere from './mhm/mystere.js'
import lettresRugueuses from './montessori/lettres-rugueuses.js'
import barresNumeriques from './montessori/barres-numeriques.js'
import perles from './montessori/perles.js'
import { plus as kumonPlus, moins as kumonMoins } from './kumon/echelle.js'
import tableauNombres from './kumon/tableau.js'
import reglettes from './cuisenaire/reglettes.js'
import trainsReglettes from './cuisenaire/trains.js'
import escalier from './cuisenaire/escalier.js'
import plaques from './numicon/plaques.js'
import plaquesEnsemble from './numicon/ensemble.js'
import sacAToucher from './numicon/sac.js'
import imprimerie from './freinet/imprimerie.js'
import balance from './freinet/balance.js'
import histoire from './freinet/histoire.js'
import nombreDuJour from './mhm/nombre-du-jour.js'
import doigts from './mhm/doigts.js'
import piste from './mhm/piste.js'
import anglais from './anglais.js'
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
  studio('atelier', {
    id: 'rosace',
    title: 'La rosace magique',
    icon: '❄️',
    tile: 'tile-violet',
    skill: 'Dessiner en symétrie : chaque trait se répète tout autour du centre.',
  }),
  studio('atelier', {
    id: 'decor',
    title: 'Mon décor',
    icon: '🏞️',
    tile: 'tile-mint',
    skill: 'Composer une scène en plaçant des personnages et des objets, puis la raconter.',
  }),
  studio('atelier', {
    id: 'piano',
    title: 'Mon piano',
    icon: '🎹',
    tile: 'tile-sky',
    skill: 'Inventer une musique, ou suivre les couleurs pour jouer un air connu.',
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
  studio('lettres', {id:'ecriture', title:'Mon écriture',icon:'✍️',tile:'tile-violet',skill:'Suivre le sens du tracé des lettres et des chiffres.'}),
  ...decouvertes,
  ...monde,
  ...explorer,
  ...decouvrir,
  ...mandarin,
  ...maths,
  ...phrases,
  ...robot,
  ...logique,
  ...cahier,
  ...langage,
  ...mots,
  ...ecoute,
  ...observer,
  trouveLettre, jumelles, premierSon, lettreCachee, syllabes, abecedaire,
  compter, panier, comparer, train, additions, soustractions, paquets, partage, problemes, formes, solides, suites, fileNombres,
  cadreDix, liensNombres, barres, boulier,
  lettresRugueuses, barresNumeriques, perles, nuances,
  kumonPlus, kumonMoins, tableauNombres, labyrinthe,
  reglettes, trainsReglettes, escalier, fois,
  plaques, plaquesEnsemble, sacAToucher, pairs,
  imprimerie, balance, histoire, laboratoire,
  nombreDuJour, doigts, piste, mystere,
  ...ATELIER,
  ...CHINOIS,
  ...anglais,
]

export const GAMES_BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g]))

// Les petites images des réglettes et des plaques (cartes et pastilles).
const RODS = '<span class="mini-rods" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'
const PLATE = '<span class="mini-plate" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>'

export const WORLDS = {
  monde: { id:'monde', title:'Le monde', subtitle:'nature et quotidien', big:'🌍', cubes:['🌱', '🌍', '🐞'], css:'world-life', speech:'Le monde ! Choisis un jeu.' },
  logique: { id:'logique', title:'La logique', subtitle:'et la mémoire', big:'🧠', cubes:['🤖', '🧠', '🧩'], css:'world-logic', speech:'La logique ! Choisis un jeu.' },
  lettres: {
    id: 'lettres',
    title: 'Les lettres',
    subtitle: 'et les sons',
    big: 'ABC',
    cubes: ['A', 'B', 'C'],
    css: 'world-letters',
    speech: 'Le monde des lettres ! Choisis un jeu.',
  },
  nombres: {
    id: 'nombres',
    title: 'Les nombres',
    subtitle: 'et les formes',
    big: '123',
    cubes: ['1', '2', '3'],
    css: 'world-numbers',
    speech: 'Le monde des nombres ! Choisis un jeu.',
  },
  singapour: {
    id: 'singapour',
    method: true,
    title: 'Singapour',
    subtitle: 'voir, puis calculer',
    big: '🧮',
    cubes: ['🧮', '🔴'],
    css: 'world-singapore',
    speech: 'La méthode de Singapour ! On regarde, on touche, puis on calcule. Choisis un jeu.',
  },
  montessori: {
    id: 'montessori',
    method: true,
    title: 'Montessori',
    subtitle: 'toucher pour apprendre',
    big: '✋',
    cubes: ['✋', '📿'],
    css: 'world-montessori',
    speech: 'Le coin Montessori ! On apprend avec ses mains. Choisis une activité.',
  },
  kumon: {
    id: 'kumon',
    method: true,
    title: 'Kumon',
    subtitle: 'un petit pas à la fois',
    big: '📝',
    cubes: ['📝', '✏️'],
    css: 'world-kumon',
    speech: 'La méthode Kumon ! Un tout petit pas après l’autre, et un peu chaque jour. Choisis ta fiche.',
  },
  cuisenaire: {
    id: 'cuisenaire',
    method: true,
    title: 'Cuisenaire',
    subtitle: 'les réglettes de couleur',
    big: RODS,
    cubes: [RODS, '🚃'],
    css: 'world-cuisenaire',
    speech: 'Les réglettes Cuisenaire ! Chaque couleur a sa longueur. Choisis un jeu.',
  },
  numicon: {
    id: 'numicon',
    method: true,
    title: 'Numicon',
    subtitle: 'les plaques à trous',
    big: PLATE,
    cubes: [PLATE, '👝‍🎁'],
    css: 'world-numicon',
    speech: 'Les plaques à trous, comme avec Numicon ! Chaque nombre a sa forme. Choisis un jeu.',
  },
  freinet: {
    id: 'freinet',
    method: true,
    title: 'Freinet',
    subtitle: 'chercher, essayer, créer',
    big: '📰',
    cubes: ['📰', '✉️'],
    css: 'world-freinet',
    speech: 'La classe Freinet ! Ici, on cherche, on essaie, et on fabrique ses propres textes. Choisis un atelier.',
  },
  mhm: {
    id: 'mhm',
    method: true,
    title: 'MHM',
    subtitle: 'manipuler, dire, calculer',
    big: '💡',
    cubes: ['💡', '🎲'],
    css: 'world-mhm',
    speech: 'La méthode heuristique ! On manipule, on le dit avec des mots, puis on calcule dans sa tête. Choisis un jeu.',
  },
  atelier: {
    id: 'atelier',
    title: "L'atelier",
    subtitle: 'coloriage, puzzle…',
    big: '🎨',
    cubes: ['🖍️', '🎨', '🧩'],
    css: 'world-atelier',
    speech: "Bienvenue à l'atelier ! On colorie, on fait des puzzles… Choisis une activité !",
  },
  anglais: {
    id: 'anglais',
    title: 'L’anglais',
    subtitle: 'mes premiers mots',
    big: '💂',
    cubes: ['🐶', '💂', '🍎'],
    css: 'world-english',
    speech: 'Bienvenue dans le monde de l’anglais ! Choisis un jeu pour écouter et répéter les mots.',
  },
  chinois: {
    id: 'chinois',
    title: 'Le chinois',
    subtitle: 'mots et couleurs',
    big: '你好',
    cubes: ['你', '好'],
    css: 'world-chinese',
    speech: 'Le monde du chinois ! En chinois, bonjour se dit :',
    speechZh: ZH_HELLO,
  },
}

export const gamesOf = (world) => GAMES.filter((g) => g.world === world)

/** Les méthodes : l'espace parents les nomme, l'enfant retrouve leurs jeux dans THEMES. */
export const METHODS = Object.values(WORLDS).filter((w) => w.method)

/**
 * Les jeux des méthodes, rangés par ce qu'on y fait : « Kumon » ou « Numicon » ne disent rien à un enfant.
 * Chaque jeu d'une méthode est dans un thème et un seul (tests/methodes.test.js).
 */
export const THEMES = {
  'je-compte': {
    title: 'Je compte',
    subtitle: 'et je montre les nombres',
    big: '🧮',
    cubes: ['🧮', '✋'],
    css: 'world-numicon',
    games: ['cadre-dix', 'boulier', 'plaques', 'doigts', 'perles', 'barres-numeriques', 'nombre-du-jour', 'tableau-nombres'],
  },
  'je-calcule': {
    title: 'Je calcule',
    subtitle: 'j’ajoute et j’enlève',
    big: '➕',
    cubes: ['➕', '➖'],
    css: 'world-mhm',
    games: ['liens-nombres', 'barres', 'plaques-ensemble', 'piste', 'kumon-plus', 'kumon-moins', 'trains-reglettes', 'nombre-mystere'],
  },
  'je-compare': {
    title: 'Je compare',
    subtitle: 'plus long, plus lourd…',
    big: '📏',
    cubes: [RODS, '👝‍🎁'],
    css: 'world-cuisenaire',
    games: ['reglettes', 'escalier', 'balance', 'nuances', 'sac-a-toucher', 'pair-impair', 'combien-de-fois'],
  },
  'je-cherche': {
    title: 'J’écris et je cherche',
    subtitle: 'lettres, histoires, essais',
    big: '✏️',
    cubes: ['✏️', '📰'],
    css: 'world-freinet',
    games: ['lettres-rugueuses', 'imprimerie', 'histoire', 'labyrinthes', 'laboratoire'],
  },
}
for (const [id, theme] of Object.entries(THEMES)) Object.assign(theme, { id, theme: true, speech: 'Choisis un jeu.' })

const themeOf = Object.fromEntries(Object.values(THEMES).flatMap((t) => t.games.map((id) => [id, t.id])))

/** Le menu où l'enfant trouve ce jeu : un thème pour les jeux des méthodes, sinon son monde. */
export const menuOf = (game) => themeOf[game.id] ?? game.world

/** Les jeux d'un menu, dans l'ordre où on les montre. */
export const menuGames = (id) => THEMES[id]?.games.map((g) => GAMES_BY_ID[g]) ?? gamesOf(id)
