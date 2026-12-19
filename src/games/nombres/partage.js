import { capitalize, nb, noun, pick, pickAvoiding, sample } from '../../lib/utils.js'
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
]

/** Ce que dit Pirouette quand le partage n'est pas encore bon (null si c'est juste). */
export function shareProblem(left, counts, friends, treat) {
  if (left > 0) return `Il reste encore ${nb(left, treat.f)} ${noun(left, treat.s, treat.p)} à partager !`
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
  levels: 5,
  skill: 'Partager une collection en parts égales en distribuant un par un (premiers pas vers la division).',
  levelInfo: [
    'Pour 2 amis (jusqu’à 6)',
    'Pour 2 amis (jusqu’à 10)',
    'Pour 3 amis (jusqu’à 12)',
    'Pour 2 à 4 amis (jusqu’à 16)',
    'Pour 2 à 5 amis (jusqu’à 20)',
  ],
  intro: 'On partage ! Chaque ami doit en avoir autant.',

  makeQuestion(level, ctx) {
    const [counts, parts] = LEVELS[level - 1]
    const k = pick(counts)
    const per = pickAvoiding(parts, ctx.recent.map((key) => Number(String(key).split(':')[1])))
    const total = k * per
    const treat = pick(TREATS)
    const friends = sample(FRIENDS, k)
    const what = (n) => `${nb(n, treat.f)} ${noun(n, treat.s, treat.p)}`

    return {
      type: 'custom',
      key: `${k}:${per}`,
      answer: per,
      prompt: `Partage les <b class="text-primary text-3xl align-middle">${total}</b> ${treat.e} : chacun pareil !`,
      speech: `Partage | ${what(total)} entre ${k} amis. Chacun doit en avoir autant ! Touche un ami pour lui en donner.`,
      again: `${what(total)}, pour ${k} amis.`,
      success: `Chacun a ${what(per)} ! ${total} partagé en ${k}, ça fait ${nb(per, treat.f)} chacun.`,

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
        zones.choices.innerHTML = `<div class="flex justify-center"><button type="button" class="btn btn-success btn-xl rounded-full shadow-pop text-white text-2xl px-10" data-validate>${icon('check')} C'est partagé !</button></div>`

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
        })

        validate.addEventListener('click', () => {
          if (api.locked()) return
          const problem = shareProblem(left, count, friends, treat)
          if (problem) api.wrong(validate, problem)
          else api.correct(validate)
        })
      },
    }
  },
}
