import { numberChoices, pickAvoiding, range, sample, shuffle } from '../../lib/utils.js'
import { plate, plateChoice } from './kit.js'

// Les plaques à trous : reconnaître un nombre à sa forme, sans compter un par un,
// puis comparer (« un trou de plus ») et aller au-delà de 10 avec la plaque de 10.

const numbers = (answer, count, min, max) => numberChoices(answer, count, min, max, 2).map((v) => ({ value: v, label: String(v) }))

export default {
  id: 'plaques',
  world: 'numicon',
  title: 'Les plaques à trous',
  icon: '🟠',
  tile: 'tile-sun',
  levels: 10,
  skill: 'Reconnaître une quantité jusqu’à 10 à sa forme (les trous vont par deux), comparer, un de plus, un de moins, puis jusqu’à 30.',
  levelInfo: [
    'Combien de trous ? (de 1 à 5)',
    'Combien de trous ? (de 1 à 10)',
    'Touche la plaque de…',
    'En un clin d’œil : la plaque se cache vite !',
    'Laquelle a le plus de trous ?',
    'La plaque qui a un trou de plus',
    'La plaque qui a un trou de moins',
    'Trois plaques : la plus petite ?',
    'La plaque de 10 et une autre : de 11 à 19',
    'Deux plaques de 10 et une autre : jusqu’à 30',
  ],
  intro: 'Chaque nombre a sa plaque. Les trous vont par deux !',

  makeQuestion(level, ctx) {
    if (level === 5 || level === 8) {
      const ns = sample(range(1, 10), level === 5 ? 2 : 3)
      const most = level === 5
      const answer = most ? Math.max(...ns) : Math.min(...ns)
      return {
        key: ns.join('-'),
        kind: 'np',
        prompt: most ? 'Quelle plaque a <b>le plus</b> de trous ?' : 'Quelle plaque a <b>le moins</b> de trous ?',
        speech: most ? 'Quelle plaque a | le plus de trous ?' : 'Quelle plaque a | le moins de trous ?',
        visual: '',
        choices: ns.map((n) => plateChoice(n)),
        answer,
        success: `Oui, la plaque de ${answer} a ${most ? 'le plus' : 'le moins'} de trous !`,
      }
    }

    if (level === 6 || level === 7) {
      const more = level === 6
      const n = pickAvoiding(more ? range(1, 9) : range(2, 10), ctx.recent)
      const answer = more ? n + 1 : n - 1
      const others = [n, more ? n + 2 : n - 2, more ? n - 1 : n + 1].filter((v) => v >= 1 && v <= 10)
      return {
        key: n,
        kind: 'np',
        prompt: `Quelle plaque a <b>un trou ${more ? 'de plus' : 'de moins'}</b> ?`,
        speech: `Voici la plaque de ${n}. | Quelle plaque a un trou ${more ? 'de plus' : 'de moins'} ?`,
        again: `Un trou ${more ? 'de plus' : 'de moins'}.`,
        visual: `<div class="np-zone">${plate(n, { cls: 'np-big' })}</div>`,
        choices: shuffle([answer, ...sample(others, 2)]).map((v) => plateChoice(v)),
        answer,
        success: `${n}, et ${more ? 'encore un' : 'un de moins'}, ça fait ${answer} !`,
      }
    }

    if (level >= 9) {
      const tens = level === 9 ? 1 : 2
      const n = pickAvoiding(range(1, 9), ctx.recent)
      const total = tens * 10 + n
      return {
        key: n,
        kind: 'number',
        prompt: 'Combien de trous en tout ?',
        speech: tens === 1 ? 'Voici la plaque de 10, et une autre plaque. | Combien de trous en tout ?' : 'Deux plaques de 10, et une autre plaque. | Combien de trous en tout ?',
        again: 'Combien de trous en tout ?',
        visual: `<div class="np-zone np-zone-row">${Array.from({ length: tens }, () => plate(10)).join('')}${plate(n)}</div>`,
        choices: numbers(total, 4, tens * 10 + 1, tens * 10 + 9),
        answer: total,
        success: `${tens === 1 ? '10' : '10 et 10, ça fait 20,'} et ${n}, ça fait ${total} !`,
      }
    }

    const max = level === 1 ? 5 : 10
    const n = pickAvoiding(range(1, max), ctx.recent)

    if (level === 3) {
      return {
        key: n,
        kind: 'np',
        prompt: `Touche la plaque de <b class="text-primary">${n}</b>`,
        speech: `Touche la plaque de | ${n}.`,
        again: `La plaque de | ${n}.`,
        visual: '',
        choices: numberChoices(n, 3, 1, 10, 2).map((v) => plateChoice(v)),
        answer: n,
        success: n % 2 ? `Oui ! La plaque de ${n} : un trou est tout seul, il dépasse.` : `Oui ! La plaque de ${n} : tous les trous vont par deux.`,
      }
    }

    const flash = level === 4
    return {
      key: n,
      kind: 'number',
      prompt: flash ? 'Regarde vite : combien de trous ?' : 'Combien de trous dans la plaque ?',
      speech: flash ? 'Regarde vite ! | Combien de trous ?' : 'Combien de trous dans cette plaque ?',
      again: 'Combien de trous ?',
      visual: `<div class="np-zone ${flash ? 'frame-flash' : ''}" ${flash ? 'data-flash' : ''}>${plate(n, { cls: 'np-big flash-target' })}${flash ? '<p class="frame-again">👀 Touche pour revoir</p>' : ''}</div>`,
      afterHtml: flash ? `<div class="np-zone">${plate(n, { cls: 'np-big' })}</div>` : undefined,
      choices: numbers(n, level === 1 ? 3 : 4, 1, max),
      answer: n,
      success: n > 1 ? `Oui, ${n} trous ! ${Math.floor(n / 2) > 1 ? `${Math.floor(n / 2)} paires` : 'Une paire'}${n % 2 ? ', et un tout seul' : ''}.` : 'Oui, un seul trou !',
      onMount(zones) {
        const zone = zones.visual.querySelector('[data-flash]')
        zone?.addEventListener('click', () => {
          zone.classList.remove('frame-flash')
          void zone.offsetWidth
          zone.classList.add('frame-flash')
        })
      },
    }
  },
}
