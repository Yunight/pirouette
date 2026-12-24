// Toutes les phrases que disent les jeux, tirées au sort toujours de la même façon.
import { ZH_COLORS, ZH_HELLO, zhNumber } from '../../src/data/chinese.js'
import { LETTER_NAMES } from '../../src/data/letters.js'
import { BASKET_OBJECTS } from '../../src/data/objects.js'
import { EN_HELLO } from '../../src/games/anglais.js'
import { GAMES, GAMES_BY_ID } from '../../src/games/index.js'
import { clipKey } from '../../src/lib/clip-plan.js'
import { hint } from '../../src/lib/hints.js'
import { cleanForSpeech, splitPauses } from '../../src/lib/speech-text.js'

const DRAWS = 1200

const nouns = BASKET_OBJECTS.flatMap((o) => [o.s, o.p])
/** Ce que les jeux d'un monde disent pendant une question, quand l'enfant touche ou se trompe. */
const DURING = {
  lettres: ['Encore !', 'Écoute encore', 'Cherche le son', 'Tu as choisi', 'Cherche', 'Pars du point vert et suis la ligne.', 'Suis le chemin', 'Suis les pointillés', 'À toi, sans modèle'],
  monde: ['Tu as choisi', 'Cherche', 'Ici, c’est', 'Cherche ce qui finit le plus vite.'],
  logique: [
    'Ce dessin est déjà dans la ligne, la colonne ou le carré.',
    'Regarde les couleurs qui s’allument.', 'On réécoute depuis le début.', 'Essaie un autre panier.', 'Tu as trouvé',
    'Compare les deux dessins à la même place.', 'Cherche la même forme dans le même sens.', 'Compare la hauteur de chaque tour.',
    'Touche ▶ pour faire avancer le robot.', 'Essaie une flèche qui va vers l’étoile.', 'Enlève une flèche ou change le chemin.', 'Regarde cette case.',
  ],
  nombres: [
    'Cherche le plus grand de ceux qui restent.', 'Cherche le plus petit de ceux qui restent.',
    ...Array.from({ length: 31 }, (_, n) => `${n}`), ...nouns, 'une', 'zéro',
    'Il en manque.', 'Il y en a trop.', 'Compte les euros.', 'Vérifie les', 'Regarde cette case.',
    'Le panier est vide !', 'Mets', 'Tu as mis', "C'est trop !", 'Il en faut', 'Enlèves-en.', 'Ajoutes-en !', 'Il n’en reste plus !',
    'Même nombre pour tous ?', 'Touche « Vérifier ».', 'Touche un ami pour lui en donner un de plus.',
  ],
  freinet: [
    'Touche l’image qui vient ensuite.', "Cette image n'est pas de l'histoire !", "Ce n'est pas le début.", "Qu'est-ce qui se passe en premier ?",
    'Pas encore !', "Qu'est-ce qui se passe après :", 'Pas', 'Écoute :', 'Touche le mot pour le revoir !', "Ce n'est pas", 'Regarde la lettre suivante du modèle.',
    ...Object.values(LETTER_NAMES),
    'Attention, la taille peut tromper !', 'Pose-les sur la balance.', 'Ce n’est pas celle-là.', 'Pèse-les sur la balance pour voir !',
    'Ce n’est pas la plus légère.', 'Pèse-les pour voir !', 'Pas encore celle-là !', 'Pèse-la avec les autres.',
  ],
  montessori: ['Encore un petit bout !', 'Remplis bien tout le gris.', 'Oups !', 'Reste bien sur la lettre.', 'On recommence !', 'Cherche la plus foncée de celles qui restent.', 'Cherche la plus claire de celles qui restent.'],
  singapour: ['Il en manque.', 'Il y en a trop.'],
  cuisenaire: ['Pas encore celle-là !', 'Cherche la plus longue de celles qui restent.', 'Cherche la plus courte de celles qui restent.'],
}

/** Tire les questions d'un jeu, toujours les mêmes, et les donne une à une à visit(q). */
function drawQuestions(id, visit) {
  const game = GAMES_BY_ID[id]
  const random = Math.random
  let seed = 7
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  try {
    for (let level = 1; level <= game.levels; level++) {
      let recent = []
      for (let n = 0; n < DRAWS; n++) {
        const q = game.makeQuestion(level, { recent })
        recent = [...recent, q.key ?? q.answer].slice(-4)
        visit(q)
      }
    }
  } finally {
    Math.random = random
  }
}

/** Les phrases d'un jeu, déjà coupées à leurs silences : [['Quel mot rime avec', 'chat ?'], …]. */
export function gamePhrases(id) {
  const phrases = new Map()
  drawQuestions(id, (q) => {
    for (const text of [q.speech ?? q.prompt, q.translation, q.success, q.again, hint(id, q), ...(q.names ?? [])]) {
      if (typeof text === 'string' && !phrases.has(text)) phrases.set(text, splitPauses(text).map(cleanForSpeech))
    }
  })
  return [...phrases.values()].filter((parts) => parts.some((p) => /[\p{L}\d]/u.test(p)))
}

/** Tout ce qui se dit en anglais (« en ») ou en chinois (« zh ») : les questions tirées au sort, et les autres écrans. */
export function foreignPhrases(lang) {
  const texts = new Set(
    lang === 'en' ? [EN_HELLO] : [ZH_HELLO, ...ZH_COLORS, ...Array.from({ length: 99 }, (_, i) => zhNumber(i + 1))].map((x) => x.zh),
  )
  for (const g of GAMES.filter((g) => g.world === (lang === 'en' ? 'anglais' : 'chinois') && g.makeQuestion)) {
    drawQuestions(g.id, (q) => [q[lang], q[`${lang}After`]].forEach((x) => x && texts.add(x.zh ?? x)))
  }
  return [...texts].map((text) => splitPauses(text).map(cleanForSpeech))
}

/** Toutes les phrases d'un monde, sauf celles des jeux de skip. */
export const worldPhrases = (world, skip = []) => [
  ...GAMES.filter((g) => g.world === world && g.makeQuestion && !skip.includes(g.id)).flatMap((g) => gamePhrases(g.id)),
  ...(DURING[world] ?? []).map((text) => [cleanForSpeech(text)]),
]

const COLOR = '(?:blanche|rouge|vert clair|rose|jaune|vert foncé|noire|marron|bleue|orange|verte|violette)'
const CHILD = '(?:Adam|Emma|Hugo|Inès|Lina|Léo|Zoé|Tom|Noah|Jade|Malo|Nina|chacun)'
// Des débuts de phrase qui reviennent avec beaucoup de fins : enregistrés à part.
const HEADS = [
  'qui rime avec', 'qui ne rime pas avec',
  'tu as imprimé (?:le mot|la syllabe)', 'cherche la lettre', "c'est (?:la lettre|le chiffre|le nombre)", 'comme dans',
  '(?:forme|regarde bien|voici) le mot', 'trouve le dessin du mot', "touche dans l'ordre", "cherche d'abord",
  'combien de \\S+', 'il y a aussi', "(?:la |l')" + COLOR + '(?: est| et)', "voici (?:la |l')" + COLOR + ' et',
  CHILD + ' a', "(?:c'est )?la boule " + COLOR + '(?: est)?', 'il faut faire', 'écris',
].map((head) => new RegExp(`^(${head}) (.+)$`, 'iu'))
// Ceux-là seulement quand la fin existe déjà seule : « Trouve | un sablier ».
const SHORT_HEADS = /^(c'est|trouve|dans|puis|et|et encore|touche|voici|ce sont) (.+)$/iu

/** Coupe « Il y a 3 pommes. » autour des nombres, et après les débuts qui reviennent. */
function split(text, alone) {
  const straight = text.replace(/’/g, "'").replace(/[«»]\s*/g, '').trim()
  if (/\d/.test(straight) && !/^\d+[^\p{L}\d]*$/u.test(straight)) {
    return straight.split(/(\d+)/).map((p) => p.trim()).filter((p) => /[\p{L}\d]/u.test(p)).flatMap((p) => split(p, alone))
  }
  const rhyme = /^(\S+) (rime avec) (\S+.*)$/iu.exec(straight)
  if (rhyme && rhyme[1].toLowerCase() !== 'qui') return rhyme.slice(1)
  for (const head of HEADS) {
    const [, start, rest] = head.exec(straight) ?? []
    if (start && /[\p{L}\d]/u.test(rest)) return [...split(`${start}…`, alone), ...split(rest, alone)]
  }
  const [, start, rest] = SHORT_HEADS.exec(straight) ?? []
  if (start && alone.has(clipKey(rest))) return [`${start}…`, ...split(rest, alone)]
  return [straight]
}

/** Les morceaux, chacun une seule fois, qui suffisent à dire les phrases : Map(clé → texte à lire). */
export function cutPhrases(phrases) {
  const texts = new Set(phrases.flat().flatMap((part) => part.split(/(?<=[.!?…:;,])\s+/)).filter((p) => /[\p{L}\d]/u.test(p)))
  const alone = new Set([...texts].map(clipKey))
  const pieces = new Map()
  for (const text of texts) {
    for (const piece of split(text, alone)) {
      const key = clipKey(piece)
      if (!pieces.has(key)) pieces.set(key, piece)
    }
  }
  return pieces
}
