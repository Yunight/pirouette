import { numberChoices, pickAvoiding, range, shuffle } from '../../lib/utils.js'

// Les barres numériques de Montessori : des barres rouges et bleues, de 1 à 10 segments.
// On voit la longueur d'un nombre, et que deux barres mises bout à bout en font une plus grande.

/** Une barre de n segments, rouge et bleue en alternance. */
export const rod = (n, cls = '') =>
  `<span class="rod ${cls}" style="--n:${n}" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i % 2 ? 'rod-blue' : 'rod-red'}"></i>`).join('')}</span>`

/** Des longueurs proches, pour que la bonne barre ne se voie pas tout de suite. */
function rodChoices(answer, count, max) {
  return numberChoices(answer, count, 1, max, 3)
}

export default {
  id: 'barres-numeriques',
  world: 'montessori',
  title: 'Les barres rouges et bleues',
  icon: '📏',
  tile: 'tile-coral',
  levels: 5,
  skill: 'Associer un nombre à une longueur, comparer des longueurs et composer 10 (barres numériques de Montessori).',
  levelInfo: [
    'Trouver la barre de 1 à 3',
    'Trouver la barre de 1 à 5',
    'Trouver la barre de 1 à 10',
    'Compter les segments d’une barre',
    'Deux barres bout à bout pour faire 10',
  ],
  intro: 'Voici les barres rouges et bleues. Chaque morceau compte pour un.',

  makeQuestion(level, ctx) {
    const max = [3, 5, 10, 10, 9][level - 1]
    const n = pickAvoiding(range(level === 4 ? 3 : 1, max), ctx.recent)

    if (level === 4) {
      return {
        key: n,
        kind: 'number',
        prompt: 'Combien de morceaux dans cette barre ?',
        speech: 'Compte les morceaux rouges et bleus. | Combien y en a-t-il ?',
        again: 'Combien de morceaux ?',
        visual: `<div class="rod-zone">${rod(n, 'rod-big')}</div>`,
        choices: numberChoices(n, 4, 1, 10, 2).map((v) => ({ value: v, label: String(v) })),
        answer: n,
        success: `Oui, c'est la barre de ${n} !`,
      }
    }

    if (level === 5) {
      const answer = 10 - n
      return {
        key: n,
        kind: 'rod',
        prompt: `Quelle barre ajouter pour faire 10 ?`,
        speech: `Voici la barre de ${n}. | Quelle barre faut-il mettre au bout, pour faire 10 ?`,
        again: `Il faut faire 10.`,
        visual: `<div class="rod-zone">
            <div class="rod-ten">${rod(10, 'rod-ghost')}</div>
            <div class="rod-ten">${rod(n)}<span class="rod-slot" style="--n:${answer}">?</span></div>
          </div>`,
        afterHtml: `<div class="rod-zone"><div class="rod-ten">${rod(10, 'rod-ghost')}</div><div class="rod-ten">${rod(n)}${rod(answer, 'rod-new')}</div></div>`,
        choices: rodChoices(answer, 3, 9).map((v) => ({ value: v, label: rod(v), aria: `La barre de ${v}` })),
        answer,
        success: `${n} et ${answer}, ça fait 10 !`,
      }
    }

    return {
      key: n,
      kind: 'rod',
      prompt: `Touche la barre de <b class="text-primary">${n}</b>`,
      speech: `Touche la barre de | ${n}.`,
      again: `La barre de | ${n}.`,
      visual: '',
      choices: shuffle(rodChoices(n, 3, max)).map((v) => ({ value: v, label: rod(v), aria: `La barre de ${v}` })),
      answer: n,
      success: `Oui ! La barre de ${n} a ${n} morceau${n > 1 ? 'x' : ''}.`,
    }
  },
}
