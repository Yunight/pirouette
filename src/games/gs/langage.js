import { game, quiz, sequence, picture } from './kit.js'
import { pick, sample, shuffle } from '../../lib/utils.js'

const families = [
  ['chat🐱', 'rat🐀', 'chocolat🍫', 'panda🐼', 'lama🦙'],
  ['bateau⛵', 'vélo🚲', 'chapeau🎩', 'cadeau🎁', 'château🏰', 'robot🤖'],
  ['lapin🐰', 'train🚂', 'pain🍞', 'sapin🎄', 'requin🦈', 'poussin🐥'],
  ['poisson🐟', 'maison🏠', 'ballon🎈', 'cochon🐷', 'mouton🐑', 'dragon🐉', 'papillon🦋'],
  ['souris🐭', 'lit🛏️', 'kiwi🥝', 'fourmi🐜', 'spaghetti🍝'],
  ['loup🐺', 'hibou🦉', 'chou🥬', 'bijou💍', 'kangourou🦘'],
  ['fusée🚀', 'bébé👶', 'clé🔑', 'café☕', 'dé🎲'],
  ['trompette🎺', 'raquette🏸', 'assiette🍽️', 'chaussette🧦'],
]
const split = (s) => s.match(/^(\p{L}+)(.*)$/u).slice(1)
const name = (s) => split(s)[0]
const label = (s) => `${split(s)[1]}<small>${name(s)}</small>`
const words = families.flat()

function rhyme(l) {
  const family = pick(families.slice(0, l + 2))
  const [target, good, other] = shuffle(family)
  const bad = words.filter((w) => !family.includes(w))
  const odd = l >= 7 && l <= 8
  const prompt = odd ? 'Qui ne rime pas avec ' : 'Qui rime avec '
  const q = quiz(
    target,
    prompt + name(target) + ' ?',
    picture(split(target)[1]),
    odd ? pick(bad) : good,
    odd ? [good, other] : bad,
    odd ? 3 : [2, 2, 3, 3, 4, 4, 3, 3, 4, 5][l - 1],
    label,
  )
  q.speech = q.prompt + ' | ' + q.choices.map((c) => name(c.value)).join(' | ')
  if (l >= 9) {
    q.visual = ''
    q.listen = true
    q.reveal = q.prompt
    q.prompt = odd ? 'Trouve l’intrus.' : 'Écoute la rime.'
  }
  q.again = 'Écoute la fin du mot | ' + name(target)
  q.success = name(target) + ' rime avec ' + name(good)
  q.concept = name(target)
  return q
}

const trains = [
  '🐰 LA PIN',
  '🚲 VÉ LO',
  '⛵ BA TEAU',
  '🎁 CA DEAU',
  '🌲 SA PIN',
  '🐼 PAN DA',
  '🎩 CHA PEAU',
  '🍫 CHO CO LAT',
  '🍍 A NA NAS',
  '🐘 É LÉ PHANT',
  '📷 CA MÉ RA',
  '🏍️ MO TO',
  '🤖 RO BOT',
  '🐑 MOU TON',
  '🏠 MAI SON',
  '🍋 CI TRON',
  '🚀 FU SÉE',
  '🐉 DRA GON',
  '🦘 KAN GOU ROU',
  '🦋 PA PI LLON',
  '🥦 BRO CO LI',
  '🐊 CRO CO DILE',
  '🦕 DI NO SAURE',
  '🥑 A VO CAT',
]
function train(l) {
  const [icon, ...parts] = pick(trains.filter((x) => x.split(' ').length === (l < 7 ? 3 : 4))).split(' ')
  const word = parts.join('')
  const extra = sample(
    ['RO', 'LI', 'BA', 'TA', 'PA', 'NO', 'SI'].filter((x) => !parts.includes(x)),
    [0, 1, 1, 1, 2, 3, 2, 2, 2, 3][l - 1],
  )
  const model = (l < 9 ? icon : '🚂') + (l < 4 ? ' ' + parts.join(' · ') : '')
  const q = sequence(word, 'Forme le mot ' + word.toLowerCase(), model, parts, extra, l === 7 ? 1 : 0, (x) =>
    x.toLowerCase(),
  )
  return { ...q, success: word.toLowerCase(), concept: word }
}

// Les listes suivent les sons entendus, indépendamment de l’orthographe.
const sounds = [
  ['a', 'chat rat chocolat panda bateau cadeau chapeau lapin sapin ballon lama château dragon papillon café raquette assiette spaghetti poisson'],
  ['i', 'souris lit kiwi fourmi bijou hibou papillon spaghetti'],
  ['ou', 'loup hibou chou bijou souris fourmi poussin mouton kangourou'],
  ['on', 'poisson maison ballon cochon mouton dragon papillon trompette'],
  ['in', 'lapin train pain sapin requin poussin'],
  ['ch', 'chat chocolat chapeau cochon chou château chaussette'],
  ['l', 'lit loup lapin chocolat vélo ballon lama clé'],
]
function detective(l) {
  const [sound, list] = pick(sounds.slice(0, Math.min(7, l + 1)))
  const has = (w) => list.split(' ').includes(name(w))
  const yes = sample(words.filter(has), Math.min(3, 1 + Math.floor(l / 4)))
  const options = shuffle([
    ...yes,
    ...sample(
      words.filter((w) => !has(w)),
      1 + Math.floor(l / 3),
    ),
  ])
  const prompt = 'Trouve le son « ' + sound + ' » dans ' + yes.length + (yes.length === 1 ? ' mot.' : ' mots.')
  return {
    type: 'custom',
    key: sound + yes.join(),
    concept: sound,
    prompt,
    speech:
      'Écoute le son dans ' +
      name(words.find(has)) +
      ' | ' +
      sound +
      '. ' +
      prompt +
      ' | ' +
      options.map(name).join(' | '),
    visual: `<b class="big-letter big-word">${sound}</b>`,
    mount({ choices }, api) {
      choices.innerHTML = `<div class="gs-row seq-cards gs-cards">${options.map((w) => `<button class="seq-card">${label(w)}</button>`).join('')}</div>`
      let left = yes.length
      choices.querySelectorAll('button').forEach(
        (b, i) =>
          (b.onclick = () => {
            if (api.locked() || b.disabled) return
            const w = options[i]
            if (!has(w)) return api.wrong(b, 'Écoute encore | ' + name(w) + ' | Cherche le son ' + sound)
            b.disabled = true
            b.classList.add('is-correct')
            if (--left === 0) api.correct(b)
            else api.say(name(w) + ' | Encore !')
          }),
      )
    },
  }
}

export default [
  game(
    'lettres',
    'rimes',
    'Maisons des rimes',
    '🏠',
    'pink',
    'Comparer les sons à la fin des mots.',
    ['Deux images', 'Trois images', 'Quatre images', 'Trouver l’intrus', 'Rimes mélangées'],
    rhyme,
  ),
  game(
    'lettres',
    'train-sons',
    'Train des syllabes',
    '🚂',
    'sky',
    'Assembler les syllabes d’un mot entendu.',
    ['Avec un modèle', 'Un intrus', 'Sans modèle', 'Trois syllabes', 'Sans image'],
    train,
  ),
  game(
    'lettres',
    'detective',
    'Détective des sons',
    '🔎',
    'mint',
    'Repérer un son dans plusieurs mots.',
    ['Voyelles', 'Sons complexes', 'Plusieurs réponses', 'Consonnes', 'Trois réponses'],
    detective,
  ),
]
