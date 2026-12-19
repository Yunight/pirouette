import { numberChoices, pickAvoiding, range } from '../../lib/utils.js'
import { tenFrame } from './visuels.js'

export default {
  id: 'cadre-dix',
  world: 'singapour',
  title: 'Le cadre à 10',
  icon: '🔴',
  tile: 'tile-sky',
  levels: 5,
  skill: 'Voir une quantité d’un coup d’œil grâce au cadre à 10, et connaître les compléments à 10.',
  levelInfo: [
    'Le cadre à 5 (de 1 à 5)',
    'Le cadre à 10 (de 3 à 10)',
    'Combien en manque-t-il pour faire 10 ?',
    'Deux cadres : de 11 à 20',
    'En un clin d’œil : le cadre se cache vite !',
  ],
  intro: 'Voici le cadre à 10 : deux rangées de 5 cases.',

  makeQuestion(level, ctx) {
    const [min, max] = [[1, 5], [3, 10], [3, 9], [11, 20], [4, 10]][level - 1]
    const n = pickAvoiding(range(min, max), ctx.recent)
    const missing = level === 3
    const answer = missing ? 10 - n : n
    const visual =
      level === 1
        ? tenFrame(n, 5)
        : level === 4
          ? `<div class="frames">${tenFrame(10)}${tenFrame(n - 10, 10, 'blue')}</div>`
          : tenFrame(n)
    const flash = level === 5

    return {
      key: n,
      kind: 'number',
      prompt: missing ? 'Combien de cases vides pour faire 10 ?' : flash ? 'Regarde vite : combien de jetons ?' : 'Combien de jetons ?',
      speech: missing
        ? 'Il faut remplir le cadre. | Combien en manque-t-il pour faire 10 ?'
        : flash
          ? 'Regarde vite ! | Combien de jetons ?'
          : level === 4
            ? 'Un cadre plein, ça fait 10. | Combien de jetons en tout ?'
            : 'Regarde le cadre. | Combien de jetons ?',
      again: missing ? 'Combien de cases vides ?' : 'Combien de jetons ?',
      visual: `<div class="frame-zone ${flash ? 'frame-flash' : ''}" ${flash ? 'data-flash' : ''}>${visual}${flash ? '<p class="frame-again">👀 Touche pour revoir</p>' : ''}</div>`,
      choices: numberChoices(answer, level >= 4 ? 4 : 3, missing ? 1 : min, missing ? 9 : max, 2).map((v) => ({ value: v, label: String(v) })),
      answer,
      success: missing
        ? `Oui ! ${n} et ${answer}, ça fait 10 !`
        : level === 4
          ? `10 et ${n - 10}, ça fait ${n} !`
          : n > 5
            ? `Oui ! 5 et ${n - 5}, ça fait ${n} !`
            : `Oui, ${n > 1 ? `${n} jetons` : 'un jeton'} !`,
      afterHtml: flash ? `<div class="frame-zone">${visual}</div>` : undefined,

      // Niveau 5 : on peut revoir le cadre un instant en le touchant.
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
