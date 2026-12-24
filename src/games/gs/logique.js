import { game, quiz, picture } from './kit.js'
import { pick, sample, shuffle } from '../../lib/utils.js'

const groups = {
  animaux: ['🐱', '🐰', '🐶', '🐸', '🐼', '🐷'],
  fruits: ['🍎', '🍌', '🍓', '🍇', '🍐', '🍍'],
  véhicules: ['🚗', '✈️', '🚲', '🚂', '🚌', '🚀'],
  vêtements: ['👕', '👖', '🧦', '🧥', '👗', '🧤'],
}
const objects = Object.values(groups).flat()
/** Des objets posés côte à côte, chacun sur sa carte. */
const things = (row) => `<div class="things" style="--n:${row.length > 5 ? Math.ceil(row.length / 2) : row.length}">${row.map((x) => `<span>${x}</span>`).join('')}</div>`
function missing(l) {
  const row = sample(objects, 3 + Math.floor(l / 2))
  const lost = pick(row)
  const q = quiz(
    row.join(''),
    'Qui a disparu ?',
    things(row),
    lost,
    objects.filter((x) => !row.includes(x)),
    2 + Math.floor(l / 3),
  )
  q.prompt = 'Regarde les objets, puis touche « Cacher ».'
  q.speech = q.prompt
  q.onMount = ({ visual, choices }, api) => {
    const panel = choices.firstElementChild
    panel.style.display = 'none'
    const hide = document.createElement('button')
    hide.className = 'btn btn-primary btn-xl rounded-full shadow-pop mx-auto flex'
    hide.textContent = '🙈 Cacher'
    choices.append(hide)
    hide.onclick = () => {
      hide.remove()
      panel.style.display = ''
      visual.innerHTML = things(row.map((x) => (x === lost ? '❓' : x)))
      const instruction = 'Touche l’objet qui a disparu.'
      api.instruction(instruction)
      api.say(instruction)
    }
  }
  return q
}
const tones = ['🔴', '🔵', '🟢', '🟡', '🟣']
let audio
function note(i) {
  if (!globalThis.AudioContext) return
  audio ??= new AudioContext()
  audio.resume()
  const tone = audio.createOscillator(),
    gain = audio.createGain()
  tone.frequency.value = [262, 330, 392, 523, 659][i]
  gain.gain.value = 0.12
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.36)
  tone.connect(gain).connect(audio.destination)
  tone.start()
  tone.stop(audio.currentTime + 0.4)
}
function rhythm(l) {
  const palette = tones.slice(0, 2 + Math.floor(l / 3))
  const order = Array.from({ length: 2 + Math.floor(l / 2) }, () => pick(palette))
  const prompt = 'Touche la note pour commencer.'
  return {
    type: 'custom',
    key: order.join(''),
    prompt,
    speech: prompt,
    mount({ visual, choices }, api) {
      visual.innerHTML = '<button class="btn btn-primary btn-xl rounded-full shadow-pop">🎵 Écouter</button>'
      const play = visual.querySelector('button')
      choices.innerHTML = `<div class="gs-row gs-tools">${palette.map((x, i) => `<button disabled class="btn note-key" aria-label="Note ${i + 1}">${x}</button>`).join('')}</div>`
      const keys = [...choices.querySelectorAll('button')]
      let step = 0
      function flash(i) {
        if (api.sound) note(i)
        // En mode calme, le changement de couleur reste nécessaire pour jouer sans le son.
        keys[i].animate([{ transform: api.calm?.() ? 'none' : 'scale(1.25)', backgroundColor: '#fde068' }, { transform: 'none' }], 430)
      }
      play.onclick = async () => {
        if (api.locked()) return
        play.disabled = true
        api.instruction('Regarde les couleurs qui s’allument.')
        step = 0
        keys.forEach((b) => (b.disabled = true))
        for (const x of order) {
          if (!play.isConnected || api.locked()) return
          flash(palette.indexOf(x))
          await api.sleep(680 - l * 15)
        }
        play.disabled = false
        play.textContent = '🎵 Réécouter'
        keys.forEach((b) => (b.disabled = false))
        const instruction = 'À toi ! Touche les couleurs dans le même ordre.'
        api.instruction(instruction)
        api.say(instruction)
      }
      keys.forEach(
        (b, i) =>
          (b.onclick = () => {
            if (api.locked()) return
            flash(i)
            if (order[step] !== palette[i]) {
              api.wrong(b, 'On réécoute depuis le début.')
              play.click()
            } else if (++step === order.length) api.correct(b)
          }),
      )
    },
  }
}
function sort(l) {
  const names = sample(Object.keys(groups), Math.min(4, 2 + Math.floor(l / 4)))
  const items = shuffle(names.flatMap((n) => sample(groups[n], 1 + Math.floor((l - 1) / 3))))
  const prompt = 'Touche le panier qui va avec cet objet.'
  return {
    type: 'custom',
    key: items.join(''),
    prompt,
    speech: prompt + ' | ' + names.join(' | '),
    mount({ visual, choices }, api) {
      let i = 0
      visual.innerHTML = picture(items[i])
      choices.innerHTML = `<div class="bins" style="--n:${names.length}">${names.map((n) => `<button class="bin"><span>${groups[n][0]}</span><small>${n}</small></button>`).join('')}</div>`
      choices.querySelectorAll('button').forEach(
        (b, k) =>
          (b.onclick = () => {
            if (api.locked()) return
            if (!groups[names[k]].includes(items[i])) return api.wrong(b, 'Essaie un autre panier.')
            if (++i === items.length) return api.correct(b)
            api.sfx.pop()
            visual.innerHTML = picture(items[i])
          }),
      )
    },
  }
}
export default [
  game(
    'logique',
    'disparu',
    'Qui a disparu ?',
    '🙈',
    'sky',
    'Mémoriser puis identifier un objet absent.',
    ['Trois objets', 'Quatre objets', 'Cinq objets', 'Six objets', 'Sept ou huit objets'],
    missing,
  ),
  game(
    'logique',
    'musique',
    'Écoute et joue',
    '🎵',
    'pink',
    'Reproduire une suite de notes et de couleurs.',
    ['Deux notes', 'Trois notes', 'Quatre notes', 'Cinq notes', 'Six ou sept notes'],
    rhythm,
  ),
  game(
    'logique',
    'tri',
    'Le grand tri',
    '🧺',
    'mint',
    'Classer des objets par catégorie.',
    ['Deux paniers', 'Plusieurs objets', 'Trois catégories', 'Changement de catégories', 'Quatre catégories'],
    sort,
  ),
]
