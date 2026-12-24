// Le boulier : deux rangées de dix perles, cinq rouges puis cinq bleues. On voit 7 comme « 5 et encore 2 ».
import { doneButton } from '../gs/kit.js'
import { numberChoices, pickAvoiding, range } from '../../lib/utils.js'

/** counts : combien de perles sont poussées à gauche sur chaque rangée ; tap : des rangées à toucher. */
const beads = (counts, tap = false) =>
  `<div class="boulier">${counts
    .map((n, r) => `<${tap ? 'button type="button"' : 'div'} class="boulier-row" data-row="${r}" ${tap ? `aria-label="Rangée ${r + 1}"` : ''}>${Array.from({ length: 10 }, (_, i) => `<i class="${i % 10 < 5 ? 'is-red' : 'is-blue'} ${i < n ? 'is-on' : ''}" data-bead="${i}"></i>`).join('')}</${tap ? 'button' : 'div'}>`)
    .join('')}</div>`
/** 13 : une rangée pleine et 3 perles. */
export const rowsOf = (n) => (n > 10 ? [10, n - 10] : [n, 0])

const READ = { 1: [1, 5], 2: [4, 10], 3: [6, 10], 6: [11, 15], 7: [11, 20] }
export default {
  id: 'boulier',
  world: 'singapour',
  title: 'Le boulier',
  icon: '🧮',
  tile: 'tile-sun',
  levels: 10,
  levelInfo: [
    'Combien de perles ? (de 1 à 5)',
    'Combien de perles ? (de 4 à 10)',
    'En un clin d’œil : 5 et encore…',
    'Faire un nombre jusqu’à 5',
    'Faire un nombre jusqu’à 10',
    'Combien de perles ? (de 11 à 15)',
    'Combien de perles ? (de 11 à 20)',
    'Faire un nombre jusqu’à 20',
    'Combien de perles manque-t-il pour faire 10 ?',
    'Deux rangées à ajouter (6 et 7…)',
  ],
  skill: 'Lire et construire les nombres jusqu’à 20 sur un boulier, en s’appuyant sur 5 et sur 10.',
  intro: 'Sur chaque rangée, il y a cinq perles rouges et cinq perles bleues.',
  makeQuestion(level, ctx) {
    if ([4, 5, 8].includes(level)) {
      const [min, max] = { 4: [1, 5], 5: [4, 10], 8: [11, 20] }[level]
      const n = pickAvoiding(range(min, max), ctx.recent)
      return {
        key: n,
        type: 'custom',
        prompt: `Fais <b>${n}</b> avec les perles`,
        speech: `Fais | ${n}. | Touche les perles pour les pousser, puis touche « Vérifier ».`,
        again: `Il faut | ${n}.`,
        success: n > 5 && n < 10 ? `${n}, c’est 5 et encore ${n - 5} !` : `Oui, ${n} !`,
        mount({ visual, choices }, api) {
          const made = [0, 0]
          visual.innerHTML = beads(max > 10 ? made : [0], true)
          choices.innerHTML = `<div class="gs-row">${doneButton('Vérifier')}</div>`
          visual.querySelectorAll('.boulier-row').forEach((row, r) => {
            row.addEventListener('click', (e) => {
              if (api.locked()) return
              // Toucher une perle la pousse avec toutes celles d'avant ; la retoucher la rend.
              const bead = e.target.closest('[data-bead]')
              const i = bead ? Number(bead.dataset.bead) + 1 : Math.min(10, made[r] + 1)
              made[r] = i <= made[r] ? i - 1 : i
              row.querySelectorAll('i').forEach((b, k) => b.classList.toggle('is-on', k < made[r]))
              api.sfx.pop()
            })
          })
          choices.querySelector('.tool-done').addEventListener('click', (e) => {
            if (api.locked()) return
            const total = made[0] + made[1]
            if (total === n) return api.correct(e.currentTarget)
            api.wrong(e.currentTarget, total < n ? 'Il en manque.' : 'Il y en a trop.')
          })
        },
      }
    }
    if (level === 9) {
      const n = pickAvoiding(range(1, 9), ctx.recent)
      return {
        key: n,
        kind: 'number',
        prompt: 'Combien de perles faut-il encore pousser pour faire <b>10</b> ?',
        speech: 'Combien de perles faut-il encore pousser | pour faire 10 ?',
        again: 'Compte les perles qui sont restées à droite.',
        visual: beads([n]),
        choices: numberChoices(10 - n, 4, 1, 9, 2).map((v) => ({ value: v, label: String(v) })),
        answer: 10 - n,
        success: `${n} et ${10 - n}, ça fait 10 !`,
      }
    }
    if (level === 10) {
      const pairs = range(4, 9).flatMap((a) => range(4, 9).filter((b) => a + b > 10).map((b) => [a, b]))
      const [a, b] = pickAvoiding(pairs, ctx.recent, (p) => p.join('+'))
      return {
        key: `${a}+${b}`,
        kind: 'number',
        prompt: `Combien font <b>${a} + ${b}</b> ?`,
        speech: `${a} en haut, | ${b} en bas. | Combien de perles en tout ?`,
        again: 'Les perles rouges ensemble font 10 quand il y en a cinq et cinq.',
        visual: beads([a, b]),
        choices: numberChoices(a + b, 4, 8, 20, 2).map((v) => ({ value: v, label: String(v) })),
        answer: a + b,
        success: `${a} et ${b}, ça fait ${a + b} !`,
      }
    }
    const [min, max] = READ[level]
    const n = pickAvoiding(range(min, max), ctx.recent)
    const flash = level === 3
    return {
      key: n,
      kind: 'number',
      prompt: flash ? 'Regarde vite : combien de perles à gauche ?' : 'Combien de perles à gauche ?',
      speech: flash ? 'Regarde vite ! | Combien de perles à gauche ?' : 'Combien de perles sont poussées à gauche ?',
      again: 'Combien de perles à gauche ?',
      visual: `<div class="${flash ? 'frame-flash' : ''}" ${flash ? 'data-flash' : ''}><div class="flash-target">${beads(n > 10 ? rowsOf(n) : [n])}</div>${flash ? '<p class="frame-again">👀 Touche pour revoir</p>' : ''}</div>`,
      afterHtml: flash ? beads([n]) : undefined,
      choices: numberChoices(n, level === 1 ? 3 : 4, min, max, 2).map((v) => ({ value: v, label: String(v) })),
      answer: n,
      success: n > 10 ? `Une rangée de 10, et ${n - 10} : ${n} !` : n > 5 && n < 10 ? `5 rouges et ${n - 5} : ${n} !` : `Oui, ${n} !`,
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
