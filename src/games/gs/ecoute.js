// Écouter finement et comprendre à quoi servent les écrits (programme de grande section de 2026).
import { captioned, game, quiz, topic } from './kit.js'
import { pick, sample, shuffle } from '../../lib/utils.js'

// ——— Presque pareil ———
// Dans chaque famille, un seul son change : l'enfant doit écouter chaque mot en entier.
export const PAIRS = [
  [['🍞', 'pain'], ['🛁', 'bain'], ['🖐️', 'main'], ['🚂', 'train']],
  [['🐟', 'poisson'], ['🧃', 'boisson']],
  [['🐱', 'chat'], ['🐀', 'rat']],
  [['🎂', 'gâteau'], ['⛵', 'bateau'], ['🏰', 'château']],
  [['🐰', 'lapin'], ['🌲', 'sapin']],
  [['🦷', 'dent'], ['🧤', 'gant']],
  [['🐺', 'loup'], ['🛞', 'roue']],
  [['🦉', 'hibou'], ['💍', 'bijou']],
  [['👄', 'bouche'], ['🚿', 'douche']],
  [['🛏️', 'lit'], ['🍚', 'riz']],
  [['🎲', 'dé'], ['👃', 'nez'], ['🔑', 'clé']],
  [['🔥', 'feu'], ['🎀', 'nœud']],
]
const PICTURES = PAIRS.flat()

function almost(l) {
  const family = pick(PAIRS.slice(0, l < 3 ? 8 : 12))
  const [good, twin] = shuffle(family)
  if (l === 7 || l === 8) {
    // Deux mots dits l'un après l'autre : c'est le même, ou pas ?
    const same = Math.random() < 0.5
    const second = same ? good : twin
    const prompt = 'Est-ce deux fois le même mot ?'
    const q = quiz(good[1] + second[1], prompt, l === 7 ? `<div class="gs-picture">${good[0]}</div>` : undefined, same ? 'oui' : 'non', ['oui', 'non'], 2, (v) => (v === 'oui' ? captioned('✅', 'pareil') : captioned('❌', 'pas pareil')))
    q.listen = true
    q.speech = `Écoute bien | ${good[1]} | ${second[1]}. | Est-ce deux fois le même mot ?`
    q.again = `Écoute bien | ${good[1]} | ${second[1]}.`
    q.reveal = `${good[1]}, ${second[1]} : est-ce deux fois le même mot ?`
    q.success = `${good[1]} | ${second[1]}.`
    q.concept = good[1]
    return q
  }
  const count = [2, 2, 2, 3, 3, 4, 0, 0, 5, 6][l - 1]
  const rest = sample(PICTURES.filter((w) => !family.includes(w)), count)
  // Aux derniers niveaux, chaque mot proposé a son presque-jumeau à côté.
  const others = [twin, ...family.filter((w) => w !== good && w !== twin), ...(l >= 9 ? sample(PAIRS.filter((f) => f !== family), 3).flatMap((f) => sample(f, 2)) : rest)].slice(0, count - 1)
  const choices = shuffle([good, ...others])
  return {
    key: good[1],
    concept: good[1],
    kind: 'gs',
    listen: true,
    prompt: 'Écoute bien, puis touche le bon dessin.',
    reveal: `Touche le dessin du mot <b>${good[1]}</b>.`,
    // On nomme d'abord les dessins : la question porte sur le son, pas sur le vocabulaire.
    speech: `Voici | ${choices.map((c) => c[1]).join(' | ')}. | Maintenant, touche | ${good[1]}.`,
    again: `Touche | ${good[1]}.`,
    hint: 'Écoute bien le début du mot.',
    choices: choices.map((c) => ({ value: c[1], label: captioned(...c), aria: c[1] })),
    answer: good[1],
    success: `${good[1]}, | ce n’est pas | ${twin[1]}.`,
  }
}

// ——— À quoi ça sert, tous ces écrits ? ———
const TEXTS = [
  ['🧾', 'une liste de courses'], ['📋', 'une recette'], ['✉️', 'une lettre'], ['📖', 'un livre d’histoires'], ['📅', 'un calendrier'],
  ['🗺️', 'une carte'], ['🎫', 'un ticket'], ['📰', 'un journal'], ['🪧', 'une affiche'],
]
const WRITTEN = {
  use: {
    prompt: 'De quel écrit as-tu besoin ?',
    answers: TEXTS,
    items: [
      ['🛒', 'pour ne rien oublier au magasin', 0], ['🎂', 'pour savoir préparer un gâteau', 1], ['👵', 'pour donner des nouvelles à mamie', 2], ['🌙', 'pour écouter un conte avant de dormir', 3],
      ['🎄', 'pour compter les jours avant Noël', 4], ['🧭', 'pour trouver son chemin', 5], ['🚂', 'pour monter dans le train', 6], ['📺', 'pour savoir ce qui s’est passé hier', 7], ['🎠', 'pour annoncer la fête de l’école', 8],
    ],
  },
  extract: {
    prompt: 'Où peut-on lire cela ?',
    answers: TEXTS.map(([e, name]) => [e, `dans ${name}`.replace('dans une affiche', 'sur une affiche').replace('dans une carte', 'sur une carte').replace('dans un ticket', 'sur un ticket').replace('dans un calendrier', 'sur un calendrier')]),
    items: [
      ['👂', 'Six œufs, du lait et du pain.', 0], ['👂', 'Mélange la farine et le sucre.', 1], ['👂', 'Chère mamie, je t’embrasse très fort.', 2], ['👂', 'Il était une fois une petite princesse.', 3],
      ['👂', 'Lundi, mardi, mercredi, jeudi.', 4], ['👂', 'Voiture sept, place douze.', 6], ['👂', 'Hier soir, notre équipe a gagné le match.', 7], ['👂', 'Samedi, venez tous à la grande fête !', 8],
    ],
  },
}

export default [
  game('lettres', 'presque-pareil', 'Presque pareil', '👂', 'coral', 'Distinguer à l’oreille des mots qui ne changent que d’un son (pain, bain, main).',
    ['Deux mots proches', 'Deux mots proches, encore', 'Toutes les familles, deux mots', 'Trois mots', 'Trois mots, encore', 'Quatre mots', 'Pareil ou pas ? Avec un dessin', 'Pareil ou pas ? On écoute seulement', 'Cinq mots, avec des pièges', 'Six mots, avec des pièges'], almost),
  game('lettres', 'ecrits', 'À quoi ça sert, un écrit ?', '📰', 'teal', 'Reconnaître les écrits du quotidien (liste, recette, lettre, affiche…) et savoir à quoi ils servent.',
    ['À quoi ça sert ? Deux réponses', 'Plus d’écrits', 'Trois réponses', 'Trois réponses, plus d’écrits', 'Quatre réponses', 'On écoute un extrait, deux réponses', 'Un extrait, trois réponses', 'Un extrait, quatre réponses', 'Tout mélangé, trois réponses', 'Tout mélangé, cinq réponses'],
    topic(WRITTEN, [[['use'], 2], [['use'], 2], [['use'], 3], [['use'], 3], [['use'], 4], [['extract'], 2], [['extract'], 3], [['extract'], 4], [['use', 'extract'], 3], [['use', 'extract'], 5]])),
]
