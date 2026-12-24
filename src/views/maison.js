import { icon } from '../components/icon.js'
import { store } from '../lib/store.js'
import { backButton } from '../components/ui.js'
import { bindMascot, mascotSvg } from '../components/mascot.js'
import { say } from '../lib/speech.js'
import { sfx } from '../lib/sound.js'
import {
  beds, bedroomDecorations, clothes, collars, decorations, decorationOrder, decorationPosition,
  featherColors, floors, glasses, hats, MAX_DECORATIONS, optionIndex, outfitPresets, roomPresets,
  rugs, skies, tipColors, walls,
} from '../data/maison.js'
import { piece } from '../data/tenues.js'
import './maison.css'

const categories = {
  room: [
    { key: 'roomPreset', name: 'Ambiances', icon: '✨', options: roomPresets, preset: true },
    { key: 'wall', name: 'Mur', icon: '🎨', options: walls },
    { key: 'floor', name: 'Sol', icon: '🪵', options: floors },
    { key: 'bed', name: 'Lit', icon: '🛏️', options: beds },
    { key: 'rug', name: 'Tapis', icon: '🟠', options: rugs },
    { key: 'sky', name: 'Fenêtre', icon: '🪟', options: skies },
    { key: 'objects', name: 'Objets', icon: '🧸', options: decorations },
  ],
  owl: [
    { key: 'outfitPreset', name: 'Tenues', icon: '✨', options: outfitPresets, preset: true, art: 'habit' },
    { key: 'feathers', name: 'Plumes', icon: '🪶', options: featherColors,
      more: { key: 'tips', name: 'Bout des ailes', options: tipColors } },
    { key: 'hat', name: 'Chapeaux', icon: '👑', options: hats, art: 'chapeau' },
    { key: 'clothes', name: 'Vêtements', icon: '🧶', options: clothes, art: 'habit' },
    { key: 'glasses', name: 'Lunettes', icon: '👓', options: glasses, art: 'lunettes' },
    { key: 'collar', name: 'Accessoires', icon: '🎀', options: collars, art: 'cou' },
  ],
}

const tokens = (name, { color, accent }) => `--${name}:${color};--${name}-accent:${accent};`

export function renderHouse(app) {
  const { settings } = store.state
  let bedroom = { ...settings.bedroom, objects: bedroomDecorations(settings) }
  let outfit = { ...settings.owl, hat: settings.hat }
  let mode = 'room'
  let categoryKey = categories.room[0].key
  let renderedCategory
  let selected = -1
  let moving = false
  let mascot
  let drag
  let ignoreClick = false

  app.innerHTML = `
    <main class="screen house-screen">
      <header class="house-header">
        ${backButton('#/', 'Accueil')}
        <h1>Ma maison</h1>
        <button class="house-help" type="button" aria-label="Écouter comment jouer" data-help>${icon('sound')}</button>
      </header>
      <div class="house-layout">
        <section class="house-preview" aria-label="La chambre de Pirouette">
          <div class="house-scene"></div>
          <div class="house-caption"></div>
        </section>
        <section class="house-editor" aria-label="Personnaliser"></section>
      </div>
      <p class="sr-only" role="status" data-house-status></p>
    </main>`

  const scene = app.querySelector('.house-scene')
  const caption = app.querySelector('.house-caption')
  const editor = app.querySelector('.house-editor')
  const status = app.querySelector('[data-house-status]')
  const currentCategory = () => categories[mode].find(({ key }) => key === categoryKey)
  function instruction() {
    if (moving) return 'Touche son nouvel endroit dans la chambre.'
    if (mode === 'owl') return 'Choisis une tenue ou change ses vêtements. Regarde Pirouette !'
    if (categoryKey === 'objects') return 'Touche un objet pour l’ajouter. Fais-le glisser pour le déplacer.'
    return 'Touche un choix et regarde ta chambre changer !'
  }

  function renderScene() {
    mascot?.destroy()
    const colors = categories.room
      .filter(({ key, preset }) => key !== 'objects' && !preset)
      .map(({ key, options }) => tokens(key, options[optionIndex(options, bedroom[key])]))
    scene.style.cssText = colors.join('')
    const sky = optionIndex(skies, bedroom.sky)
    scene.dataset.sky = sky
    scene.dataset.wall = optionIndex(walls, bedroom.wall)
    scene.dataset.floor = optionIndex(floors, bedroom.floor)
    scene.dataset.bed = optionIndex(beds, bedroom.bed)
    scene.dataset.rug = optionIndex(rugs, bedroom.rug)
    scene.classList.toggle('is-dressing', mode === 'owl')
    scene.innerHTML = `
      <div class="house-wall" aria-hidden="true"></div>
      <div class="house-floor" aria-hidden="true"></div>
      ${scene.dataset.wall === '5' ? '<div class="house-garland" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' : ''}
      <div class="house-window" aria-hidden="true"><i></i><b></b></div>
      <div class="house-shelf" aria-hidden="true"><span>📚</span><span>${scene.dataset.wall === '5' ? '🎁' : '🌿'}</span></div>
      <div class="house-rug" aria-hidden="true"></div>
      <div class="house-bed" aria-hidden="true"><i class="house-headboard"></i><i class="house-mattress"></i><i class="house-pillow"></i><i class="house-duvet"></i></div>
      <button class="house-owl mascot-wrap" type="button" aria-label="Parler à Pirouette" data-house-owl>${mascotSvg()}</button>
      ${bedroom.objects.map(({ item, x, y }, index) => {
        const { name, icon, art } = decorations[item]
        return `<button class="house-prop" type="button" data-prop="${index}"${art ? ` data-art="${art}"` : ''} aria-pressed="${selected === index}" aria-label="${name}" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight" style="--x:${x}%;--y:${y}%"><span aria-hidden="true">${art === 'wreath' ? '' : icon}</span></button>`
      }).join('')}
      ${moving ? '<div class="house-placement" aria-hidden="true"></div>' : ''}`
    mascot = bindMascot(scene.querySelector('[data-house-owl]'))
  }

  function renderControls() {
    const { name, options, preset, art, more } = currentCategory()
    const current = mode === 'room' ? bedroom : outfit
    const objects = categoryKey === 'objects'
    const active = preset
      ? options.findIndex(({ values }) => Object.entries(values).every(([key, value]) => (current[key] ?? 0) === value))
      : optionIndex(options, current[categoryKey])
    const order = objects ? decorationOrder : options.map((_, index) => index)
    const scrollTop = renderedCategory === categoryKey
      ? editor.querySelector('.house-swatches').scrollTop
      : 0
    renderedCategory = categoryKey
    editor.innerHTML = `
      <div class="house-modes" role="group" aria-label="Que veux-tu personnaliser ?">
        <button type="button" data-mode="room" aria-pressed="${mode === 'room'}"><span aria-hidden="true">🛏️</span> Ma chambre</button>
        <button type="button" data-mode="owl" aria-pressed="${mode === 'owl'}"><span aria-hidden="true">🦉</span> Mon hibou</button>
      </div>
      <div class="house-categories" data-section="${mode}" role="group" aria-label="À personnaliser">
        ${categories[mode].map(({ key, name, icon }) => `<button type="button" data-category="${key}" aria-pressed="${categoryKey === key}"><span aria-hidden="true">${icon}</span>${name}</button>`).join('')}
      </div>
      <div class="house-options">
        <h2>${name}</h2>
        <div class="house-swatches${preset ? ' house-presets' : ''}" data-section="${mode}">
          ${order.map((index) => {
            const { name, icon, color, accent, values } = options[index]
            // Un habit se choisit en image ; une tenue montre son vêtement.
            const drawing = art && (values ? values.clothes : index)
            return `<button type="button" data-option="${index}"
            ${objects ? (bedroom.objects.length >= MAX_DECORATIONS ? 'disabled' : '') : `aria-pressed="${index === active}"`}>
            <span class="house-swatch${drawing ? ' is-drawn' : ''}" aria-hidden="true"${color && !drawing ? ` style="--sample:${color};--sample-accent:${accent}"` : ''}>${drawing ? `<img src="${piece(`${art}-${drawing}`)}" alt="" />` : icon}</span>
            <span>${name}</span></button>`
          }).join('')}
          ${more ? `<h3>${more.name}</h3>${more.options.map(({ name, color, accent }, index) => `<button type="button" data-more="${index}"
            aria-pressed="${index === optionIndex(more.options, current[more.key])}">
            <span class="house-swatch" aria-hidden="true" style="--sample:${color};--sample-accent:${accent}"></span>
            <span>${name}</span></button>`).join('')}` : ''}
        </div>
        ${objects && bedroom.objects.length >= MAX_DECORATIONS ? '<p>La chambre est pleine. Enlève un objet pour en ajouter un autre.</p>' : ''}
      </div>`

    editor.querySelector('.house-swatches').scrollTop = scrollTop

    const item = selected >= 0 ? decorations[bedroom.objects[selected].item] : null
    caption.innerHTML = item ? `
      <span class="house-tip"><strong>${item.name}</strong> · ${moving ? 'Touche sa nouvelle place.' : 'Fais-le glisser ou touche Déplacer.'}</span>
      <div class="house-actions">
        <button type="button" data-move>${moving ? 'Annuler' : '✥ Déplacer'}</button>
        <button type="button" data-remove>✕ Enlever</button>
      </div>` : `<span class="house-tip">${instruction()}</span>`
  }

  function paint(focus) {
    renderScene()
    renderControls()
    if (focus) app.querySelector(focus)?.focus({ preventScroll: true })
  }

  function saveBedroom() {
    store.updateSettings({ bedroom })
  }

  function saveOutfit() {
    const { hat, ...owl } = outfit
    store.updateSettings({ hat, owl })
  }

  function moveObject(index, position) {
    bedroom.objects[index] = { ...bedroom.objects[index], ...position }
    selected = index
    moving = false
    saveBedroom()
    paint(`[data-prop="${index}"]`)
    status.textContent = `${decorations[bedroom.objects[index].item].name} déplacé.`
    sfx.tap()
  }

  function positionAt(event) {
    const box = scene.getBoundingClientRect()
    return decorationPosition((event.clientX - box.left) * 100 / box.width, (event.clientY - box.top) * 100 / box.height)
  }

  const root = app.querySelector('.house-screen')
  root.addEventListener('click', (event) => {
    if (ignoreClick) return
    const button = event.target.closest('button')
    if (moving && scene.contains(event.target) && event.detail > 0) {
      moveObject(selected, positionAt(event))
    } else if (button?.hasAttribute('data-help') || button?.hasAttribute('data-house-owl')) {
      mascot.mood('love')
      say(instruction())
    } else if (button?.dataset.mode) {
      mode = button.dataset.mode
      categoryKey = categories[mode][0].key
      selected = -1
      moving = false
      paint(`[data-mode="${mode}"]`)
    } else if (button?.dataset.category) {
      categoryKey = button.dataset.category
      selected = -1
      moving = false
      paint(`[data-category="${categoryKey}"]`)
    } else if (button?.dataset.more !== undefined) {
      const { key, options } = currentCategory().more
      const index = Number(button.dataset.more)
      outfit = { ...outfit, [key]: index }
      saveOutfit()
      paint(`[data-more="${index}"]`)
      mascot.mood('happy', 620)
      status.textContent = options[index].name
      sfx.tap()
    } else if (button?.dataset.option !== undefined) {
      const index = Number(button.dataset.option)
      const { name, values } = currentCategory().options[index]
      const change = values ?? { [categoryKey]: index }
      if (categoryKey === 'objects') {
        if (bedroom.objects.length >= MAX_DECORATIONS) return
        const positions = [
          [13, 74], [72, 76], [62, 33], [22, 32], [89, 84], [48, 84],
          [78, 42], [87, 30], [49, 32], [56, 58], [14, 88], [91, 61],
        ]
        const [x, y] = positions.find(([x, y]) => !bedroom.objects.some((o) => Math.abs(o.x - x) < 10 && Math.abs(o.y - y) < 12))
          ?? positions[bedroom.objects.length % positions.length]
        bedroom.objects.push({ item: index, x, y })
        selected = bedroom.objects.length - 1
        moving = false
        saveBedroom()
      } else if (mode === 'owl') {
        outfit = { ...outfit, ...change }
        saveOutfit()
      } else {
        bedroom = { ...bedroom, ...change }
        saveBedroom()
      }
      const full = categoryKey === 'objects' && bedroom.objects.length === MAX_DECORATIONS
      paint(full ? '[data-remove]' : `[data-option="${index}"]`)
      if (mode === 'owl') mascot.mood('happy', 620)
      status.textContent = name
      sfx.tap()
    } else if (button?.dataset.prop !== undefined) {
      selected = Number(button.dataset.prop)
      paint(`[data-prop="${selected}"]`)
    } else if (button?.hasAttribute('data-move')) {
      moving = !moving
      paint('[data-move]')
      if (moving) say(instruction())
    } else if (button?.hasAttribute('data-remove')) {
      bedroom.objects.splice(selected, 1)
      selected = -1
      moving = false
      saveBedroom()
      paint(mode === 'room' && categoryKey === 'objects' ? '[data-option="0"]' : '[data-mode][aria-pressed="true"]')
      status.textContent = 'Objet enlevé.'
      sfx.tap()
    }
  })

  scene.addEventListener('keydown', (event) => {
    const prop = event.target.closest('[data-prop]')
    const offset = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[event.key]
    if (!prop || !offset) return
    event.preventDefault()
    const index = Number(prop.dataset.prop)
    const { x, y } = bedroom.objects[index]
    moveObject(index, decorationPosition(x + offset[0], y + offset[1]))
  })

  scene.addEventListener('pointerdown', (event) => {
    const prop = event.target.closest('[data-prop]')
    if (!prop || moving || event.button !== 0 || drag) return
    drag = { prop, id: event.pointerId, x: event.clientX, y: event.clientY }
    prop.setPointerCapture(event.pointerId)
  })
  scene.addEventListener('pointermove', (event) => {
    if (!drag || drag.id !== event.pointerId) return
    if (!drag.position && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return
    drag.prop.classList.add('is-dragging')
    drag.position = positionAt(event)
    drag.prop.style.setProperty('--x', `${drag.position.x}%`)
    drag.prop.style.setProperty('--y', `${drag.position.y}%`)
  })
  scene.addEventListener('pointerup', (event) => {
    if (drag?.id !== event.pointerId) return
    const { prop, position } = drag
    drag = null
    if (!position) return
    ignoreClick = true
    moveObject(Number(prop.dataset.prop), position)
    setTimeout(() => { ignoreClick = false }, 0)
  })
  scene.addEventListener('pointercancel', (event) => {
    if (drag?.id !== event.pointerId) return
    drag = null
    renderScene()
  })

  paint()
  say('Choisis une couleur pour ta chambre, ou habille Pirouette.')
  return () => mascot.destroy()
}
