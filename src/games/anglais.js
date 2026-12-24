import { pickAvoiding, sample, shuffle } from '../lib/utils.js'

/** La phrase d'essai de l'espace parents. */
export const EN_HELLO = 'Hello! Can you find the cat?'

// Chaque ligne associe le mot entendu, sa traduction et une réponse visuelle unique.
const themes = [
  {
    id: 'animaux', title: 'Les animaux', icon: '🐶', tile: 'tile-sky',
    phrase: (word) => `Find ${/^[aeiou]/.test(word) ? 'an' : 'a'} ${word}.`,
    words: [
      ['cat', 'le chat', '🐱'], ['dog', 'le chien', '🐶'], ['fish', 'le poisson', '🐟'],
      ['bird', 'l’oiseau', '🐦'], ['rabbit', 'le lapin', '🐰'], ['horse', 'le cheval', '🐴'],
      ['lion', 'le lion', '🦁'], ['monkey', 'le singe', '🐵'], ['elephant', 'l’éléphant', '🐘'],
      ['frog', 'la grenouille', '🐸'],
    ],
  },
  {
    id: 'fruits', title: 'Les fruits', icon: '🍎', tile: 'tile-coral',
    phrase: (word) => `Show me the ${word}.`,
    words: [
      ['apple', 'la pomme', '🍎'], ['banana', 'la banane', '🍌'], ['pear', 'la poire', '🍐'],
      ['orange', 'l’orange', '🍊'], ['strawberry', 'la fraise', '🍓'], ['lemon', 'le citron', '🍋'],
      ['grapes', 'le raisin', '🍇'], ['watermelon', 'la pastèque', '🍉'], ['pineapple', 'l’ananas', '🍍'],
      ['peach', 'la pêche', '🍑'],
    ],
  },
  {
    id: 'couleurs', title: 'Les couleurs', icon: '🌈', tile: 'tile-violet',
    phrase: (word) => `Touch the ${word} circle.`,
    words: [
      ['red', 'le rouge', '#e32a31'], ['blue', 'le bleu', '#1965e6'], ['yellow', 'le jaune', '#ffe21a'],
      ['green', 'le vert', '#27ad4a'], ['orange', 'l’orange', '#ff8311'], ['purple', 'le violet', '#8323c8'],
      ['pink', 'le rose', '#ff91cd'], ['brown', 'le marron', '#87461e'], ['white', 'le blanc', '#fff'],
      ['black', 'le noir', '#15151a'],
    ],
  },
  {
    id: 'nombres', title: 'Les nombres', icon: '🔢', tile: 'tile-mint',
    phrase: (word) => `Where is the number ${word}?`,
    words: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
      .map((word, i) => [word, String(i + 1), String(i + 1)]),
  },
  {
    id: 'corps', title: 'Le corps', icon: '👃', tile: 'tile-pink',
    phrase: (word) => `Where is the ${word}?`,
    words: [
      ['nose', 'le nez', '👃'], ['eye', 'l’œil', '👁️'], ['ear', 'l’oreille', '👂'], ['mouth', 'la bouche', '👄'], ['hand', 'la main', '🖐️'],
      ['foot', 'le pied', '🦶'], ['tooth', 'la dent', '🦷'], ['leg', 'la jambe', '🦵'], ['arm', 'le bras', '💪'], ['tongue', 'la langue', '👅'],
    ],
  },
  {
    id: 'vetements', title: 'Les vêtements', icon: '👕', tile: 'tile-sun',
    phrase: (word) => `I like your ${word}.`,
    words: [
      ['hat', 'le chapeau', '🎩'], ['shirt', 'le tee-shirt', '👕'], ['shoe', 'la chaussure', '👟'], ['sock', 'la chaussette', '🧦'], ['dress', 'la robe', '👗'],
      ['coat', 'le manteau', '🧥'], ['jeans', 'le pantalon', '👖'], ['gloves', 'les gants', '🧤'], ['scarf', 'l’écharpe', '🧣'], ['glasses', 'les lunettes', '👓'],
    ],
  },
  {
    id: 'maison', title: 'La maison', icon: '🏠', tile: 'tile-mint',
    phrase: (word) => `Look at the ${word}!`,
    words: [
      ['bed', 'le lit', '🛏️'], ['chair', 'la chaise', '🪑'], ['door', 'la porte', '🚪'], ['window', 'la fenêtre', '🪟'], ['key', 'la clé', '🔑'],
      ['clock', 'le réveil', '⏰'], ['cup', 'la tasse', '☕'], ['spoon', 'la cuillère', '🥄'], ['book', 'le livre', '📖'], ['bath', 'le bain', '🛁'],
    ],
  },
  {
    id: 'repas', title: 'À table !', icon: '🍕', tile: 'tile-coral',
    phrase: (word) => `Can I have the ${word}, please?`,
    words: [
      ['bread', 'le pain', '🍞'], ['milk', 'le lait', '🥛'], ['egg', 'l’œuf', '🥚'], ['cheese', 'le fromage', '🧀'], ['cake', 'le gâteau', '🎂'],
      ['carrot', 'la carotte', '🥕'], ['tomato', 'la tomate', '🍅'], ['pizza', 'la pizza', '🍕'], ['honey', 'le miel', '🍯'], ['soup', 'la soupe', '🍲'],
    ],
  },
  {
    id: 'transports', title: 'En route !', icon: '🚌', tile: 'tile-sky',
    phrase: (word) => `Here comes the ${word}!`,
    words: [
      ['car', 'la voiture', '🚗'], ['bus', 'le bus', '🚌'], ['train', 'le train', '🚂'], ['plane', 'l’avion', '✈️'], ['boat', 'le bateau', '⛵'],
      ['bike', 'le vélo', '🚲'], ['rocket', 'la fusée', '🚀'], ['truck', 'le camion', '🚚'], ['tractor', 'le tracteur', '🚜'], ['helicopter', 'l’hélicoptère', '🚁'],
    ],
  },
  {
    id: 'nature', title: 'La nature', icon: '🌳', tile: 'tile-teal',
    phrase: (word) => `I can see the ${word}.`,
    words: [
      ['sun', 'le soleil', '☀️'], ['moon', 'la lune', '🌙'], ['star', 'l’étoile', '⭐'], ['tree', 'l’arbre', '🌳'], ['flower', 'la fleur', '🌼'],
      ['cloud', 'le nuage', '☁️'], ['rain', 'la pluie', '🌧️'], ['snow', 'la neige', '❄️'], ['sea', 'la mer', '🌊'], ['mountain', 'la montagne', '⛰️'],
    ],
  },
  {
    id: 'actions', title: 'Je bouge', icon: '🏃', tile: 'tile-violet', verb: true,
    phrase: (word) => `I can ${word}.`,
    words: [
      ['run', 'courir', '🏃'], ['sleep', 'dormir', '😴'], ['swim', 'nager', '🏊'], ['dance', 'danser', '💃'], ['read', 'lire', '📖'],
      ['sing', 'chanter', '🎤'], ['draw', 'dessiner', '🖍️'], ['climb', 'grimper', '🧗'], ['walk', 'marcher', '🚶'], ['eat', 'manger', '🍽️'],
    ],
  },
]

// Vocabulaire cumulé, puis nombre de réponses proposées.
const steps = [[3, 2], [4, 3], [5, 3], [6, 3], [7, 4], [8, 4], [9, 4], [10, 4], [10, 3], [10, 4]]

// Un nombre et un nom : « three cats ». [anglais, au pluriel, français, au pluriel, dessin]
const COUNTED = [
  ['cat', 'cats', 'chat', 'chats', '🐱'], ['dog', 'dogs', 'chien', 'chiens', '🐶'], ['bird', 'birds', 'oiseau', 'oiseaux', '🐦'], ['banana', 'bananas', 'banane', 'bananes', '🍌'],
  ['apple', 'apples', 'pomme', 'pommes', '🍎'], ['car', 'cars', 'voiture', 'voitures', '🚗'], ['star', 'stars', 'étoile', 'étoiles', '⭐'], ['frog', 'frogs', 'grenouille', 'grenouilles', '🐸'],
]
const NUMBERS = ['', 'one', 'two', 'three', 'four', 'five', 'six']
const FEMININE = /^(banane|pomme|voiture|étoile|grenouille)/
// [noms connus, nombre le plus grand, réponses]
const COUNT_STEPS = [[3, 2, 2], [3, 3, 2], [4, 3, 3], [5, 3, 3], [6, 4, 3], [6, 4, 4], [8, 5, 4], [8, 6, 4], [8, 5, 4], [8, 6, 4]]
const howMany = {
  id: 'en-combien', world: 'anglais', title: 'Combien ?', icon: '🐱', tile: 'tile-pink',
  skill: 'Comprendre un nombre et un nom ensemble en anglais : « three cats ».',
  intro: 'Écoute bien l’anglais !',
  levels: 10,
  levelInfo: COUNT_STEPS.map(([size, max, count], i) => `${i < 8 ? '' : 'Phrases · '}${size} noms · jusqu’à ${max} · ${count} choix`),
  makeQuestion(level, ctx) {
    const [size, max, count] = COUNT_STEPS[level - 1]
    const all = COUNTED.slice(0, size).flatMap((noun) => Array.from({ length: max }, (_, i) => [i + 1, noun]))
    const id = ([n, noun]) => `${n} ${noun[0]}`
    const target = pickAvoiding(all, ctx.recent, id)
    const [n, noun] = target
    // Les pièges : le même nom avec un autre nombre, ou le même nombre avec un autre nom.
    const near = (test) => shuffle(all.filter((x) => id(x) !== id(target) && test(x)))
    const [sameNoun, sameNumber] = [near((x) => x[1] === noun), near((x) => x[0] === n)]
    const others = [sameNoun[0], sameNumber[0], sameNoun[1] ?? sameNumber[2], sameNumber[1]].filter(Boolean).slice(0, count - 1)
    const words = `${NUMBERS[n]} ${n > 1 ? noun[1] : noun[0]}`
    const en = level < 9 ? words : `I can see ${words}.`
    const said = ([k, w]) => `${k > 1 ? k : FEMININE.test(w[2]) ? 'une' : 'un'} ${k > 1 ? w[3] : w[2]}`
    const prompt = 'Combien ? Touche ce que tu entends !'
    return {
      key: id(target), concept: id(target), answer: id(target), en, listen: true,
      prompt: `${prompt} <b lang="en">${en}</b>`, speech: prompt,
      reveal: `<b lang="en">${en}</b>`,
      translation: `Cherche ${said(target)}.`,
      kind: 'gs',
      choices: shuffle([target, ...others]).map((x) => ({ value: id(x), aria: said(x), label: x[1][4].repeat(x[0]) })),
      success: `${said(target)} !`,
      afterHtml: `<div class="text-center text-3xl font-bold"><span lang="en">${words}</span><br>${said(target)}</div>`,
    }
  },
}

export default [...themes.map(({ id, title, icon, tile, phrase, words, verb }) => ({
  id: `en-${id}`, world: 'anglais', title, icon, tile,
  skill: `Reconnaître à l’oreille dix mots anglais sur le thème « ${title} », puis les retrouver dans une phrase.`,
  intro: 'Écoute bien l’anglais !',
  levels: steps.length,
  levelInfo: steps.map(([size, count], i) => `${i < 8 ? 'Mots seuls' : 'Phrases'} · ${size} mots · ${count} choix`),
  makeQuestion(level, ctx) {
    const [size, count] = steps[level - 1]
    const pool = words.slice(0, size)
    const target = pickAvoiding(pool, ctx.recent, ([word]) => word)
    const [word, fr] = target
    const en = level < 9 ? word : phrase(word)
    const options = shuffle([target, ...sample(pool.filter((item) => item !== target), count - 1)])
    const prompt = 'Touche ce que tu entends !'
    return {
      key: word, concept: word, answer: word, en, listen: true,
      prompt: `${prompt} <b lang="en">${en}</b>`, speech: prompt,
      reveal: `<b lang="en">${en}</b>`,
      translation: verb ? `On va ${fr}.` : `Cherche ${fr}.`,
      kind: id === 'nombres' ? 'number' : 'emoji',
      choices: options.map(([value, aria, image]) => ({
        value, aria,
        label: id === 'couleurs'
          ? `<span class="inline-block size-[1em] rounded-full border-2 border-black/25" style="background:${image}"></span>`
          : image,
      })),
      success: verb ? `Oui, ${fr} !` : `${fr.startsWith('les ') ? 'Ce sont' : 'C’est'} ${fr} !`,
      afterHtml: `<div class="text-center text-3xl font-bold"><span lang="en">${word}</span><br>${fr}</div>`,
    }
  },
})), howMany]
