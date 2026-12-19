import { numberChoices, pickAvoiding, rand, range, sample, shuffle } from '../../lib/utils.js'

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
  levels: 10,
  skill: 'Associer un nombre à une longueur, comparer des longueurs et composer 10 (barres numériques de Montessori).',
  levelInfo: [
    'Trouver la barre de 1 à 3',
    'Trouver la barre de 1 à 5',
    'Trouver la barre de 1 à 10',
    'Compter les segments d’une barre',
    'Deux barres bout à bout pour faire 10',
    'Trouver la barre de 1 à 10, parmi 4 barres proches',
    'La plus longue, ou la plus courte ?',
    'Deux barres bout à bout : combien ça fait ?',
    'Combien de morceaux de plus ?',
    'La barre de 10 et une autre : de 11 à 19',
  ],
  intro: 'Voici les barres rouges et bleues. Chaque morceau compte pour un.',

  makeQuestion(level, ctx) {
    if (level >= 7) return moreRods(level, ctx)
    const max = [3, 5, 10, 10, 9, 10][level - 1]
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
      choices: shuffle(level === 6 ? numberChoices(n, 4, 1, 10, 2) : rodChoices(n, 3, max)).map((v) => ({ value: v, label: rod(v), aria: `La barre de ${v}` })),
      answer: n,
      success: `Oui ! La barre de ${n} a ${n} morceau${n > 1 ? 'x' : ''}.`,
    }
  },
}

// Niveaux 7 à 10 : comparer, assembler et ôter des barres.
function moreRods(level, ctx) {
  if (level === 7) {
    const lengths = sample(range(1, 10), 4)
    const longest = Math.random() < 0.5
    const answer = longest ? Math.max(...lengths) : Math.min(...lengths)
    return {
      key: lengths.join('-'),
      kind: 'rod',
      prompt: longest ? 'Touche la barre <b>la plus longue</b>' : 'Touche la barre <b>la plus courte</b>',
      speech: longest ? 'Touche la barre | la plus longue.' : 'Touche la barre | la plus courte.',
      choices: lengths.map((v) => ({ value: v, label: rod(v), aria: `La barre de ${v}` })),
      answer,
      success: `C'est la barre de ${answer} : elle est ${longest ? 'la plus longue' : 'la plus courte'} !`,
    }
  }

  if (level === 8) {
    let a
    let b
    let guard = 0
    do {
      a = rand(2, 8)
      b = rand(1, 10 - a)
    } while (guard++ < 30 && ctx.recent.includes(`${a}+${b}`))
    const total = a + b
    return {
      key: `${a}+${b}`,
      kind: 'number',
      prompt: `La barre de ${a} et la barre de ${b} : combien ça fait ?`,
      speech: `On met la barre de ${a} et la barre de ${b} bout à bout. | Combien ça fait ?`,
      again: `${a} et ${b}.`,
      visual: `<div class="rod-zone"><div class="rod-ten">${rod(a)}<span class="rod-gap"></span>${rod(b)}</div></div>`,
      afterHtml: `<div class="rod-zone"><div class="rod-ten">${rod(a)}${rod(b)}</div><div class="rod-ten">${rod(total, 'rod-new')}</div></div>`,
      choices: numberChoices(total, 4, 2, 10, 2).map((v) => ({ value: v, label: String(v) })),
      answer: total,
      success: `${a} et ${b}, ça fait ${total} : c'est la barre de ${total} !`,
    }
  }

  if (level === 9) {
    let a
    let b
    let guard = 0
    do {
      a = rand(4, 10)
      b = rand(1, a - 1)
    } while (guard++ < 30 && ctx.recent.includes(`${a}-${b}`))
    const diff = a - b
    return {
      key: `${a}-${b}`,
      kind: 'number',
      prompt: `La barre de ${a} a combien de morceaux de plus que la barre de ${b} ?`,
      speech: `Voici la barre de ${a}, et la barre de ${b}. | Combien de morceaux de plus a la grande barre ?`,
      again: 'Combien de morceaux de plus ?',
      visual: `<div class="rod-zone"><div class="rod-ten">${rod(a)}</div><div class="rod-ten">${rod(b)}<span class="rod-slot" style="--n:${diff}">?</span></div></div>`,
      choices: numberChoices(diff, 4, 1, 9, 2).map((v) => ({ value: v, label: String(v) })),
      answer: diff,
      success: `${b}, et encore ${diff}, ça fait ${a} : il y a ${diff} morceau${diff > 1 ? 'x' : ''} de plus !`,
    }
  }

  // Niveau 10 : la barre de 10, et une autre au bout (de 11 à 19).
  const n = pickAvoiding(range(1, 9), ctx.recent)
  const total = 10 + n
  return {
    key: n,
    kind: 'number',
    prompt: 'La barre de 10, et encore une barre : combien ça fait ?',
    speech: `Voici la barre de 10, et la barre de ${n} au bout. | Combien ça fait ?`,
    again: `10 et ${n}.`,
    visual: `<div class="rod-zone rod-zone-long"><div class="rod-ten">${rod(10)}<span class="rod-gap"></span>${rod(n)}</div></div>`,
    choices: numberChoices(total, 4, 11, 19, 2).map((v) => ({ value: v, label: String(v) })),
    answer: total,
    success: `10 et ${n}, ça fait ${total} !`,
  }
}
