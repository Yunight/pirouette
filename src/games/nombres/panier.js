import { BASKET_OBJECTS } from '../../data/objects.js'
import { nb, noun, pick, pickAvoiding, rand, range, shuffle } from '../../lib/utils.js'
import { icon } from '../../components/icon.js'

// [plus petit, plus grand] pour chaque niveau ; à partir du niveau 9, deux sortes de fruits.
const RANGES = [[1, 5], [3, 8], [5, 10], [8, 12], [10, 15], [12, 18], [15, 20], [6, 15]]

export default {
  id: 'panier',
  world: 'nombres',
  title: 'Le panier',
  icon: '🧺',
  tile: 'tile-lime',
  levels: 10,
  skill: "Réaliser une collection d'une quantité donnée (« donne-moi 6 pommes »), puis de deux quantités à la fois.",
  levelInfo: [
    'De 1 à 5',
    'De 3 à 8',
    'De 5 à 10',
    'De 8 à 12',
    'De 10 à 15',
    'De 12 à 18',
    'De 15 à 20',
    'On lit le nombre (la consigne ne le dit pas)',
    'Deux sortes de fruits : 3 🍎 et 2 🍌',
    'Deux sortes, on lit les nombres',
  ],
  intro: 'Remplis le panier avec le bon nombre de fruits !',

  makeQuestion(level, ctx) {
    const two = level >= 9
    const read = level === 8 || level === 10
    let wants
    if (two) {
      const [a, b] = shuffle(BASKET_OBJECTS).slice(0, 2)
      const na = rand(2, level === 9 ? 5 : 7)
      const nbb = rand(1, level === 9 ? 4 : 6)
      wants = [{ obj: a, n: na }, { obj: b, n: nbb }]
    } else {
      const [min, max] = RANGES[level - 1]
      wants = [{ obj: pick(BASKET_OBJECTS), n: pickAvoiding(range(min, max), ctx.recent) }]
    }
    const total = wants.reduce((t, w) => t + w.n, 0)
    // Assez de fruits de chaque sorte, et quelques-uns de trop pour qu'il faille compter.
    for (const w of wants) w.supply = two ? w.n + rand(2, 3) : w.n > 9 ? w.n + 3 : Math.min(12, Math.max(w.n + 3, 6))
    const supply = wants.reduce((t, w) => t + w.supply, 0)
    const what = (k, obj) => `${nb(k, obj.f)} ${noun(k, obj.s, obj.p)}`
    const list = wants.map((w) => what(w.n, w.obj)).join(', et ')
    const shown = wants.map((w) => `<b class="text-primary text-3xl align-middle">${w.n}</b> ${w.obj.e}`).join(' et ')
    return {
      type: 'custom',
      key: two ? wants.map((w) => `${w.n}${w.obj.s}`).join('+') : wants[0].n,
      answer: total,
      supply,
      wants,
      prompt: `Mets ${shown} dans le panier`,
      speech: read
        ? 'Lis bien le nombre, et mets autant de fruits dans le panier. Puis, appuie sur le bouton vert !'
        : `Mets | ${list} dans le panier. Puis, appuie sur le bouton vert !`,
      again: read ? 'Lis le nombre écrit.' : `Il faut | ${list}.`,
      success: `Il y a bien ${list} dans le panier !`,

      mount(zones, api) {
        const items = shuffle(wants.flatMap((w, k) => Array.from({ length: w.supply }, () => k)))
        zones.visual.innerHTML = `
          <div class="panier ${supply > 12 ? 'panier-big' : ''}">
            <div class="supply">${items
              .map((k, i) => `<button type="button" class="obj" data-i="${i}" data-k="${k}" aria-label="${wants[k].obj.s}">${wants[k].obj.e}</button>`)
              .join('')}</div>
            <div class="basket" aria-label="Le panier">
              <div class="basket-target" aria-hidden="true">${wants.map((w) => (two ? `${w.n}${w.obj.e}` : w.n)).join(' ')}</div>
              <div class="basket-items"></div>
              <div class="basket-art" aria-hidden="true">🧺</div>
            </div>
          </div>`
        zones.choices.innerHTML = `<div class="flex justify-center"><button type="button" class="btn btn-success btn-xl rounded-full shadow-pop text-white text-2xl px-10" data-validate>${icon('check')} C'est fini !</button></div>`
        const supplyEl = zones.visual.querySelector('.supply')
        const basketEl = zones.visual.querySelector('.basket-items')
        const validate = zones.choices.querySelector('[data-validate]')
        const counts = wants.map(() => 0)

        supplyEl.addEventListener('click', (e) => {
          const b = e.target.closest('.obj')
          if (!b || b.classList.contains('taken') || api.locked()) return
          const k = Number(b.dataset.k)
          b.classList.add('taken')
          counts[k]++
          basketEl.insertAdjacentHTML(
            'beforeend',
            `<button type="button" class="obj in-basket" data-from="${b.dataset.i}" data-k="${k}" aria-label="Enlever">${wants[k].obj.e}</button>`,
          )
          api.travel?.(b, basketEl.lastElementChild)
          api.sfx.pop()
          api.say(String(counts[k]), { rate: 1 })
        })
        basketEl.addEventListener('click', (e) => {
          const b = e.target.closest('.obj')
          if (!b || api.locked()) return
          const k = Number(b.dataset.k)
          supplyEl.querySelector(`[data-i="${b.dataset.from}"]`)?.classList.remove('taken')
          b.remove()
          counts[k]--
          api.sfx.unpop()
          if (counts[k] > 0) api.say(String(counts[k]), { rate: 1 })
        })
        validate.addEventListener('click', () => {
          if (api.locked()) return
          if (counts.every((c, k) => c === wants[k].n)) return api.correct(validate)
          if (counts.every((c) => c === 0)) return api.wrong(validate, `Le panier est vide ! Mets ${list}.`)
          // On parle de la première sorte qui ne va pas.
          const k = counts.findIndex((c, i) => c !== wants[i].n)
          const { obj, n } = wants[k]
          const c = counts[k]
          if (c > n) api.wrong(validate, `Tu as mis ${what(c, obj)}. C'est trop ! Il en faut ${nb(n, obj.f)}. Enlèves-en.`)
          else api.wrong(validate, `Tu as mis ${c ? what(c, obj) : `zéro ${obj.s}`}. Il en faut ${nb(n, obj.f)}. Ajoutes-en !`)
        })
      },
    }
  },
}
