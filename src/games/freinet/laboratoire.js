// Le petit laboratoire : on devine d'abord, puis on voit ce qui se passe (le tâtonnement expérimental de Freinet).
import { game, named } from '../gs/kit.js'
import { pick } from '../../lib/utils.js'

const EXPERIMENTS = {
  magnet: {
    prompt: 'Est-ce que l’aimant l’attire ?',
    answers: [['🧲', 'oui, ça colle'], ['✋', 'non, rien ne bouge']],
    items: [
      ['🔑', 'la clé en fer', 0], ['🪵', 'le morceau de bois', 1], ['🔩', 'la vis en fer', 0], ['🧽', 'l’éponge', 1], ['🔨', 'la tête du marteau en fer', 0], ['📄', 'la feuille de papier', 1],
      ['📎', 'le trombone en fer', 0], ['🪶', 'la plume', 1], ['🔗', 'la chaîne en fer', 0], ['🧦', 'la chaussette', 1], ['🪨', 'le caillou', 1], ['🖍️', 'le crayon en cire', 1],
    ],
  },
  light: {
    prompt: 'On éclaire avec une lampe. Est-ce que la lumière passe à travers ?',
    answers: [['🔦', 'oui, elle passe'], ['🧸‍🌑', 'non, ça fait une ombre']],
    items: [
      ['🪟', 'la vitre de la fenêtre', 0], ['📕', 'un gros livre', 1], ['🔍', 'le verre de la loupe', 0], ['🚪', 'la porte en bois', 1], ['🫙', 'le bocal en verre', 0], ['🧱', 'le mur en briques', 1],
      ['👓', 'des lunettes de vue', 0], ['🪨', 'le caillou', 1], ['🧊', 'le glaçon', 0], ['🎩', 'le chapeau noir', 1],
    ],
  },
  effect: {
    prompt: 'Que va-t-il se passer ?',
    answers: [['💧', 'ça fond'], ['💥', 'ça éclate'], ['🌱', 'ça pousse'], ['🔥', 'ça brûle'], ['🧊', 'ça gèle'], ['🌈', 'un arc-en-ciel apparaît']],
    items: [
      ['☀️', 'on laisse un glaçon au soleil', 0], ['🎈', 'on pique un ballon avec une aiguille', 1], ['🪴', 'on arrose une graine dans la terre', 2], ['🪵', 'on met une bûche dans la cheminée allumée', 3],
      ['❄️', 'on met de l’eau dans le congélateur', 4], ['🌦️', 'le soleil brille pendant la pluie', 5], ['🍫', 'on garde du chocolat longtemps dans sa main', 0], ['🫧', 'on touche une bulle de savon', 1],
      ['⛄', 'le bonhomme de neige reste au soleil', 0], ['🥶', 'une flaque d’eau passe une nuit très froide', 4],
    ],
  },
  mix: {
    prompt: 'On mélange deux peintures. Quelle couleur obtient-on ?',
    answers: [['🟢', 'du vert'], ['🟠', 'de l’orange'], ['🟣', 'du violet'], ['🌸‍⚪', 'du rose'], ['🩶', 'du gris']],
    items: [['🔵🟡', 'du bleu et du jaune', 0], ['🔴🟡', 'du rouge et du jaune', 1], ['🔵🔴', 'du bleu et du rouge', 2], ['🔴⚪', 'du rouge et du blanc', 3], ['⚫⚪', 'du noir et du blanc', 4]],
  },
}
const PLAN = [[['magnet'], 2, 6], [['magnet'], 2], [['light'], 2, 6], [['light'], 2], [['mix'], 2], [['mix'], 4], [['effect'], 2], [['effect'], 3], [['effect', 'mix'], 4], [['magnet', 'light', 'effect', 'mix'], 5]]

function experiment(l) {
  const [open, count, first] = PLAN[l - 1]
  const id = pick(open)
  const { prompt, answers, items } = EXPERIMENTS[id]
  const [icon, text, n] = pick(items.slice(0, first))
  const written = `${prompt} <b>${text[0].toUpperCase()}${text.slice(1)}</b>`
  const q = named({ key: id + ' ' + text, prompt: written, reveal: written, spoken: `${prompt} | ${text}`, image: icon, good: answers[n], bads: answers, count: Math.min(count, answers.length) })
  // L'expérience se fait sous les yeux de l'enfant.
  q.afterHtml = `<div class="gs-picture gs-large lab-result is-${id}-${n}"><span>${icon}</span><span>${answers[n][0]}</span></div>`
  return q
}

export default game('freinet', 'laboratoire', 'Le petit laboratoire', '🧪', 'mint', 'Deviner, essayer, vérifier : l’aimant, la lumière, les mélanges de couleurs, ce qui fond ou qui gèle.',
  ['L’aimant attire-t-il ?', 'L’aimant, plus d’objets', 'La lumière passe-t-elle ?', 'La lumière, plus d’objets', 'Mélanger deux couleurs, deux réponses', 'Mélanger deux couleurs, quatre réponses', 'Que va-t-il se passer ? Deux réponses', 'Que va-t-il se passer ? Trois réponses', 'Mélanges et surprises, quatre réponses', 'Toutes les expériences'], experiment)
