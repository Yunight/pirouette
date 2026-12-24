// La question ne donne pas la réponse : ni par la voix, ni par le dessin.
import { describe, expect, it } from 'vitest'
import home from '../src/data/voix/accueil.json'
import everywhere from '../src/data/voix/partout.json'
import { GAMES, GAMES_BY_ID } from '../src/games/index.js'
import { planClips } from '../src/lib/clip-plan.js'
import { namingStart } from '../src/lib/said-cards.js'
import { cleanForSpeech, splitPauses } from '../src/lib/speech-text.js'

const draw = (id, level, n = 200) => Array.from({ length: n }, () => GAMES_BY_ID[id].makeQuestion(level, { recent: [] }))

describe('la réponse reste à trouver', () => {
  for (const id of ['graine', 'cycle', 'journee', 'semaine']) {
    it(`${id} : la voix dit les étapes dans l’ordre des cartes, pas dans le bon ordre`, () => {
      for (const level of [1, 2, 4, 6]) {
        const questions = draw(id, level)
        for (const q of questions) expect(q.speech.split(' | ').slice(1)).toEqual(q.names)
        // Les cartes sont mélangées : la même suite est annoncée de plusieurs façons.
        const orders = new Map()
        for (const q of questions) orders.set(q.key, (orders.get(q.key) ?? new Set()).add(q.speech))
        expect([...orders.values()].some((said) => said.size > 1)).toBe(true)
      }
    })
  }

  it('les mois : une fête n’a jamais le dessin de son mois', () => {
    for (const level of [1, 2, 3]) {
      for (const q of draw('mois', level)) expect(q.choices.filter((c) => q.visual.includes(c.value[0])).map((c) => c.value[1])).toEqual([])
    }
  })

  it('les émotions : « surprise » n’est jamais proposée avec « joie »', () => {
    const surprises = [1, 5, 8, 10].flatMap((level) => draw('emotions', level)).filter((q) => q.answer.includes('surprise'))
    expect(surprises.length).toBeGreaterThan(20)
    for (const q of surprises) expect(q.choices.some((c) => c.value.includes('joie'))).toBe(false)
  })
})

describe('la carte brille quand la voix la nomme', () => {
  const parts = (q) => splitPauses(q.speech)
  it('trouve l’énumération, après la question', () => {
    expect(namingStart(['Dans quel mois est-ce ?', 'Noël', 'juin', 'mars'], ['juin', 'mars'])).toBe(2)
    expect(namingStart(['Voici', 'loup', 'roue.', 'Maintenant, touche', 'roue.'], ['loup', 'roue'])).toBe(1)
  })
  it('ne montre jamais une réponse nommée seule', () => {
    expect(namingStart(['Touche', 'le triangle !'], ['le rectangle', 'le triangle'])).toBe(-1)
    expect(namingStart(['Remets', 'mars', 'juin'], ['juin', 'mars'])).toBe(-1)
  })
  for (const id of ['mois', 'habitats', 'contraires', 'graine']) {
    it(`${id} : toutes les cartes sont nommées dans leur ordre`, () => {
      for (const q of draw(id, 5, 50)) {
        const names = q.names ?? q.choices.map((c) => c.aria ?? c.label.match(/<small>(.*)<\/small>/)[1])
        expect(namingStart(parts(q), names)).toBeGreaterThan(0)
      }
    })
  }
  it('la voix enregistrée sait dire le nom de chaque jeu', () => {
    const known = { ...home, ...everywhere }
    const missing = GAMES.filter((g) => !planClips([cleanForSpeech(`${g.title}.`)], 600, (key) => Object.hasOwn(known, key)))
    expect(missing.map((g) => g.title)).toEqual([])
  })
})
