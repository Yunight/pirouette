import { nb, numberChoices, pickAvoiding, rand, range, shuffle } from '../../lib/utils.js'
import { hand, hands } from './kit.js'

// Les doigts : montrer les nombres avec ses mains. 7, c'est une main pleine et encore 2.
// On reconnaît sans recompter, puis on ajoute, on enlève, on complète à 10.

/** « un doigt », « 3 doigts » (la voix lit « 1 » comme « un »). */
const fingers = (k) => (k === 1 ? 'un doigt' : `${k} doigts`)
const numbers = (answer, count, min, max) => numberChoices(answer, count, min, max, 2).map((v) => ({ value: v, label: String(v) }))
const zone = (html, flash = false) =>
  `<div class="mhm-zone ${flash ? 'frame-flash' : ''}" ${flash ? 'data-flash' : ''}>${html}${flash ? '<p class="frame-again">👀 Touche pour revoir</p>' : ''}</div>`

export default {
  id: 'doigts',
  world: 'mhm',
  title: 'Les doigts',
  icon: '🖐️',
  tile: 'tile-coral',
  levels: 10,
  skill: 'Montrer et reconnaître les nombres jusqu’à 10 avec les doigts (5 et encore…), compléter à 10, les doubles, ajouter et enlever.',
  levelInfo: [
    'Combien de doigts ? (une main)',
    'Combien de doigts ? (deux mains)',
    'Trouve les mains qui montrent le nombre',
    'En un clin d’œil : les mains se cachent vite !',
    'Combien de doigts baissés ? (pour faire 10)',
    'Les doubles avec les doigts : 3 et 3',
    'J’ai des doigts levés, j’en lève encore',
    'J’ai des doigts levés, j’en baisse',
    'Deux amis montrent leurs doigts : jusqu’à 20',
    'Le même nombre, montré autrement : 3 et 4',
  ],
  intro: 'On compte avec ses doigts : une main, c’est cinq doigts !',

  makeQuestion(level, ctx) {
    if (level === 3) {
      const n = pickAvoiding(range(1, 10), ctx.recent)
      return {
        key: n,
        kind: 'hands',
        prompt: `Où vois-tu <b class="text-primary">${n}</b> doigt${n > 1 ? 's' : ''} levé${n > 1 ? 's' : ''} ?`,
        speech: `Où vois-tu | ${fingers(n)} levé${n > 1 ? 's' : ''} ?`,
        again: `${fingers(n)}.`,
        visual: '',
        choices: numberChoices(n, 3, 1, 10, 2).map((v) => ({ value: v, label: hands(v), aria: fingers(v) })),
        answer: n,
        success: n > 5 ? `Une main pleine, c'est 5, et encore ${n - 5} : ${n} !` : `Oui, ${n} doigt${n > 1 ? 's' : ''} !`,
      }
    }

    if (level === 5) {
      const n = pickAvoiding(range(1, 9), ctx.recent)
      return {
        key: n,
        kind: 'number',
        prompt: 'Combien de doigts sont <b>baissés</b> ?',
        speech: `Il y a ${fingers(n)} levé${n > 1 ? 's' : ''}. | Combien de doigts sont baissés ?`,
        again: 'Combien de doigts baissés ?',
        visual: zone(hands(n, { split: n <= 5 ? [n, 0] : [5, n - 5] })),
        choices: numbers(10 - n, 4, 1, 9),
        answer: 10 - n,
        success: `${fingers(n)} levé${n > 1 ? 's' : ''} et ${nb(10 - n)} baissé${10 - n > 1 ? 's' : ''} : ça fait 10 doigts !`,
      }
    }

    if (level === 6) {
      const n = pickAvoiding(range(1, 5), ctx.recent)
      return {
        key: `d${n}`,
        kind: 'number',
        prompt: `<b>${n} et ${n}</b> : combien de doigts ?`,
        speech: `${fingers(n)} sur chaque main. | C'est un double ! | Combien de doigts en tout ?`,
        again: `${n} et ${n}.`,
        visual: zone(hands(2 * n, { split: [n, n] })),
        choices: numbers(2 * n, 4, 2, 10),
        answer: 2 * n,
        success: `${n} et ${n}, ça fait ${2 * n} : c'est le double de ${n} !`,
      }
    }

    if (level === 7 || level === 8) {
      const add = level === 7
      let a
      let k
      let guard = 0
      do {
        a = rand(add ? 1 : 3, add ? 8 : 10)
        k = rand(1, add ? Math.min(4, 10 - a) : Math.min(4, a - 1))
      } while (guard++ < 30 && ctx.recent.includes(`${a}${add ? '+' : '-'}${k}`))
      const result = add ? a + k : a - k
      return {
        key: `${a}${add ? '+' : '-'}${k}`,
        kind: 'number',
        prompt: add ? `J'ai <b>${a}</b> doigt${a > 1 ? 's' : ''} levé${a > 1 ? 's' : ''}. J'en lève encore <b>${k}</b>.` : `J'ai <b>${a}</b> doigts levés. J'en baisse <b>${k}</b>.`,
        speech: add
          ? `J'ai ${fingers(a)} levé${a > 1 ? 's' : ''}. | J'en lève encore ${nb(k)}. | Combien de doigts levés, maintenant ?`
          : `J'ai ${fingers(a)} levé${a > 1 ? 's' : ''}. | J'en baisse ${nb(k)}. | Combien de doigts levés, maintenant ?`,
        again: 'Combien de doigts levés maintenant ?',
        visual: zone(hands(a)),
        afterHtml: zone(hands(result)),
        choices: numbers(result, 4, 0, 10),
        answer: result,
        success: `${a} ${add ? 'et encore' : 'moins'} ${k}, ça fait ${result} !`,
      }
    }

    if (level === 9) {
      const n = pickAvoiding(range(11, 20), ctx.recent)
      return {
        key: n,
        kind: 'number',
        prompt: 'Combien de doigts, avec les mains de deux amis ?',
        speech: 'Deux amis montrent leurs doigts. | Combien de doigts en tout ?',
        again: 'Combien de doigts en tout ?',
        visual: zone(`<div class="hands-two">${hands(10, { cls: 'hands-a' })}${hands(n - 10, { cls: 'hands-b' })}</div>`),
        choices: numbers(n, 4, 11, 20),
        answer: n,
        success: `10 doigts, et encore ${n - 10}, ça fait ${n} !`,
      }
    }

    if (level === 10) {
      // Un nombre montré autrement : 7, c'est aussi 3 et 4 (pas seulement 5 et 2).
      let a
      let b
      let guard = 0
      do {
        a = rand(1, 4)
        b = rand(1, 5)
      } while (guard++ < 30 && (ctx.recent.includes(a + b) || a + b < 3))
      const n = a + b
      return {
        key: n,
        kind: 'number',
        prompt: 'Combien de doigts en tout ?',
        speech: 'Regarde bien les deux mains. | Combien de doigts en tout ?',
        again: 'Combien de doigts ?',
        visual: zone(hands(n, { split: shuffle([a, b]) })),
        choices: numbers(n, 4, 2, 10),
        answer: n,
        success: `${a} et ${b}, ça fait ${n}. ${n > 5 ? `C'est comme 5 et ${n - 5} !` : ''}`,
      }
    }

    // Niveaux 1, 2 et 4 : combien de doigts ?
    const n = pickAvoiding(range(1, level === 1 ? 5 : 10), ctx.recent)
    const flash = level === 4
    return {
      key: n,
      kind: 'number',
      prompt: flash ? 'Regarde vite : combien de doigts ?' : 'Combien de doigts ?',
      speech: flash ? 'Regarde vite ! | Combien de doigts ?' : 'Combien de doigts sont levés ?',
      again: 'Combien de doigts ?',
      visual: zone(level === 1 ? `<span class="hands" role="img" aria-label="${n} doigts">${hand(n)}</span>` : hands(n, { split: n <= 5 ? [n, 0] : [5, n - 5], cls: 'flash-target' }), flash),
      afterHtml: flash ? zone(hands(n)) : undefined,
      choices: numbers(n, level === 1 ? 3 : 4, 1, level === 1 ? 5 : 10),
      answer: n,
      success: n > 5 ? `Une main, c'est 5, et encore ${n - 5} : ${n} doigts !` : `Oui, ${n === 1 ? 'un doigt' : `${n} doigts`} !`,
      onMount(zones) {
        const z = zones.visual.querySelector('[data-flash]')
        z?.addEventListener('click', () => {
          z.classList.remove('frame-flash')
          void z.offsetWidth
          z.classList.add('frame-flash')
        })
      },
    }
  },
}

