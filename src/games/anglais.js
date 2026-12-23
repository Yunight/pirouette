import { pickAvoiding, sample, shuffle } from '../lib/utils.js'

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
]

// Vocabulaire cumulé, puis nombre de réponses proposées.
const steps = [[3, 2], [4, 3], [5, 3], [6, 3], [7, 4], [8, 4], [9, 4], [10, 4], [10, 3], [10, 4]]

export default themes.map(({ id, title, icon, tile, phrase, words }) => ({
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
      translation: `Cherche ${fr}.`,
      kind: id === 'nombres' ? 'number' : 'emoji',
      choices: options.map(([value, aria, image]) => ({
        value, aria,
        label: id === 'couleurs'
          ? `<span class="inline-block size-[1em] rounded-full border-2 border-black/25" style="background:${image}"></span>`
          : image,
      })),
      success: `C’est ${fr} !`,
      afterHtml: `<div class="text-center text-3xl font-bold"><span lang="en">${word}</span><br>${fr}</div>`,
    }
  },
}))
