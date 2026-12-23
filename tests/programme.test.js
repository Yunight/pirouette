// Les jeux ajoutés d'après le programme de grande section 2026 : le contenu est juste et jouable à l'oreille.
import { describe, expect, it } from 'vitest'
import { GAMES_BY_ID } from '../src/games/index.js'
import { LISTENING, QUESTION_KINDS } from '../src/data/histoires-lues.js'
import { SYLLABLE_WORDS } from '../src/data/words.js'
import { MONTHS } from '../src/games/gs/explorer.js'
import { OPPOSITES, WITHOUT_FIRST, WITHOUT_LAST } from '../src/games/gs/mots.js'
import { playByTrial } from './helpers.js'

const NEW = ['ecoute-histoire', 'syllabes-magiques', 'je-lis', 'contraires', 'familles-mots', 'mois', 'eau', 'corps-animaux', 'lieux', 'prudence']
const draw = (id, level, n = 200) => Array.from({ length: n }, () => GAMES_BY_ID[id].makeQuestion(level, { recent: [] }))

describe('programme de grande section', () => {
  for (const id of NEW) {
    it(`${id} : des réponses toutes différentes, et assez de questions pour une partie`, () => {
      for (let level = 1; level <= 10; level++) {
        const questions = draw(id, level)
        expect(new Set(questions.map((q) => q.key)).size, `niveau ${level}`).toBeGreaterThanOrEqual(5)
        for (const q of questions.filter((x) => x.choices)) {
          // Deux dessins pareils pour deux réponses : l'enfant qui ne lit pas ne pourrait pas choisir.
          const pictures = q.choices.map((c) => c.label.split('<small>')[0])
          expect(new Set(pictures).size, `niveau ${level} : ${pictures}`).toBe(pictures.length)
        }
      }
    })

    if (id !== 'je-lis') {
      it(`${id} : la voix dit toutes les réponses`, () => {
        for (let level = 1; level <= 10; level++) {
          for (const q of draw(id, level, 60).filter((x) => x.choices)) {
            for (const c of q.choices) expect(q.speech, `niveau ${level}`).toContain(c.aria)
            expect(q.reveal, `niveau ${level}`).toBeTruthy()
          }
        }
      })
    }
  }

  it('écoute l’histoire : cinq questions par histoire, trois réponses différentes', () => {
    for (const s of LISTENING) {
      for (const kind of QUESTION_KINDS) {
        const [question, ...answers] = s[kind]
        expect(question, s.id).toMatch(/\?$/)
        expect(answers, `${s.id} ${kind}`).toHaveLength(3)
      }
    }
  })

  it('sans la voix, l’histoire et la consigne complète sont écrites', () => {
    for (let level = 1; level <= 10; level++) {
      for (const q of draw('ecoute-histoire', level, 60)) {
        const story = LISTENING.find((s) => s.id === q.key.split(' ')[0])
        expect(q.reveal).toContain(story.text)
      }
    }
    for (const q of draw('syllabes-magiques', 3, 60)) expect(q.reveal).toContain(q.key.split(' - ')[0])
  })

  it('syllabes magiques : la syllabe enlevée est bien au début ou à la fin du mot', () => {
    const plain = (w) => w.normalize('NFD').replace(/\p{M}/gu, '')
    for (const [word, , , , cut] of WITHOUT_FIRST) expect(plain(word).startsWith(plain(cut)), word).toBe(true)
    for (const [word, , rest] of WITHOUT_LAST) expect(plain(word)[0], word).toBe(plain(rest)[0])
    for (const level of [9, 10]) {
      for (const q of draw('syllabes-magiques', level)) {
        const [a, b] = q.answer[1].split(' et ').map((w) => SYLLABLE_WORDS.find((x) => x.w === w))
        expect(q.key).toBe(a.say[0] + b.say[1])
      }
    }
  })

  it('je lis : la consigne ne dit jamais la réponse', () => {
    for (let level = 5; level <= 10; level++) {
      for (const q of draw('je-lis', level, 60)) {
        expect(q.speech).toBe(q.prompt)
        expect(q.visual.toLowerCase()).toContain(q.key)
      }
    }
  })

  it('les contraires : chaque mot n’est que dans une paire', () => {
    const words = OPPOSITES.flat().map((x) => x[1])
    expect(new Set(words).size).toBe(words.length)
  })

  it('les mois : juste après, juste avant, et dans l’ordre', () => {
    const names = MONTHS.map((m) => m[1])
    for (const level of [4, 5, 6, 7, 8]) {
      for (const q of draw('mois', level)) {
        const [side, from] = q.key.split(' ')
        expect(names.indexOf(q.answer[1]) - names.indexOf(from)).toBe(side === 'après' ? 1 : -1)
      }
    }
    for (const level of [9, 10]) {
      const { screen, api } = playByTrial(GAMES_BY_ID.mois.makeQuestion(level, { recent: [] }))
      expect(api.corrects).toBe(1)
      expect(screen.emptySlots()).toBe(0)
    }
  })

  it('ma semaine : hier et demain', () => {
    const days = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
    for (const level of [7, 8, 9, 10]) {
      for (const q of draw('semaine', level, 60)) {
        const today = days.indexOf(q.prompt.match(/c’est (\S+)\./)[1])
        expect(days.indexOf(q.answer.split(' ')[1]) - today).toBe(/Demain/.test(q.prompt) ? 1 : -1)
      }
    }
  })
})
