import { doneButton, game } from './kit.js'
import { icon } from '../../components/icon.js'
import { rand, sample, pick } from '../../lib/utils.js'

// Une pièce : un gros chiffre sur un fond uni, rien d'autre. L'anneau est clair ou doré, comme sur les vraies.
const coin = (n) => {
  const [ring, heart] = n === 1 ? ['#f2b632', '#eef1f5'] : ['#c3cad4', '#ffd95a']
  return `<svg class="coin" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="52" r="46" fill="#7d6330"/><circle cx="50" cy="48" r="46" fill="${ring}"/><circle cx="50" cy="48" r="34" fill="${heart}" stroke="rgb(0 0 0 / .18)" stroke-width="2.5"/><text x="50" y="69" text-anchor="middle" font-size="60" font-weight="800" fill="#4a3208">${n}</text></svg>`
}
const foods = { '🍅': 'tomates', '🍄': 'champignons', '🧀': 'morceaux de fromage', '🫒': 'olives' }
function order(l, money) {
  const icons = money ? (l < 4 ? ['1 €'] : ['1 €', '2 €']) : sample(Object.keys(foods), l < 4 ? 1 : l < 9 ? 2 : 3)
  const a = rand(1, Math.min(l + 1, 6)),
    b = l > 6 ? rand(1, 4) : 0
  const target = money ? [a + b] : icons.map(() => rand(2, Math.min(5, 2 + Math.floor(l / 2))))
  const model = money
    ? `🧸 ${a} €${b ? ' + 🎈 ' + b + ' €' : ''}`
    : icons.map((x, i) => target[i] + ' ' + x).join(' · ')
  // Une pièce ou un ingrédient, tel qu'on le touche et tel qu'il se pose.
  const token = (i) => (money ? coin(i + 1) : icons[i])
  const goods = money
    ? [['🧸', a], ...(b ? [['🎈', b]] : [])].map(([x, price]) => `<span class="good">${x}<b class="price">${price} €</b></span>`).join('')
    : icons.map((x, i) => `<span class="good"><b class="price">${target[i]}</b>${x}</span>`).join('')
  const prompt = money ? 'Touche les pièces pour payer.' : 'Touche les ingrédients de la recette.'
  const speech =
    prompt +
    ' ' +
    (money
      ? `Le nounours coûte ${a} euro${a > 1 ? 's' : ''}.${b ? ' Ajoute un ballon à ' + b + (b > 1 ? ' euros.' : ' euro.') : ''}`
      : icons.map((x, i) => target[i] + ' ' + foods[x]).join(' | ')) +
    ' Puis touche « Vérifier ».'
  return {
    key: model,
    type: 'custom',
    prompt,
    speech,
    visual: `<div class="order ${money ? 'order-money' : 'order-food'}"><div class="goods">${goods}</div><div class="bag" data-bag></div></div>`,
    mount({ visual, choices }, api) {
      const bag = []
      const tray = visual.querySelector('[data-bag]')
      const render = () => {
        tray.innerHTML = bag.length ? bag.map((i) => `<span>${token(i)}</span>`).join('') : `<span class="bag-empty">${money ? '👛' : '🍕'}</span>`
      }
      render()
      choices.innerHTML = `<div class="gs-row gs-tools">${icons.map((x, i) => `<button class="btn tool" aria-label="${money ? x : foods[x]}">${token(i)}</button>`).join('')}
        <button class="btn btn-circle btn-xl" aria-label="Retirer le dernier">${icon('undo')}</button>
        ${doneButton('Vérifier')}</div>`
      choices.querySelectorAll('button').forEach(
        (el, i) =>
          (el.onclick = () => {
            if (api.locked()) return
            if (i < icons.length) {
              if (bag.length >= 18) return
              bag.push(i)
              api.sfx.pop()
            } else if (i === icons.length) bag.pop()
            else {
              const totals = money
                ? [bag.reduce((sum, k) => sum + k + 1, 0)]
                : icons.map((_, k) => bag.filter((v) => v === k).length)
              const error = target.findIndex((n, k) => totals[k] !== n)
              if (error < 0) return api.correct(el)
              const more = target[error] > totals[error]
              api.wrong(
                el,
                (more ? 'Il en manque. ' : 'Il y en a trop. ') +
                  (money ? 'Compte les euros.' : 'Vérifie les ' + foods[icons[error]] + '.'),
              )
            }
            render()
            if (i < icons.length) api.travel?.(el, tray.lastElementChild)
          }),
      )
    },
  }
}

function grid(l, mirror) {
  const cols = 2 + Math.floor(l / 4),
    rows = l < 3 ? 2 : l < 8 ? 3 : 4
  const colors = ['⬜', '🟦', '🟥', '🟨'].slice(0, 2 + Math.floor(l / 4))
  const model = Array.from({ length: rows * cols }, () => pick(colors))
  if (model.every((c) => c === colors[0])) model[0] = colors[1]
  const target = model.map((_, i) => model[mirror ? i - (i % cols) + cols - 1 - (i % cols) : i])
  const prompt = mirror ? 'Fais le reflet à droite.' : 'Refais le dessin à droite.'
  return {
    key: model.join(''),
    type: 'custom',
    prompt,
    speech: prompt + (mirror ? ' Commence par les cases près du milieu.' : ' Regarde les couleurs à gauche.') +
      ' Touche une case à droite pour changer sa couleur.',
    mount({ visual, choices }, api) {
      const cells = target.map(() => colors[0])
      visual.innerHTML = `<div class="copy-grid ${mirror ? 'copy-mirror' : ''}" style="--cols:${cols};--rows:${rows}">${model
        .map((_, i) => {
          if (i % cols) return ''
          return (
            model
              .slice(i, i + cols)
              .map((c) => `<span>${c}</span>`)
              .join('') +
            cells
              .slice(i, i + cols)
              .map((c, k) => `<button ${k ? '' : 'class="copy-start"'}>${c}</button>`)
              .join('')
          )
        })
        .join('')}</div>`
      const buttons = [...visual.querySelectorAll('button')]
      buttons.forEach(
        (b, i) =>
          (b.onclick = () => {
            if (api.locked()) return
            b.classList.remove('is-hint')
            cells[i] = colors[(colors.indexOf(cells[i]) + 1) % colors.length]
            b.textContent = cells[i]
            api.bounce?.(b)
          }),
      )
      choices.innerHTML = `<div class="gs-row gs-tools">${doneButton('Valider')}</div>`
      choices.querySelector('button').onclick = (e) => {
        if (api.locked()) return
        const i = target.findIndex((c, k) => cells[k] !== c)
        if (i < 0) return api.correct(e.currentTarget)
        buttons[i].classList.add('is-hint')
        api.wrong(buttons[i], 'Regarde cette case.')
      }
    },
  }
}
export default [
  game(
    'nombres',
    'marchande',
    'La marchande',
    '👛',
    'pink',
    'Constituer un prix avec des pièces de un et deux euros.',
    ['Un euro à la fois', 'Payer avec des pièces', 'Combiner les pièces', 'Deux achats', 'Jusqu’à dix euros'],
    (l) => order(l, true),
  ),
  game(
    'nombres',
    'restaurant',
    'Le restaurant',
    '🍕',
    'sun',
    'Composer des collections à partir d’une commande.',
    ['Une garniture', 'Première recette', 'Deux garnitures', 'Grandes recettes', 'Trois garnitures'],
    (l) => order(l, false),
  ),
  ...[false, true].map((m) =>
    game(
      'logique',
      m ? 'miroir' : 'architecte',
      m ? 'Miroir magique' : 'Petit architecte',
      m ? '🪞' : '🧱',
      m ? 'sky' : 'coral',
      m ? 'Reproduire un motif par symétrie verticale.' : 'Reproduire un modèle sur quadrillage.',
      ['Deux lignes', 'Trois lignes', 'Trois couleurs', 'Quatre lignes', 'Quatre couleurs'],
      (l) => grid(l, m),
    ),
  ),
]
