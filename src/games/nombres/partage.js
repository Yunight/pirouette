import { capitalize, nb, noun, numberChoices, pick, pickAvoiding, rand, sample } from '../../lib/utils.js'
import { group, numCard } from './calcul.js'
import { icon } from '../../components/icon.js'

// Le partage : la division de la grande section, c'est distribuer pour que chacun en ait autant.
const FRIENDS = [
  { e: '🐰', n: 'le lapin' }, { e: '🐻', n: "l'ours" }, { e: '🐱', n: 'le chat' }, { e: '🐶', n: 'le chien' },
  { e: '🐼', n: 'le panda' }, { e: '🦊', n: 'le renard' }, { e: '🐸', n: 'la grenouille' }, { e: '🐵', n: 'le singe' },
]
const TREATS = [
  { e: '🍬', s: 'bonbon', p: 'bonbons', f: false },
  { e: '🍪', s: 'biscuit', p: 'biscuits', f: false },
  { e: '🍓', s: 'fraise', p: 'fraises', f: true },
  { e: '🍎', s: 'pomme', p: 'pommes', f: true },
  { e: '🍒', s: 'cerise', p: 'cerises', f: true },
  { e: '🥕', s: 'carotte', p: 'carottes', f: true },
]

// [nombres d'amis possibles, parts possibles pour chacun]
const LEVELS = [
  [[2], [1, 2, 3]],
  [[2], [2, 3, 4, 5]],
  [[3], [1, 2, 3, 4]],
  [[2, 3, 4], [2, 3, 4]],
  [[2, 3, 4, 5], [2, 3, 4]],
  [[3, 4, 5], [3, 4, 5]],
  [[2], [2, 3, 4, 5]],
  [[3, 4], [2, 3, 4]],
  [[2, 3, 4], [2, 3, 4, 5]],
  [[2, 3, 4, 5], [2, 3, 4, 5]],
]

/** Ce que dit Pirouette quand le partage n'est pas encore bon (null si c'est juste). */
export function shareProblem(left, counts, friends, treat, rest = 0) {
  if (left > rest) return `Il reste encore ${nb(left, treat.f)} ${noun(left, treat.s, treat.p)} à partager !`
  const most = counts.indexOf(Math.max(...counts))
  const least = counts.indexOf(Math.min(...counts))
  if (counts[most] === counts[least]) return null
  return `Ce n'est pas juste ! ${capitalize(friends[most].n)} en a ${nb(counts[most], treat.f)}, mais ${friends[least].n} en a ${nb(counts[least], treat.f)}.`
}

export default {
  id: 'partage',
  world: 'nombres',
  title: 'Le partage',
  icon: '🍬',
  tile: 'tile-teal',
  levels: 10,
  skill: 'Partager une collection en parts égales en distribuant un par un (premiers pas vers la division).',
  levelInfo: [
    'Pour 2 amis (jusqu’à 6)',
    'Pour 2 amis (jusqu’à 10)',
    'Pour 3 amis (jusqu’à 12)',
    'Pour 2 à 4 amis (jusqu’à 16)',
    'Pour 2 à 5 amis (jusqu’à 20)',
    'Pour 3 à 5 amis (jusqu’à 25)',
    'Il en reste ! Pour 2 amis',
    'Il en reste ! Pour 3 ou 4 amis',
    'Combien chacun ? On devine sans distribuer',
    'Combien chacun ? Juste avec les nombres',
  ],
  intro: 'On partage ! Chaque ami doit en avoir autant.',

  makeQuestion(level, ctx) {
    const [counts, parts] = LEVELS[level - 1]
    const k = pick(counts)
    const per = pickAvoiding(parts, ctx.recent.map((key) => Number(String(key).split(':')[1])))
    // Niveaux 7 et 8 : une part qu'on ne peut pas partager reste sur la table.
    const rest = level === 7 || level === 8 ? rand(1, k - 1) : 0
    const total = k * per + rest
    const treat = pick(TREATS)
    const friends = sample(FRIENDS, k)
    const what = (n) => `${nb(n, treat.f)} ${noun(n, treat.s, treat.p)}`
    if (level >= 9) return guessShare(level, { k, per, total, treat, friends, what })

    return {
      type: 'custom',
      key: `${k}:${per}`,
      answer: per,
      prompt: `Touche un ami pour lui donner ${treat.e}.`,
      speech: `Touche un ami pour lui donner une chose. Chacun doit en avoir autant. ${rest ? 'Il peut en rester. ' : ''}Quand tu as fini, touche « Vérifier ».`,
      again: `${what(total)}, pour ${k} amis.`,
      success: rest
        ? `Chacun a ${what(per)}, et il en reste ${nb(rest, treat.f)} qu'on ne peut pas partager !`
        : `Chacun a ${what(per)} ! ${total} partagé en ${k}, ça fait ${nb(per, treat.f)} chacun.`,

      mount(zones, api) {
        zones.visual.innerHTML = `
          <div class="share">
            <div class="supply share-pile" aria-label="À partager">${Array.from(
              { length: total },
              () => `<span class="obj-static share-left">${treat.e}</span>`,
            ).join('')}</div>
            <div class="share-plates share-${k}">${friends
              .map(
                (f, i) => `<div class="share-plate" data-plate="${i}">
                  <button type="button" class="share-friend" aria-label="Donner à ${f.n}">${f.e}</button>
                  <div class="share-items"></div>
                  <b class="share-count" aria-hidden="true">0</b>
                </div>`,
              )
              .join('')}</div>
          </div>`
        zones.choices.innerHTML = `<div class="flex justify-center"><button type="button" class="btn btn-success btn-xl rounded-full shadow-pop text-white text-2xl px-10" data-validate>${icon('check')} Vérifier</button></div>`

        const pile = zones.visual.querySelector('.share-pile')
        const plates = [...zones.visual.querySelectorAll('.share-plate')]
        const validate = zones.choices.querySelector('[data-validate]')
        const count = plates.map(() => 0)
        let left = total

        const show = (i) => {
          plates[i].querySelector('.share-count').textContent = count[i]
          ;[...pile.children].forEach((el, j) => el.classList.toggle('taken', j >= left))
        }

        zones.visual.querySelector('.share-plates').addEventListener('click', (e) => {
          const plate = e.target.closest('.share-plate')
          if (!plate || api.locked()) return
          const i = Number(plate.dataset.plate)
          const item = e.target.closest('.in-plate')
          if (item) {
            item.remove()
            count[i]--
            left++
            api.sfx.unpop()
          } else {
            if (left === 0) return api.say('Il n’en reste plus !', { rate: 1 })
            plate
              .querySelector('.share-items')
              .insertAdjacentHTML('beforeend', `<button type="button" class="obj in-plate pop-in" aria-label="Reprendre">${treat.e}</button>`)
            count[i]++
            left--
            api.sfx.pop()
            api.say(String(count[i]), { rate: 1 })
          }
          show(i)
          api.instruction(left === 0 ? 'Même nombre pour tous ? Touche « Vérifier ».' : 'Touche un ami pour lui en donner un de plus.')
        })

        validate.addEventListener('click', () => {
          if (api.locked()) return
          const problem = shareProblem(left, count, friends, treat, rest)
          if (problem) api.wrong(validate, problem)
          else api.correct(validate)
        })
      },
    }
  },
}

// Niveaux 9 et 10 : on devine la part de chacun, sans distribuer.
function guessShare(level, { k, per, total, treat, friends, what }) {
  const pile = level === 9 ? group(treat.e, total) : numCard(total, treat.e)
  return {
    key: `${k}:${per}`,
    kind: 'number',
    prompt: `${total} ${treat.e} pour ${k} amis : combien chacun ?`,
    speech: `On partage | ${what(total)} entre ${k} amis. | Combien chacun en aura-t-il ?`,
    again: `${what(total)}, pour ${k} amis.`,
    visual: `<div class="calc"><div class="story">${pile}<span class="story-op">→</span><div class="story-box story-num story-new"><b>${k}</b><span>${friends.map((f) => f.e).join('')}</span></div></div></div>`,
    choices: numberChoices(per, 4, 1, 10, 2).map((v) => ({ value: v, label: String(v) })),
    answer: per,
    success: `${total} partagé en ${k}, ça fait ${what(per)} chacun !`,
  }
}
