// Découvrir le monde en grande section (programme de 2026) : les mois, l'eau et les matières,
// le corps des animaux, les lieux de la ville et la prudence.
import { game, named, opened, sequence } from './kit.js'
import { pick, rand, sample } from '../../lib/utils.js'

/**
 * Un jeu de questions sur un thème. sets : { nom: { prompt, answers: [[dessin, nom]], items: [[dessin, phrase, n° de la réponse]] } }.
 * plan : pour chaque niveau, les thèmes ouverts et le nombre de réponses proposées.
 */
const topic = (sets, plan) => (l) => {
  const [open, count] = plan[l - 1]
  const id = pick(open)
  const { prompt, answers, items } = sets[id]
  const [icon, text, n] = pick(open.length > 1 ? items : opened(items, l))
  const written = `${prompt} <b>${text[0].toUpperCase()}${text.slice(1)}</b>`
  return named({
    key: id + ' ' + text,
    prompt: written,
    reveal: written,
    spoken: `${prompt} | ${text}`,
    image: icon,
    good: answers[n],
    bads: answers,
    count: Math.min(count, answers.length),
  })
}

// ——— L'eau et les matières ———
const WATER = {
  // Des objets pleins, d'une seule matière : tous les objets en bois flottent, tous ceux en fer coulent.
  floats: {
    prompt: 'Dans l’eau, est-ce que ça flotte ou est-ce que ça coule ?',
    answers: [['🛟', 'ça flotte'], ['⚓', 'ça coule']],
    items: [
      ['🪵', 'un morceau de bois', 0], ['🪨', 'un caillou', 1], ['🕯️', 'une bougie en cire', 0], ['🔑', 'une clé en fer', 1],
      ['⚪', 'une boule de polystyrène', 0], ['🪙', 'une pièce de monnaie', 1], ['🧊', 'un glaçon', 0], ['🔵', 'une bille de verre', 1],
      ['🍎', 'une pomme', 0], ['🥄', 'une cuillère en fer', 1], ['🪶', 'une plume', 0], ['🔩', 'une vis en fer', 1],
    ],
  },
  melts: {
    prompt: 'On mélange avec de l’eau. Est-ce que ça disparaît ou est-ce que ça reste au fond ?',
    answers: [['✨', 'ça disparaît'], ['👀', 'ça reste au fond']],
    items: [['🍬', 'du sucre', 0], ['🏖️', 'du sable', 1], ['🧂', 'du sel', 0], ['🪨', 'des cailloux', 1], ['🔵', 'des billes', 1], ['🍚', 'du riz', 1]],
  },
  states: {
    prompt: 'L’eau est-elle liquide ou solide ?',
    answers: [['💧', 'elle est liquide'], ['🧊', 'elle est solide']],
    items: [
      ['🌧️', 'la pluie', 0], ['⛄', 'le bonhomme de neige', 1], ['🌊', 'la mer', 0], ['🧊', 'le glaçon', 1], ['🚿', 'l’eau de la douche', 0],
      ['🏔️', 'le glacier', 1], ['🏞️', 'la rivière', 0], ['❄️', 'le flocon de neige', 1],
    ],
  },
  matter: {
    prompt: 'En quelle matière est-ce fabriqué ?',
    answers: [['🪵', 'en bois'], ['📄', 'en papier'], ['⚙️', 'en métal'], ['🧵', 'en tissu'], ['🫙', 'en verre']],
    items: [
      ['🥢', 'des baguettes', 0], ['📚', 'les pages d’un livre', 1], ['🔑', 'une clé', 2], ['👕', 'un maillot', 3], ['🪟', 'la vitre d’une fenêtre', 4],
      ['🪑', 'une chaise taillée dans un arbre', 0], ['📰', 'un journal', 1], ['✂️', 'la lame des ciseaux', 2], ['🧣', 'une écharpe', 3], ['🔍', 'la loupe qui laisse voir à travers', 4],
      ['🚪', 'une porte faite de planches', 0], ['✉️', 'une enveloppe', 1], ['🔨', 'la tête d’un marteau', 2], ['🧦', 'des chaussettes', 3],
    ],
  },
}

// ——— Le corps des animaux ———
const ANIMALS = {
  skin: {
    prompt: 'Qu’est-ce qui couvre son corps ?',
    answers: [['🧶', 'des poils'], ['🪶', 'des plumes'], ['🐟', 'des écailles'], ['🐚', 'une coquille']],
    items: [
      ['🐱', 'le chat', 0], ['🦆', 'le canard', 1], ['🐠', 'le poisson rouge', 2], ['🐌', 'l’escargot', 3], ['🐻', 'l’ours', 0], ['🦜', 'le perroquet', 1],
      ['🐍', 'le serpent', 2], ['🐶', 'le chien', 0], ['🦉', 'le hibou', 1], ['🦎', 'le lézard', 2], ['🦪', 'l’huître', 3], ['🐑', 'le mouton', 0], ['🐓', 'le coq', 1],
      ['🐊', 'le crocodile', 2], ['🐰', 'le lapin', 0], ['🦩', 'le flamant rose', 1],
    ],
  },
  moves: {
    prompt: 'Avec quoi se déplace-t-il ?',
    answers: [['🪽', 'des ailes'], ['🐾', 'des pattes'], ['🐟', 'des nageoires']],
    items: [
      ['🦋', 'le papillon', 0], ['🐎', 'le cheval', 1], ['🦈', 'le requin', 2], ['🐝', 'l’abeille', 0], ['🐘', 'l’éléphant', 1], ['🐬', 'le dauphin', 2],
      ['🦇', 'la chauve-souris', 0], ['🐢', 'la tortue de terre', 1], ['🐡', 'le poisson-globe', 2], ['🦅', 'l’aigle dans le ciel', 0], ['🐒', 'le singe', 1], ['🐋', 'la baleine', 2],
    ],
  },
  food: {
    prompt: 'Que mange cet animal ?',
    answers: [['🌿', 'de l’herbe'], ['🥩', 'de la viande'], ['🌾', 'des graines']],
    items: [
      ['🐄', 'la vache', 0], ['🦁', 'le lion', 1], ['🐔', 'la poule', 2], ['🐑', 'le mouton', 0], ['🐺', 'le loup', 1], ['🕊️', 'la colombe', 2], ['🦓', 'le zèbre', 0],
      ['🐯', 'le tigre', 1], ['🐎', 'le cheval', 0],
    ],
  },
}

// ——— En ville et ailleurs ———
const PLACES = {
  town: {
    prompt: 'Où va-t-on pour cela ?',
    answers: [
      ['🥖', 'à la boulangerie'], ['🏥', 'à l’hôpital'], ['📚', 'à la bibliothèque'], ['🏊', 'à la piscine'], ['🚉', 'à la gare'], ['💊', 'à la pharmacie'],
      ['🖼️', 'au musée'], ['🏟️', 'au stade'], ['🏛️', 'à la mairie'], ['🏤', 'à la poste'], ['🏫', 'à l’école'], ['🎬', 'au cinéma'],
    ],
    items: [
      ['🥐', 'acheter du pain', 0], ['🩹', 'se faire opérer', 1], ['📖', 'emprunter un livre', 2], ['🩱', 'apprendre à nager', 3], ['🚂', 'prendre le train', 4], ['🤒', 'acheter des médicaments', 5],
      ['🎨', 'admirer des tableaux', 6], ['⚽', 'voir un match', 7], ['💍', 'se marier devant le maire', 8], ['📦', 'envoyer un colis', 9], ['✏️', 'apprendre à lire avec la maîtresse', 10], ['🍿', 'regarder un film sur un grand écran', 11],
    ],
  },
  land: {
    prompt: 'Où peut-on voir cela ?',
    answers: [['🏙️', 'à la ville'], ['🚜', 'à la campagne'], ['🏖️', 'à la mer'], ['🏔️', 'à la montagne']],
    items: [
      ['🏢', 'de très hauts immeubles', 0], ['🌾', 'des champs de blé', 1], ['🐚', 'des coquillages dans le sable', 2], ['⛷️', 'des skieurs sur une piste', 3],
      ['🚇', 'un métro', 0], ['🐄', 'des vaches dans un pré', 1], ['🌊', 'de grandes vagues', 2], ['🧗', 'un sommet très haut', 3],
      ['🚥', 'beaucoup de feux tricolores', 0], ['🏡', 'une ferme et son poulailler', 1], ['⛵', 'des bateaux qui rentrent au port', 2], ['🚠', 'un téléphérique', 3],
    ],
  },
}

// ——— Attention, prudence ! ———
const SAFETY = {
  play: {
    prompt: 'Peut-on jouer avec ?',
    answers: [['👍', 'oui, on peut'], ['⚠️', 'non, danger']],
    items: [
      ['🧸', 'un ours en peluche', 0], ['🔪', 'un couteau', 1], ['🧩', 'un puzzle', 0], ['🔌', 'une prise électrique', 1], ['⚽', 'un ballon', 0], ['💊', 'des médicaments', 1],
      ['🖍️', 'des crayons de couleur', 0], ['🔥', 'des allumettes', 1], ['🪁', 'un cerf-volant', 0], ['🧴', 'un produit pour le ménage', 1], ['🪀', 'un yoyo', 0], ['🍳', 'une poêle brûlante', 1],
    ],
  },
  gear: {
    prompt: 'De quoi as-tu besoin ?',
    answers: [
      ['🪖', 'un casque'], ['🧴', 'de la crème solaire'], ['🦺', 'un gilet de sauvetage'], ['🧼', 'du savon'], ['🪥', 'une brosse à dents'], ['🧤', 'des gants chauds'], ['🤝', 'la main d’un adulte'], ['☂️', 'un parapluie'],
    ],
    items: [
      ['🚲', 'pour rouler à vélo', 0], ['☀️', 'pour jouer longtemps au soleil', 1], ['🛶', 'pour monter dans un petit bateau', 2], ['🍽️', 'pour te laver les mains avant de manger', 3],
      ['🦷', 'pour nettoyer tes dents', 4], ['⛄', 'pour faire un bonhomme de neige', 5], ['🚸', 'pour traverser la rue', 6], ['🌧️', 'pour marcher sous la pluie', 7],
    ],
  },
  planet: {
    prompt: 'Est-ce bon pour la planète ?',
    answers: [['💚', 'oui, bravo'], ['🚫', 'non, évitons']],
    items: [
      ['💡', 'éteindre la lumière en sortant', 0], ['🚰', 'laisser couler le robinet', 1], ['♻️', 'trier les déchets', 0], ['🗑️', 'jeter un papier par terre', 1], ['🚶', 'aller à l’école à pied', 0],
      ['🌸', 'arracher toutes les fleurs', 1], ['📄', 'dessiner des deux côtés de la feuille', 0], ['🍽️', 'jeter un repas entier', 1], ['🌳', 'planter un arbre', 0], ['🔆', 'laisser la lumière allumée la nuit', 1],
    ],
  },
}

// ——— Les mois de l'année ———
export const MONTHS = [
  ['👑', 'janvier'], ['🥞', 'février'], ['🌱', 'mars'], ['🐣', 'avril'], ['💐', 'mai'], ['🎶', 'juin'],
  ['🎆', 'juillet'], ['🏖️', 'août'], ['🎒', 'septembre'], ['🎃', 'octobre'], ['🍂', 'novembre'], ['🎄', 'décembre'],
]
const EVENTS = [
  ['🎅', 'Noël', 11], ['🎒', 'la rentrée des classes', 8], ['🎆', 'le feu d’artifice de la fête nationale', 6], ['👑', 'le premier jour de l’année', 0],
  ['🎶', 'la fête de la musique', 5], ['👻', 'la nuit d’Halloween', 9], ['🌱', 'le premier jour du printemps', 2], ['💐', 'le brin de muguet', 4], ['🕯️', 'la Chandeleur et ses crêpes', 1],
]
function months(l) {
  if (l <= 3) {
    const [icon, text, n] = pick(EVENTS.slice(0, 3 + 2 * l))
    const written = `Dans quel mois est-ce ? <b>${text[0].toUpperCase()}${text.slice(1)}</b>`
    return named({
      key: text,
      prompt: written,
      reveal: written,
      spoken: `Dans quel mois est-ce ? | ${text}`,
      image: icon,
      good: MONTHS[n],
      bads: MONTHS,
      count: l < 3 ? 2 : 3,
    })
  }
  if (l >= 9) {
    // Trois ou quatre mois qui se suivent, à remettre dans l'ordre.
    const n = l - 6
    const start = rand(0, 12 - n)
    const row = MONTHS.slice(start, start + n)
    const q = sequence('mois' + start, 'Remets les mois dans l’ordre.', '📅', row.map((m) => m[0]), [], 1, (x) => row.find((m) => m[0] === x)[1])
    q.speech += ' | Le premier est ' + row[0][1] + '. | ' + sample(row.slice(1), n - 1).map((m) => m[1]).join(' | ')
    q.success = row.map((m) => m[1]).join(', ') + '.'
    return q
  }
  const before = l >= 7
  const from = rand(before ? 1 : 0, before ? 11 : 10)
  const good = MONTHS[from + (before ? -1 : 1)]
  const side = before ? 'avant' : 'après'
  return named({
    key: side + ' ' + MONTHS[from][1],
    prompt: `Quel mois vient juste ${side} ${MONTHS[from][1]} ?`,
    spoken: `Quel mois vient juste ${side} | ${MONTHS[from][1]} ?`,
    image: MONTHS[from][0],
    good,
    bads: MONTHS.filter((m) => m !== MONTHS[from]),
    count: l === 4 ? 2 : l === 6 || l === 8 ? 4 : 3,
    success: before ? `${good[1]}, ${MONTHS[from][1]}.` : `${MONTHS[from][1]}, ${good[1]}.`,
  })
}

export default [
  game('monde', 'mois', 'Les mois', '🗓️', 'violet', 'Nommer les mois, les relier à un moment de l’année et les ranger dans l’ordre.',
    ['Une fête et son mois', 'Plus de fêtes', 'Toutes les fêtes, trois réponses', 'Juste après, deux réponses', 'Juste après, trois réponses', 'Juste après, quatre réponses', 'Juste avant, trois réponses', 'Juste avant, quatre réponses', 'Trois mois à ranger', 'Quatre mois à ranger'], months),
  game('monde', 'eau', 'L’eau et les matières', '🛟', 'sky', 'Prévoir ce qui flotte, coule ou se mélange à l’eau ; reconnaître la glace, l’eau liquide et les matières.',
    ['Flotte ou coule', 'Flotte ou coule, plus d’objets', 'L’eau liquide et la glace', 'Liquide, solide, flotte ou coule', 'Se mélanger à l’eau', 'Toutes les expériences', 'En quelle matière ? Trois réponses', 'En quelle matière ? Quatre réponses', 'En quelle matière ? Cinq réponses', 'Tout mélangé'],
    topic(WATER, [[['floats'], 2], [['floats'], 2], [['states'], 2], [['states', 'floats'], 2], [['melts'], 2], [['floats', 'melts', 'states'], 2], [['matter'], 3], [['matter'], 4], [['matter'], 5], [['floats', 'melts', 'states', 'matter'], 5]])),
  game('monde', 'corps-animaux', 'Le corps des animaux', '🦜', 'mint', 'Classer les animaux : poils, plumes, écailles, façon de se déplacer et nourriture.',
    ['Poils, plumes… deux réponses', 'Poils, plumes… trois réponses', 'Poils, plumes… quatre réponses', 'Ailes ou pattes, deux réponses', 'Ailes, pattes ou nageoires', 'Le corps et les déplacements', 'Ce qu’ils mangent, deux réponses', 'Ce qu’ils mangent, trois réponses', 'Trois sortes de questions', 'Tout mélangé, quatre réponses'],
    topic(ANIMALS, [[['skin'], 2], [['skin'], 3], [['skin'], 4], [['moves'], 2], [['moves'], 3], [['skin', 'moves'], 3], [['food'], 2], [['food'], 3], [['skin', 'moves', 'food'], 3], [['skin', 'moves', 'food'], 4]])),
  game('monde', 'lieux', 'En ville et ailleurs', '🏙️', 'coral', 'Connaître les lieux du quartier et les paysages : ville, campagne, mer, montagne.',
    ['Les lieux de la ville, deux réponses', 'Plus de lieux', 'Les lieux, trois réponses', 'Presque tous les lieux', 'Les paysages, deux réponses', 'Les paysages, trois réponses', 'Les paysages, quatre réponses', 'Tous les lieux, quatre réponses', 'Lieux et paysages, trois réponses', 'Lieux et paysages, quatre réponses'],
    topic(PLACES, [[['town'], 2], [['town'], 2], [['town'], 3], [['town'], 3], [['land'], 2], [['land'], 3], [['land'], 4], [['town'], 4], [['town', 'land'], 3], [['town', 'land'], 4]])),
  game('monde', 'prudence', 'Attention, prudence !', '🦺', 'sun', 'Repérer un danger, se protéger et prendre soin de la planète.',
    ['Jeu ou danger', 'Jeu ou danger, plus d’objets', 'Bien se protéger, deux réponses', 'Bien se protéger, trois réponses', 'Les gestes pour la planète', 'Danger et planète', 'Bien se protéger, quatre réponses', 'Toutes les questions, trois réponses', 'Toutes les questions, quatre réponses', 'Toutes les questions, cinq réponses'],
    topic(SAFETY, [[['play'], 2], [['play'], 2], [['gear'], 2], [['gear'], 3], [['planet'], 2], [['play', 'planet'], 2], [['gear'], 4], [['play', 'gear', 'planet'], 3], [['play', 'gear', 'planet'], 4], [['play', 'gear', 'planet'], 5]])),
]
