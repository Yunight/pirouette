import { nb, numberChoices, pickAvoiding, range, sample } from '../../lib/utils.js'

// Les perles dorées de Montessori : une perle pour l'unité, une barrette de 10 perles pour la dizaine.
// Puis les cartes des nombres : 20 et 5, posées l'une sur l'autre, ça fait 25.

/** Des barrettes de dix et des perles seules. */
export function beads(n) {
  const tens = Math.floor(n / 10)
  const units = n % 10
  return `<div class="beads" role="img" aria-label="${tens} barrette${tens > 1 ? 's' : ''} de dix et ${units} perle${units > 1 ? 's' : ''}">
    ${Array.from({ length: tens }, () => `<span class="bead-ten">${'<i></i>'.repeat(10)}</span>`).join('')}
    ${units ? `<span class="bead-units">${'<i></i>'.repeat(units)}</span>` : ''}
  </div>`
}

/** Les cartes des nombres : la carte des dizaines, et celle des unités posée dessus. */
const cards = (n) => {
  const tens = Math.floor(n / 10) * 10
  const units = n % 10
  return `<div class="num-cards" aria-hidden="true"><span class="num-card card-ten">${tens}</span>${units ? `<span class="num-card card-unit">${units}</span>` : ''}</div>`
}

export default {
  id: 'perles',
  world: 'montessori',
  title: 'Les perles dorées',
  icon: '📿',
  tile: 'tile-sun',
  levels: 10,
  skill: 'Comprendre les dizaines et les unités jusqu’à 99 avec les perles dorées et les cartes des nombres de Montessori.',
  levelInfo: [
    'Des perles seules (de 1 à 9)',
    'Une barrette de dix et des perles (de 10 à 19)',
    'Jusqu’à 30',
    'Montre le nombre : quelles perles ?',
    'Les cartes : 20 et 5, ça fait… ?',
    'Jusqu’à 50',
    'Montre le nombre jusqu’à 50',
    'Les cartes jusqu’à 99',
    'Jusqu’à 99 avec les perles',
    'Dans 47, combien de barrettes ? combien de perles seules ?',
  ],
  intro: 'Une barrette, c’est dix perles collées ensemble.',

  makeQuestion(level, ctx) {
    const [min, max] = [[1, 9], [10, 19], [11, 30], [11, 30], [11, 30], [21, 50], [21, 50], [31, 99], [41, 99], [21, 99]][level - 1]
    const n = pickAvoiding(range(min, max), ctx.recent)
    const tens = Math.floor(n / 10)
    const units = n % 10
    const told = tens ? `${tens === 1 ? 'Une barrette de dix' : `${tens} barrettes de dix`}${units ? `, et ${units === 1 ? 'une perle' : `${units} perles`}` : ''}, ça fait ${n} !` : `Oui, ${n > 1 ? `${n} perles` : 'une perle'} !`

    if (level === 10) {
      // On décompose : les barrettes (les dizaines) ou les perles seules (les unités).
      const askTens = Math.random() < 0.5 || units === 0
      const answer = askTens ? tens : units
      const perles = (k) => (k === 1 ? 'une perle' : `${k} perles`)
      return {
        key: n,
        kind: 'number',
        prompt: askTens ? `Pour faire <b>${n}</b>, combien de barrettes de dix ?` : `Pour faire <b>${n}</b>, combien de perles seules ?`,
        speech: askTens ? `Pour faire | ${n}, | combien de barrettes de dix faut-il ?` : `Pour faire | ${n}, | combien de perles seules faut-il ?`,
        again: askTens ? 'Combien de barrettes ?' : 'Combien de perles seules ?',
        visual: `<div class="bead-zone"><span class="num-card card-full">${n}</span></div>`,
        afterHtml: `<div class="bead-zone">${beads(n)}<span class="num-card card-full">${n}</span></div>`,
        choices: numberChoices(answer, 4, askTens ? 1 : 0, 9, 2).map((v) => ({ value: v, label: String(v) })),
        answer,
        success: `${n}, c'est ${tens === 1 ? 'une barrette' : `${tens} barrettes`} de dix${units ? ` et ${perles(units)}` : ''} !`,
      }
    }

    if (level === 4 || level === 7) {
      // Les autres images : on échange dizaines et unités, ou on se trompe d'une barrette.
      const near = [n + 10, n - 10, n + 1, n - 1, units * 10 + tens].filter((v) => v !== n && v >= 1 && v <= (level === 7 ? 59 : 39))
      const others = sample([...new Set(near)], 2)
      return {
        key: n,
        kind: 'beads',
        prompt: `Où y a-t-il <b class="text-primary">${n}</b> perles ?`,
        speech: `Où y a-t-il | ${nb(n, true)} perles ?`,
        again: `${nb(n, true)} perles.`,
        visual: '',
        choices: sample([n, ...others], 3).map((v) => ({ value: v, label: beads(v), aria: `${v} perles` })),
        answer: n,
        success: told,
      }
    }

    if (level === 5 || level === 8) {
      return {
        key: n,
        kind: 'number',
        prompt: units ? 'Quel nombre font ces deux cartes ?' : 'Quel nombre fait cette carte ?',
        speech: `Voici la carte ${tens * 10}${units ? ` et la carte ${units}` : ''}. | Quel nombre ça fait ?`,
        again: 'Quel nombre ?',
        visual: `<div class="bead-zone">${cards(n)}</div>`,
        afterHtml: `<div class="bead-zone">${beads(n)}<span class="num-card card-full">${n}</span></div>`,
        choices: (level === 8 ? cardChoices(n) : numberChoices(n, 4, 10, 39, 3)).map((v) => ({ value: v, label: String(v) })),
        answer: n,
        success: units ? `${tens * 10} et ${units}, ça fait ${n} !` : `C'est ${n} : ${tens} barrettes de dix !`,
      }
    }

    return {
      key: n,
      kind: 'number',
      prompt: 'Combien de perles ?',
      speech: tens ? 'Une barrette, c’est dix perles. | Combien de perles en tout ?' : 'Compte les perles. | Combien y en a-t-il ?',
      again: 'Combien de perles ?',
      visual: `<div class="bead-zone">${beads(n)}</div>`,
      choices: numberChoices(n, level >= 3 ? 4 : 3, min, max, level >= 2 ? 3 : 2).map((v) => ({ value: v, label: String(v) })),
      answer: n,
      success: told,
    }
  },
}

/** Pour les cartes jusqu'à 99 : le piège des chiffres inversés (52 et 25) et une dizaine de trop. */
function cardChoices(n) {
  const flip = (n % 10) * 10 + Math.floor(n / 10)
  const traps = [flip, n + 10, n - 10, n + 1, n - 1].filter((v, i, all) => v !== n && v >= 1 && v <= 99 && all.indexOf(v) === i)
  return sample([n, ...traps.slice(0, 3)], 4)
}
