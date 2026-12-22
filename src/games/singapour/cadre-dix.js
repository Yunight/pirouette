import { numberChoices, pickAvoiding, rand, range } from '../../lib/utils.js'
import { tenFrame } from './visuels.js'

export default {
  id: 'cadre-dix',
  world: 'singapour',
  title: 'Le cadre à 10',
  icon: '🔴',
  tile: 'tile-sky',
  levels: 10,
  skill: 'Voir une quantité d’un coup d’œil grâce au cadre à 10, et connaître les compléments à 10.',
  levelInfo: [
    'Le cadre à 5 (de 1 à 5)',
    'Le cadre à 10 (de 3 à 10)',
    'Combien en manque-t-il pour faire 10 ?',
    'Deux cadres : de 11 à 20',
    'En un clin d’œil : le cadre se cache vite !',
    'Deux cadres en un clin d’œil (de 11 à 20)',
    'Combien en manque-t-il pour faire 20 ?',
    'Passer par 10 : 8 + 5 avec deux cadres',
    'Les amis de 10, sans le cadre : 7 + ? = 10',
    'Passer par 10 dans la tête : 9 + 4',
  ],
  intro: 'Voici le cadre à 10 : deux rangées de 5 cases.',

  makeQuestion(level, ctx) {
    if (level >= 8) return makeTen(level, ctx)
    const [min, max] = [[1, 5], [3, 10], [3, 9], [11, 20], [4, 10], [11, 20], [11, 19]][level - 1]
    const n = pickAvoiding(range(min, max), ctx.recent)
    const missing = level === 3 || level === 7
    const goal = level === 7 ? 20 : 10
    const answer = missing ? goal - n : n
    const twoFrames = level === 4 || level === 6 || level === 7
    const visual =
      level === 1
        ? tenFrame(n, 5)
        : twoFrames
          ? `<div class="frames">${tenFrame(10)}${tenFrame(n - 10, 10, 'blue')}</div>`
          : tenFrame(n)
    const flash = level === 5 || level === 6

    return {
      key: n,
      kind: 'number',
      prompt: missing ? `Combien de cases vides pour faire ${goal} ?` : flash ? 'Regarde vite : combien de jetons ?' : 'Combien de jetons ?',
      speech: missing
        ? level === 7
          ? 'Deux cadres pleins, ça fait 20. | Combien en manque-t-il pour faire 20 ?'
          : 'Il faut remplir le cadre. | Combien en manque-t-il pour faire 10 ?'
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
        ? `Oui ! ${n} et ${answer}, ça fait ${goal} !`
        : twoFrames
          ? `10 et ${n - 10}, ça fait ${n} !`
          : n > 5
            ? `Oui ! 5 et ${n - 5}, ça fait ${n} !`
            : `Oui, ${n > 1 ? `${n} jetons` : 'un jeton'} !`,
      afterHtml: flash ? `<div class="frame-zone">${visual}</div>` : undefined,

      // Niveaux 5 et 6 : on peut revoir le cadre un instant en le touchant.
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

// Niveaux 8 à 10 : « les amis de 10 » pour calculer, avec puis sans le cadre.
function makeTen(level, ctx) {
  if (level === 9) {
    const n = pickAvoiding(range(1, 9), ctx.recent)
    return {
      key: `ami${n}`,
      kind: 'number',
      prompt: `<b>${n} + ? = 10</b>`,
      speech: `${n}, plus combien, ça fait 10 ?`,
      again: `${n} plus combien, ça fait 10 ?`,
      visual: `<div class="calc"><div class="calc-eq calc-eq-big" aria-hidden="true"><span>${n}</span><i>+</i><b>?</b><i>=</i><span>10</span></div></div>`,
      choices: numberChoices(10 - n, 4, 1, 9, 2).map((v) => ({ value: v, label: String(v) })),
      answer: 10 - n,
      success: `${n} et ${10 - n} sont des amis : ensemble, ils font 10 !`,
    }
  }
  // Une addition qui passe 10 : 8 + 5, c'est 8 + 2 (pour faire 10), puis encore 3.
  let a
  let b
  let guard = 0
  do {
    a = rand(6, 9)
    b = rand(11 - a, 9)
  } while (guard++ < 30 && ctx.recent.includes(`${a}+${b}`))
  const fill = 10 - a
  const total = a + b
  return {
    key: `${a}+${b}`,
    kind: 'number',
    prompt: `Combien font <b>${a} + ${b}</b> ?`,
    speech:
      level === 8
        ? `Combien font | ${a} plus ${b} ? | Astuce : remplis d'abord le premier cadre !`
        : `Combien font | ${a} plus ${b} ? | Pense à faire 10 d'abord !`,
    again: `${a} plus ${b}.`,
    visual:
      level === 8
        ? `<div class="frame-zone"><div class="frames">${tenFrame(a)}${tenFrame(b, 10, 'blue')}</div></div>`
        : `<div class="calc"><div class="calc-eq calc-eq-big" aria-hidden="true"><span>${a}</span><i>+</i><span>${b}</span><i>=</i><b>?</b></div></div>`,
    choices: numberChoices(total, 4, 10, 18, 2).map((v) => ({ value: v, label: String(v) })),
    answer: total,
    success: `${a} et ${fill}, ça fait 10. Et encore ${b - fill}, ça fait ${total} !`,
  }
}
