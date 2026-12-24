// Mon piano : huit touches de couleur. On invente, ou on suit les touches qui brillent pour jouer un air connu.
import { say } from '../../lib/speech.js'
import { sfx } from '../../lib/sound.js'
import { icon } from '../../components/icon.js'
import { restartAnim } from '../../components/ui.js'
import { lifecycle, showDone, studioTop } from './common.js'
import './creations.css'

export const KEYS = [
  ['do', 261.63, '#ef4b4b'], ['ré', 293.66, '#ff8f2e'], ['mi', 329.63, '#ffc928'], ['fa', 349.23, '#58bf63'],
  ['sol', 392, '#2fb5b0'], ['la', 440, '#3f8cf4'], ['si', 493.88, '#8a63e8'], ['do', 523.25, '#ec6fb0'],
]
// Des airs traditionnels, du domaine public : le numéro de chaque touche.
export const SONGS = [
  { id: 'lune', name: 'Au clair de la lune', emoji: '🌙', notes: [0, 0, 0, 1, 2, 1, 0, 2, 1, 1, 0] },
  { id: 'jacques', name: 'Frère Jacques', emoji: '🔔', notes: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4] },
  { id: 'maman', name: 'Ah ! vous dirai-je, maman', emoji: '⭐', notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
]
const SOUNDS = [
  { id: 'piano', name: 'Le piano', emoji: '🎹', tone: { type: 'triangle', long: 0.8, over: 2 } },
  { id: 'flute', name: 'La flûte', emoji: '🪈', tone: { type: 'sine', long: 0.6, gain: 0.24 } },
  { id: 'cloche', name: 'Les clochettes', emoji: '🔔', tone: { type: 'sine', long: 1.4, over: 2.76, gain: 0.2 } },
]

export function renderPiano(app, game) {
  const life = lifecycle()
  let sound = SOUNDS[0]
  let song = null
  let step = 0
  let played = 0

  app.innerHTML = `
    <div class="screen studio piano-screen">
      ${studioTop(game)}
      <div class="piano-tools">
        <div class="tool-row" aria-label="Le son">${SOUNDS.map((s) => `<button type="button" class="stamp-btn" data-sound="${s.id}" aria-label="${s.name}">${s.emoji}</button>`).join('')}</div>
        <div class="tool-row" aria-label="Les airs">${SONGS.map((s) => `<button type="button" class="stamp-btn song-btn" data-song="${s.id}" aria-label="${s.name}">${s.emoji}${icon('music')}</button>`).join('')}</div>
        <button type="button" class="btn btn-success btn-lg rounded-full shadow-pop" data-finish>${icon('check')} J'ai fini</button>
      </div>
      <div class="piano-song" data-line></div>
      <div class="piano">${KEYS.map(([name, , color], i) => `<button type="button" class="piano-key" data-key="${i}" style="--c:${color};--h:${100 - i * 4}%">${name}</button>`).join('')}</div>
    </div>`
  const $ = (s) => app.querySelector(s)
  const keys = [...app.querySelectorAll('[data-key]')]

  function show() {
    app.querySelectorAll('[data-sound]').forEach((b) => b.classList.toggle('is-on', b.dataset.sound === sound.id))
    app.querySelectorAll('[data-song]').forEach((b) => b.classList.toggle('is-on', b.dataset.song === song?.id))
    $('[data-line]').innerHTML = song ? song.notes.map((n, i) => `<i class="${i < step ? 'is-done' : i === step ? 'is-next' : ''}" style="--c:${KEYS[n][2]}"></i>`).join('') : ''
    keys.forEach((k, i) => k.classList.toggle('is-next', song?.notes[step] === i))
  }
  const finish = (title, speech) =>
    showDone(app, game, life, {
      title, text: 'Quelle belle musique !', speech, againLabel: `${icon('replay')} Encore`,
      again: () => {
        song = null
        step = played = 0
        show()
      },
    })

  function press(i) {
    // Après la fête, les touches jouent encore mais l'air est fini.
    sfx.note(KEYS[i][1], sound.tone)
    restartAnim(keys[i], 'is-played')
    played++
    if (!song || song.notes[step] !== i) return
    step++
    show()
    if (step < song.notes.length) return
    const { name } = song
    song = null
    life.later(() => finish('Bravo !', `Bravo ! Tu as joué | ${name} !`), 700)
  }
  // Au contact du doigt, sans attendre qu'il se lève ; plusieurs doigts peuvent jouer ensemble.
  keys.forEach((k, i) => {
    k.addEventListener('pointerdown', (e) => {
      e.preventDefault()
      press(i)
    })
    k.addEventListener('keydown', (e) => {
      if (!e.repeat && ['Enter', ' '].includes(e.key)) press(i)
    })
  })
  app.querySelectorAll('[data-sound]').forEach((b) =>
    b.addEventListener('click', () => {
      sound = SOUNDS.find((s) => s.id === b.dataset.sound)
      show()
      sfx.note(KEYS[4][1], sound.tone)
    }),
  )
  app.querySelectorAll('[data-song]').forEach((b) =>
    b.addEventListener('click', () => {
      const next = SONGS.find((s) => s.id === b.dataset.song)
      song = song === next ? null : next
      step = 0
      show()
      say(song ? `${song.name}. | Touche la note qui brille.` : 'Invente ta musique !')
    }),
  )
  $('[data-finish]').addEventListener('click', () => {
    if (played < 5) return say('Joue encore un peu, puis touche « J’ai fini ».')
    finish('Bravo !', 'Bravo ! Quelle belle musique !')
  })

  show()
  say('Touche les couleurs pour faire de la musique. Les images avec une note te montrent un air à jouer.')
  return () => life.end()
}
