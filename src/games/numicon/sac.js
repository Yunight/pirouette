import { numberChoices, pick, pickAvoiding, range, sample, shuffle } from '../../lib/utils.js'
import { plate } from './kit.js'

// Le sac à toucher : une plaque sort du sac, toute grise. Sans sa couleur, on la reconnaît
// à sa forme : même tournée, même sans les trous, même cachée très vite.

const numbers = (answer, count, min, max) => numberChoices(answer, count, min, max, 2).map((v) => ({ value: v, label: String(v) }))
const TURNS = [90, 180, 270]

const bag = (inside, flash = false) =>
  `<div class="np-zone np-bag ${flash ? 'frame-flash' : ''}" ${flash ? 'data-flash' : ''}>
    <span class="np-bag-art" aria-hidden="true">👝‍🎁</span>${inside}${flash ? '<p class="frame-again">👀 Touche pour revoir</p>' : ''}
  </div>`

export default {
  id: 'sac-a-toucher',
  world: 'numicon',
  title: 'Le sac à toucher',
  icon: '👝‍🎁',
  tile: 'tile-violet',
  levels: 10,
  skill: 'Reconnaître une forme et le nombre qu’elle représente sans l’aide de la couleur, même tournée ou sans les trous.',
  levelInfo: [
    'La plaque grise, de 1 à 5',
    'La plaque grise, de 1 à 10',
    'La plaque grise est tournée',
    'Retrouve la plaque de couleur',
    'En un clin d’œil, tournée',
    'Sans les trous : juste la forme',
    'Sans les trous, et tournée',
    'Quelle forme pour ce nombre ?',
    'Deux plaques grises collées',
    'Deux formes sans trous : combien en tout ?',
  ],
  intro: 'Une plaque sort du sac à toucher. Elle est toute grise !',

  makeQuestion(level, ctx) {
    if (level === 9 || level === 10) {
      let a
      let b
      let guard = 0
      do {
        a = pick(range(1, 8))
        b = pick(range(1, 10 - a))
      } while (guard++ < 30 && ctx.recent.includes(`${a}+${b}`))
      const holes = level === 9
      return {
        key: `${a}+${b}`,
        kind: 'number',
        prompt: 'Combien en tout, avec ces deux plaques ?',
        speech: holes ? 'Deux plaques grises sont collées. | Combien de trous en tout ?' : 'Deux formes, sans les trous. | Combien en tout ?',
        again: 'Combien en tout ?',
        visual: bag(`<div class="np-zone-row">${plate([a, b], { grey: true, holes })}</div>`),
        afterHtml: `<div class="np-zone np-zone-row">${plate(a)}${plate(b)}</div>`,
        choices: numbers(a + b, 4, 2, 10),
        answer: a + b,
        success: `${a} et ${b}, ça fait ${a + b} !`,
      }
    }

    const n = pickAvoiding(range(level === 1 ? 1 : 2, level === 1 ? 5 : 10), ctx.recent)

    if (level === 4) {
      return {
        key: n,
        kind: 'np',
        prompt: 'Quelle plaque de couleur a la même forme ?',
        speech: 'Voici une plaque grise. | Quelle plaque de couleur a la même forme ?',
        again: 'La même forme.',
        visual: bag(plate(n, { grey: true, cls: 'np-big' })),
        choices: shuffle([n, ...sample(numberChoices(n, 4, 1, 10, 2).filter((v) => v !== n), 2)]).map((v) => ({
          value: v,
          label: plate(v, { turn: pick([0, 180]) }),
          aria: `La plaque de ${v}`,
        })),
        answer: n,
        success: `C'est la plaque de ${n} !`,
      }
    }

    if (level === 8) {
      return {
        key: n,
        kind: 'np',
        prompt: `Quelle forme est celle de <b class="text-primary">${n}</b> ?`,
        speech: `Quelle forme est celle de | ${n} ?`,
        again: `La forme de | ${n}.`,
        visual: '',
        choices: shuffle([n, ...sample(numberChoices(n, 4, 1, 10, 2).filter((v) => v !== n), 3)]).map((v) => ({
          value: v,
          label: plate(v, { grey: true, holes: false }),
          aria: `Une forme`,
        })),
        answer: n,
        success: `Oui, c'est la forme de ${n} !`,
      }
    }

    const turn = [3, 5, 7].includes(level) ? pick(TURNS) : 0
    const holes = level < 6
    const flash = level === 5
    return {
      key: n,
      kind: 'number',
      prompt: holes ? 'Quelle plaque est sortie du sac ?' : 'Quelle plaque a cette forme ?',
      speech: flash
        ? 'Regarde vite ! | Quelle plaque est sortie du sac ?'
        : holes
          ? turn
            ? 'La plaque est tournée. | Quelle plaque est-ce ?'
            : 'Quelle plaque est sortie du sac ?'
          : 'Il n’y a plus les trous : regarde bien la forme. | Quelle plaque est-ce ?',
      again: 'Quelle plaque est-ce ?',
      visual: bag(plate(n, { grey: true, holes, turn, cls: 'np-big flash-target' }), flash),
      afterHtml: `<div class="np-zone">${plate(n, { cls: 'np-big' })}</div>`,
      choices: numbers(n, level === 1 ? 3 : 4, 1, level === 1 ? 5 : 10),
      answer: n,
      success: `C'est la plaque de ${n} !`,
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
