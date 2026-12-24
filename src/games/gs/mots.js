// Le langage en grande section (programme de 2026) : comprendre une histoire lue, jouer avec les syllabes,
// lire ses premiers mots, les contraires et les familles de mots. L'enfant ne sait pas lire :
// la voix dit chaque réponse, sauf quand le jeu est justement de lire.
import { game, named, opened, quiz } from './kit.js'
import { LISTENING, QUESTION_KINDS } from '../../data/histoires-lues.js'
import { FIRST_SYLLABLE_WORDS, READ_WORDS, SYLLABLE_WORDS } from '../../data/words.js'
import { lookalikeSyllables } from '../../data/syllables.js'
import { sceneImage } from '../../data/scenes.js'
import { pick, sample, shuffle } from '../../lib/utils.js'

// ——— Écoute l'histoire ———
function listenStory(l) {
  const story = pick(LISTENING)
  const kind = QUESTION_KINDS[l === 10 ? pick([1, 2, 3, 4]) : Math.floor((l - 1) / 2)]
  const [question, good, ...bads] = story[kind]
  return named({
    key: story.id + ' ' + kind,
    prompt: question,
    spoken: story.text + ' | ' + question,
    image: l < 9 ? sceneImage(story.id) : '',
    good,
    bads,
    count: l < 3 ? 2 : 3,
    again: story.text + ' | ' + question,
  })
}

// ——— Les syllabes magiques ———
// [mot, dessin, ce qui reste, son dessin, la syllabe enlevée telle qu'on l'entend]. Ce qui reste est un vrai mot
// à l'oreille, même s'il s'écrit autrement : sapin sans « sa », c'est pain.
export const WITHOUT_FIRST = [
  ['sapin', '🎄', 'pain', '🍞', 'sa'],
  ['souris', '🐭', 'riz', '🍚', 'sou'],
  ['balai', '🧹', 'lait', '🥛', 'ba'],
  ['chapeau', '🎩', 'pot', '🪴', 'cha'],
  ['volcan', '🌋', 'camp', '🏕️', 'vol'],
  ['pinceau', '🖌️', 'seau', '🪣', 'pin'],
  ['serpent', '🐍', 'paon', '🦚', 'ser'],
  ['mouton', '🐑', 'thon', '🐟', 'mou'],
]
export const WITHOUT_LAST = [
  ['château', '🏰', 'chat', '🐱', 'tôt'],
  ['chapeau', '🎩', 'chat', '🐱', 'pot'],
  ['pinceau', '🖌️', 'pain', '🍞', 'seau'],
  ['panda', '🐼', 'paon', '🦚', 'da'],
  ['pompier', '🧑‍🚒', 'pont', '🌉', 'pié'],
  ['rideau', '🪟', 'riz', '🍚', 'dos'],
]
const small = [...new Map([...WITHOUT_FIRST, ...WITHOUT_LAST].map(([, , w, e]) => [w, [e, w]])).values()]
const big = [...new Map([...WITHOUT_FIRST, ...WITHOUT_LAST].map(([w, e]) => [w, [e, w]])).values()]
const two = SYLLABLE_WORDS.filter((x) => x.s.length === 2 && x.w !== 'bébé')
const three = SYLLABLE_WORDS.filter((x) => x.s.length === 3 && !x.w.includes(' '))
// Le début d'un animal et la fin d'un autre, comme « poiris » (poisson et souris) dans le programme.
export const HEADS = ['poisson', 'lapin', 'mouton', 'cochon', 'panda', 'dragon']
export const REAL = ['coton', 'copin'] // ces mélanges-là existent, ou presque : le jeu serait trompeur
const animal = (w) => SYLLABLE_WORDS.find((x) => x.w === w)
const pairOf = (a, b) => [a.e + b.e, a.w + ' et ' + b.w]

function magicSyllables(l) {
  if (l <= 2) {
    const pool = l === 1 ? two : three
    const word = pick(pool)
    return named({
      key: word.w,
      prompt: 'Colle les morceaux : quel mot entends-tu ?',
      spoken: 'Colle les morceaux. | ' + word.say.join(' | ') + ' | Quel mot entends-tu ?',
      good: [word.e, word.w],
      bads: sample(pool.filter((x) => x !== word), 2).map((x) => [x.e, x.w]),
      count: 3,
    })
  }
  if (l <= 4 || l === 6) {
    const last = l === 4 || (l === 6 && Math.random() < 0.5)
    const [word, icon, rest, restIcon, cut] = pick(last ? WITHOUT_LAST : WITHOUT_FIRST)
    const place = last ? 'à la fin' : 'au début'
    return named({
      key: word + ' - ' + rest,
      prompt: `Enlève le morceau ${place} : que reste-t-il ?`,
      spoken: `Dis | ${word}. | Enlève ${place} | ${cut}. | Que reste-t-il ?`,
      image: l === 6 ? '' : icon,
      good: [restIcon, rest],
      bads: small.filter((x) => x[1] !== rest),
      count: l === 6 ? 4 : 3,
      success: `${word} sans ${cut}, c’est ${rest}.`,
    })
  }
  if (l === 5) {
    const [word, icon, rest, restIcon, cut] = pick(WITHOUT_FIRST)
    return named({
      key: cut + ' + ' + rest,
      prompt: 'Ajoute un morceau devant : quel mot entends-tu ?',
      spoken: `Prends | ${rest}. | Ajoute devant | ${cut}. | Quel mot entends-tu ?`,
      image: '➕ ' + restIcon,
      good: [icon, word],
      bads: big.filter((x) => x[1] !== word),
      count: 3,
      success: `${cut} et ${rest}, c’est ${word}.`,
    })
  }
  if (l <= 8) {
    const pool = l === 7 ? two : three
    const word = pick(pool)
    const mixed = l === 7 ? [...word.say].reverse() : [word.say[2], word.say[0], word.say[1]]
    return named({
      key: word.w,
      prompt: 'Les morceaux sont mélangés : quel est le mot ?',
      spoken: 'Les morceaux sont mélangés. | ' + mixed.join(' | ') + ' | Quel est le mot ?',
      good: [word.e, word.w],
      bads: sample(pool.filter((x) => x !== word), 3).map((x) => [x.e, x.w]),
      count: 4,
    })
  }
  let a, b
  do [a, b] = sample(HEADS, 2).map(animal)
  while (REAL.includes(a.say[0] + b.say[1]))
  const name = a.say[0] + b.say[1]
  const others = HEADS.map(animal).filter((x) => x !== a && x !== b)
  const bads = shuffle([...others.map((x) => pairOf(a, x)), ...others.map((x) => pairOf(x, b))])
  return named({
    key: name,
    prompt: 'Quels sont les deux animaux mélangés ?',
    spoken: `Voici un animal rigolo, le | ${name}. | Il a le début d’un animal, et la fin d’un autre. Lesquels ?`,
    good: pairOf(a, b),
    bads,
    count: l === 9 ? 2 : 3,
    success: `${name}, c’est le début de ${a.w}, et la fin de ${b.w}.`,
  })
}

// ——— Je lis ———
const SUBJECTS = [['papa', '👨'], ['le lama', '🦙'], ['le koala', '🐨'], ['le pirate', '🏴‍☠️']]
const THINGS = [['une moto', '🏍️'], ['un vélo', '🚲'], ['une tomate', '🍅'], ['un kiwi', '🥝'], ['une tulipe', '🌷'], ['un piano', '🎹']]
const written = (text) => `<span class="read-word" style="--len:${text.length}">${text}</span>`

function read(l) {
  if (l <= 4) {
    // Lire une syllabe, puis trouver le mot qui commence par elle : la voix dit les mots, jamais la syllabe.
    const pool = FIRST_SYLLABLE_WORDS.filter((x) => x.w !== 'café' && x.s !== 'ki')
    const word = pick(pool)
    const count = l < 3 ? 2 : 3
    // À partir du niveau 3, d'abord les syllabes qui se ressemblent (« ba » et « pa », « ba » et « bé »).
    const near = l < 3 ? [] : lookalikeSyllables(word.s)
    const close = (x) => Number(near.includes(x.s))
    const bads = shuffle(pool.filter((x) => x.s !== word.s)).sort((a, b) => close(b) - close(a))
    const shown = l % 2 ? word.s.toUpperCase() : word.s
    const q = named({
      key: word.w,
      prompt: 'Lis la syllabe. Quel mot commence comme ça ?',
      image: '🔤',
      good: [word.e, word.w],
      bads: bads.slice(0, count - 1).map((x) => [x.e, x.w]),
      count,
      hint: `Il est écrit | ${word.s}.`,
      success: `${word.s}, comme ${word.w}.`,
    })
    q.visual = written(shown)
    return q
  }
  const sentence = l >= 9
  const words = READ_WORDS.filter((x) => (l === 5 ? x.w.length <= 4 : true))
  let text, good, bads
  if (sentence) {
    const [who, whoIcon] = pick(SUBJECTS)
    const [what, whatIcon] = pick(THINGS)
    text = `${who} a ${what}`
    good = `${whoIcon} ${whatIcon}`
    const who2 = pick(SUBJECTS.filter((x) => x[0] !== who))
    const what2 = pick(THINGS.filter((x) => x[0] !== what))
    bads = [`${whoIcon} ${what2[1]}`, `${who2[1]} ${whatIcon}`, `${who2[1]} ${what2[1]}`]
  } else {
    const word = pick(words)
    text = word.w
    good = word.e
    const same = words.filter((x) => x !== word && x.w[0] === text[0]).map((x) => x.e)
    // Aux niveaux 7 et 8, un mot qui commence pareil : il faut lire plus que la première lettre.
    bads = l >= 7 && same.length ? [pick(same), ...sample(words.filter((x) => x.w[0] !== text[0]), 2).map((x) => x.e)] : words.filter((x) => x.w[0] !== text[0]).map((x) => x.e)
  }
  const count = [2, 3, 4, 4, 3, 4][l - 5]
  const q = quiz(text, sentence ? 'Lis la phrase, puis touche son image.' : 'Lis le mot, puis touche son image.', '', good, bads, count)
  q.visual = written(l % 2 ? text.toUpperCase() : text)
  q.concept = text
  q.hint = `Il est écrit | ${text}.`
  q.success = text + '.'
  return q
}

// ——— Les contraires ———
export const OPPOSITES = [
  [['🐘', 'grand'], ['🐭', 'petit']],
  [['🔥', 'chaud'], ['🧊', 'froid']],
  [['☀️', 'le jour'], ['🌙', 'la nuit']],
  [['😊', 'content'], ['😢', 'triste']],
  [['🐆', 'rapide'], ['🐌', 'lent']],
  [['⬆️', 'en haut'], ['⬇️', 'en bas']],
  [['🔓', 'ouvert'], ['🔒', 'fermé']],
  [['👶', 'jeune'], ['👴', 'vieux']],
  [['🪨', 'lourd'], ['🪶', 'léger']],
  [['😴', 'endormi'], ['👀', 'réveillé']],
  [['📢', 'bruyant'], ['🤫', 'silencieux']],
  [['🌵', 'piquant'], ['🧸', 'doux']],
  [['🌧️', 'mouillé'], ['🏜️', 'sec']],
  [['🍬', 'sucré'], ['🍟', 'salé']],
  [['➕', 'ajouter'], ['➖', 'enlever']],
  [['🎁', 'donner'], ['🙌', 'recevoir']],
  [['🚦', 'commencer'], ['🏁', 'finir']],
  [['✅', 'vrai'], ['❌', 'faux']],
  [['💪', 'fort'], ['🤕', 'faible']],
  [['🏠', 'dedans'], ['🌳', 'dehors']],
]
function opposites(l) {
  const pool = opened(OPPOSITES, l)
  const pair = shuffle(pick(pool))
  const [from, to] = pair
  const others = pool.filter((p) => !p.includes(from)).flat()
  const prompt = `Quel est le contraire du mot « ${from[1]} » ?`
  return named({
    key: from[1],
    prompt: l < 7 ? prompt : 'Écoute le mot. Quel est son contraire ?',
    spoken: `Quel est le contraire du mot | ${from[1]} ?`,
    image: l < 7 ? from[0] : '',
    good: to,
    // Le mot lui-même est un piège aux derniers niveaux : on cherche bien le contraire.
    bads: l >= 9 ? [from, ...sample(others, 1)] : others,
    count: l < 3 ? 2 : l < 7 ? 3 : l < 9 ? 4 : 3,
    success: `Le contraire du mot | ${from[1]} | c’est ${to[1]}.`,
  })
}

// ——— La famille des mots ———
const GROUPS = [
  ['🐾', 'des animaux', ['🐶 un chien', '🐱 un chat', '🐸 une grenouille', '🐴 un cheval', '🐰 un lapin']],
  ['🍇', 'des fruits', ['🍎 une pomme', '🍌 une banane', '🍓 une fraise', '🍐 une poire', '🍊 une orange']],
  ['🛞', 'des véhicules', ['🚗 une voiture', '🚌 un bus', '🚲 un vélo', '🚂 un train', '🚚 un camion']],
  ['🧳', 'des vêtements', ['👖 un pantalon', '👕 un maillot', '👗 une robe', '🧥 un manteau', '🧦 des chaussettes']],
  ['🎼', 'des instruments de musique', ['🎹 un piano', '🎸 une guitare', '🥁 un tambour', '🎺 une trompette', '🎻 un violon']],
  ['🧰', 'des outils', ['🔨 un marteau', '🪚 une scie', '🪛 un tournevis', '🔧 une clé']],
  ['🥗', 'des légumes', ['🥕 une carotte', '🥦 un brocoli', '🥬 un chou', '🧅 un oignon', '🍆 une aubergine']],
  ['💐', 'des fleurs', ['🌹 une rose', '🌷 une tulipe', '🌻 un tournesol', '🌼 une marguerite']],
  ['🛋️', 'des meubles', ['🪑 une chaise', '🛏️ un lit', '🚪 une armoire']],
]
// Le petit mot caché dans le grand : [le grand mot, le dessin et le nom du petit mot].
const DERIVED = [
  ['dentiste', '🦷', 'dent'],
  ['fleuriste', '🌸', 'fleur'],
  ['camionneur', '🚚', 'camion'],
  ['poissonnier', '🐟', 'poisson'],
  ['chaton', '🐱', 'chat'],
  ['pommier', '🍎', 'pomme'],
  ['guitariste', '🎸', 'guitare'],
  ['parapluie', '🌧️', 'pluie'],
  ['girafon', '🦒', 'girafe'],
  ['bananier', '🍌', 'banane'],
  ['ensoleillé', '☀️', 'soleil'],
  ['éléphanteau', '🐘', 'éléphant'],
  ['fraisier', '🍓', 'fraise'],
  ['saladier', '🥗', 'salade'],
  ['violoniste', '🎻', 'violon'],
  ['cerisier', '🍒', 'cerise'],
  ['nuageux', '☁️', 'nuage'],
  ['lionceau', '🦁', 'lion'],
  ['citronnier', '🍋', 'citron'],
  ['théière', '🍵', 'thé'],
]
const member = (s) => [s.slice(0, s.indexOf(' ')), s.slice(s.indexOf(' ') + 1)]
function family(l) {
  if (l >= 8) {
    const pool = l === 8 ? DERIVED.slice(0, 12) : DERIVED
    const [word, icon, base] = pick(pool)
    return named({
      key: word,
      prompt: 'Quel petit mot se cache dans le grand mot ?',
      spoken: `Quel petit mot se cache dans | ${word} ?`,
      good: [icon, base],
      bads: pool.filter((x) => x[0] !== word).map((x) => [x[1], x[2]]),
      count: l === 10 ? 4 : 3,
      success: `Dans ${word}, il y a | ${base}.`,
    })
  }
  const groups = GROUPS.slice(0, 4 + Math.floor((l + 1) * 0.7))
  const [icon, name, items] = pick(groups)
  if (l <= 4) {
    const shown = sample(items, 3).map(member)
    return named({
      key: name + shown.map((x) => x[0]).sort().join(''),
      prompt: 'Comment s’appelle cette famille ?',
      spoken: shown.map((x) => x[1]).join(', ') + '. | Tout cela, ce sont…',
      image: shown.map((x) => x[0]).join(' '),
      good: [icon, name],
      bads: groups.filter((g) => g[1] !== name).map((g) => [g[0], g[1]]),
      count: l < 3 ? 2 : 3,
      success: `Ce sont ${name}.`,
    })
  }
  const same = sample(items, Math.min(items.length, l - 3)).map(member)
  const odd = member(pick(pick(groups.filter((g) => g[1] !== name))[2]))
  return named({
    key: name + odd[1],
    prompt: 'Trouve l’intrus : qui n’est pas de la famille ?',
    spoken: `Ce sont ${name}, sauf un. | Trouve l’intrus.`,
    image: icon,
    good: odd,
    bads: same,
    count: same.length + 1,
    success: `L’intrus, c’est ${odd[1]}.`,
  })
}

export default [
  game('lettres', 'ecoute-histoire', 'Écoute l’histoire', '👂', 'sun', 'Comprendre une courte histoire entendue : les personnages, les lieux, les émotions, les raisons, la suite.',
    ['Qui est-ce ? Deux réponses', 'Qui est-ce ? Trois réponses', 'Où cela se passe-t-il ?', 'Le lieu, avec d’autres histoires', 'Ce que ressent le personnage', 'Les émotions, avec d’autres histoires', 'Pourquoi ?', 'Les raisons, avec d’autres histoires', 'Imaginer la suite, sans image', 'Toutes les questions, sans image'], listenStory),
  game('lettres', 'syllabes-magiques', 'Syllabes magiques', '🪄', 'violet', 'Fusionner, supprimer, ajouter, inverser et mélanger les syllabes d’un mot entendu.',
    ['Coller deux syllabes', 'Coller trois syllabes', 'Enlever la première syllabe', 'Enlever la dernière syllabe', 'Ajouter une syllabe devant', 'Enlever une syllabe, sans image', 'Deux syllabes à l’envers', 'Trois syllabes mélangées', 'Deux animaux mélangés, deux réponses', 'Deux animaux mélangés, trois réponses'], magicSyllables),
  game('lettres', 'je-lis', 'Je lis', '📖', 'coral', 'Associer les lettres à leurs sons pour lire une syllabe, un mot, puis une petite phrase.',
    ['Une syllabe en capitales', 'Une syllabe en minuscules', 'Des syllabes proches en capitales', 'Des syllabes proches en minuscules', 'Des mots très courts en capitales', 'Des mots en minuscules', 'Des mots qui commencent pareil, en capitales', 'Des mots qui commencent pareil, en minuscules', 'Une petite phrase en capitales', 'Une petite phrase en minuscules'], read),
  game('lettres', 'contraires', 'Les contraires', '↕️', 'mint', 'Enrichir son vocabulaire en trouvant le mot contraire.',
    ['Deux réponses', 'Deux réponses, plus de mots', 'Trois réponses', 'Trois réponses, plus de mots', 'Des actions aussi', 'Presque tous les mots', 'Sans image, quatre réponses', 'Tous les mots, sans image', 'Le mot lui-même est un piège', 'Le piège, avec tous les mots'], opposites),
  game('lettres', 'familles-mots', 'La famille des mots', '🧺', 'pink', 'Ranger les mots par familles et reconnaître un mot caché dans un autre.',
    ['Nommer la famille, deux réponses', 'Plus de familles', 'Nommer la famille, trois réponses', 'Encore plus de familles', 'L’intrus parmi trois', 'L’intrus parmi quatre', 'L’intrus parmi cinq', 'Le petit mot caché', 'Plus de mots cachés', 'Quatre réponses'], family),
]
