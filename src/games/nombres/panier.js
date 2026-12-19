import { BASKET_OBJECTS } from '../../data/objects.js'
import { nb, noun, pick, pickAvoiding, range } from '../../lib/utils.js'
import { icon } from '../../components/icon.js'

export default {
  id: 'panier',
  world: 'nombres',
  title: 'Le panier',
  icon: '🧺',
  tile: 'tile-lime',
  levels: 5,
  skill: "Réaliser une collection d'une quantité donnée (« donne-moi 6 pommes »).",
  levelInfo: ['De 1 à 5', 'De 3 à 8', 'De 5 à 10', 'De 8 à 12', 'De 10 à 15'],
  intro: 'Remplis le panier avec le bon nombre de fruits !',

  makeQuestion(level, ctx) {
    const [min, max] = [[1, 5], [3, 8], [5, 10], [8, 12], [10, 15]][level - 1]
    const n = pickAvoiding(range(min, max), ctx.recent)
    const obj = pick(BASKET_OBJECTS)
    const supply = n > 9 ? n + 3 : Math.min(12, Math.max(n + 3, 6))
    const what = (k) => `${nb(k, obj.f)} ${noun(k, obj.s, obj.p)}`
    return {
      type: 'custom',
      key: n,
      answer: n,
      supply,
      prompt: `Mets <b class="text-primary text-3xl align-middle">${n}</b> ${obj.e} dans le panier`,
      speech: `Mets | ${what(n)} dans le panier. Puis, appuie sur le bouton vert !`,
      again: `Il faut | ${what(n)}.`,
      success: `Il y a bien ${what(n)} dans le panier !`,

      mount(zones, api) {
        zones.visual.innerHTML = `
          <div class="panier ${supply > 12 ? 'panier-big' : ''}">
            <div class="supply">${Array.from(
              { length: supply },
              (_, i) => `<button type="button" class="obj" data-i="${i}" aria-label="${obj.s}">${obj.e}</button>`,
            ).join('')}</div>
            <div class="basket" aria-label="Le panier">
              <div class="basket-target" aria-hidden="true">${n}</div>
              <div class="basket-items"></div>
              <div class="basket-art" aria-hidden="true">🧺</div>
            </div>
          </div>`
        zones.choices.innerHTML = `<div class="flex justify-center"><button type="button" class="btn btn-success btn-xl rounded-full shadow-pop text-white text-2xl px-10" data-validate>${icon('check')} C'est fini !</button></div>`

        const supplyEl = zones.visual.querySelector('.supply')
        const basketEl = zones.visual.querySelector('.basket-items')
        const validate = zones.choices.querySelector('[data-validate]')
        let count = 0

        supplyEl.addEventListener('click', (e) => {
          const b = e.target.closest('.obj')
          if (!b || b.classList.contains('taken') || api.locked()) return
          b.classList.add('taken')
          count++
          basketEl.insertAdjacentHTML(
            'beforeend',
            `<button type="button" class="obj in-basket pop-in" data-from="${b.dataset.i}" aria-label="Enlever">${obj.e}</button>`,
          )
          api.sfx.pop()
          api.say(String(count), { rate: 1 })
        })

        basketEl.addEventListener('click', (e) => {
          const b = e.target.closest('.obj')
          if (!b || api.locked()) return
          supplyEl.querySelector(`[data-i="${b.dataset.from}"]`)?.classList.remove('taken')
          b.remove()
          count--
          api.sfx.unpop()
          if (count > 0) api.say(String(count), { rate: 1 })
        })

        validate.addEventListener('click', () => {
          if (api.locked()) return
          if (count === n) api.correct(validate)
          else if (count === 0) api.wrong(validate, `Le panier est vide ! Mets ${what(n)}.`)
          else if (count > n) api.wrong(validate, `Tu en as mis ${nb(count, obj.f)}. C'est trop ! Il en faut ${nb(n, obj.f)}. Enlèves-en.`)
          else api.wrong(validate, `Tu en as mis ${nb(count, obj.f)}. Il en faut ${nb(n, obj.f)}. Ajoutes-en !`)
        })
      },
    }
  },
}
