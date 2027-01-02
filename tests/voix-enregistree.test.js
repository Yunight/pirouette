// La voix enregistrée : elle doit savoir dire chaque jeu et chaque écran, seule.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { letterPack, LETTER_GAMES, phrasesOf, worldPack } from '../scripts/voix/morceaux.mjs'
import index from '../src/data/voix/lettres.json'
import en from '../src/data/voix/en.json'
import zh from '../src/data/voix/zh.json'
import everywhere from '../src/data/voix/partout.json'
import { STICKERS } from '../src/data/stickers.js'
import { SYLLABLE_WORDS } from '../src/data/words.js'
import { GAMES, GAMES_BY_ID } from '../src/games/index.js'
import { clipKey, planClips } from '../src/lib/clip-plan.js'
import { packName, stretchSamples } from '../src/lib/clips.js'
import { hint } from '../src/lib/hints.js'
import { cleanForSpeech, splitPauses } from '../src/lib/speech.js'

const planWith = (parts, entries) => planClips(parts, 600, (key) => Object.hasOwn(entries, key))
const plan = (text) => planWith(splitPauses(text).map(cleanForSpeech), index)
const said = (text) => plan(text)?.map((c) => c.key)

describe('les morceaux enregistrés', () => {
  const folder = new URL('../src/data/voix/', import.meta.url)
  const packs = readdirSync(folder).filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', ''))
  const worldOf = (name) => (name === 'langage' ? 'lettres' : name)
  const read = (name) => JSON.parse(readFileSync(new URL(`${name}.json`, folder), 'utf8'))

  it('chaque jeu qui pose des questions en français a son paquet', () => {
    const withPack = GAMES.filter((g) => g.makeQuestion && !['chinois', 'anglais'].includes(g.world)).map(packName).concat('accueil', 'partout', 'album', 'en', 'zh')
    expect([...new Set(withPack)].filter((name) => !packs.includes(name))).toEqual([])
  })

  for (const name of packs) {
    it(`${name} : l’index et le fichier son correspondent à la liste`, () => {
      const pieces = name === 'lettres' ? letterPack() : worldPack(worldOf(name))
      const entries = read(name)
      expect(Object.keys(entries).sort()).toEqual(pieces.map((p) => clipKey(p.text)).sort())
      let end = 0
      for (const [from, to] of Object.values(entries).sort((a, b) => a[0] - b[0])) {
        expect(from).toBe(end)
        expect(to).toBeGreaterThan(from)
        end = to
      }
      expect(end).toBe(statSync(new URL(`${name}.mp3`, folder)).size)
    }, 30000)

    if (name !== 'lettres') {
      it(`${name} : toutes les phrases de ce monde sont dites par la voix enregistrée`, () => {
        const entries = name === 'partout' ? { ...read('accueil'), ...read(name) } : read(name)
        // Le même bout revient dans beaucoup de phrases : chacun n'est cherché qu'une fois.
        const parts = new Set(phrasesOf(worldOf(name)).flat().filter((part) => clipKey(part)))
        const missing = [...parts].filter((part) => !planWith([part], entries))
        expect(missing.slice(0, 5)).toEqual([])
      }, 30000)
    }
  }

  it('album : le nom puis la description de chaque autocollant, chacun d’un trait', () => {
    const entries = { ...read('partout'), ...read('album') }
    const pieces = STICKERS.map((s) => planWith(splitPauses(`${s.n} ! ${s.d}`).map(cleanForSpeech), entries)?.length)
    expect(STICKERS.filter((_, i) => pieces[i] !== 2).map((s) => s.id)).toEqual([])
  })

  it('chaque syllabe d’un mot découpé a son moment, dans l’ordre', () => {
    for (const { say } of SYLLABLE_WORDS.filter((x) => x.say.length > 1)) {
      const times = index[say.join(', ')][2]
      expect(times, say.join()).toHaveLength(say.length)
      times.slice(1).forEach((t, i) => expect(t, say.join()).toBeGreaterThan(times[i] + 0.1))
    }
  })

  for (const id of LETTER_GAMES) {
    it(`${id} : toutes les phrases sont dites par la voix enregistrée, à tous les niveaux`, () => {
      const missing = new Set()
      const game = GAMES_BY_ID[id]
      for (let level = 1; level <= game.levels; level++) {
        for (let n = 0; n < 400; n++) {
          const q = game.makeQuestion(level, { recent: [] })
          const speech = q.speech ?? q.prompt
          const help = hint(id, q) ?? 'Oups ! Essaie encore.'
          for (const text of [speech, `Bravo ! ${q.success ?? ''}`, `${help} ${q.again ?? ''}`, `Oups ! Essaie encore. ${q.again ?? ''}`, `${help} | ${speech}`]) {
            if (!plan(text)) missing.add(text)
          }
        }
      }
      expect([...missing].slice(0, 5)).toEqual([])
    })
  }
})

describe('l’assemblage', () => {
  it('prend le plus long morceau, et sépare « et » et « ou » du mot qui suit', () => {
    expect(said('cho, co, la ! 3 syllabes !')).toEqual(['cho, co, la', '3 syllabes'])
    expect(said('ba, lon, et la, pin ! 4 syllabes en tout !')).toEqual(['ba, lon', 'et', 'la, pin', '4 syllabes en tout'])
    expect(said('chat, panda, ou mouton ?')).toEqual(['chat', 'panda', 'ou', 'mouton'])
  })

  it('coupe une phrase en ses morceaux, du plus long au plus court', () => {
    expect(said('Fusée commence par la lettre effe !')).toEqual(['fusée', 'commence par la lettre', 'effe'])
    expect(said('Sapin sans sa, c’est pain.')).toEqual(['sapin', 'sans', 'sa', "c'est", 'pain'])
  })

  it('garde les silences voulus', () => {
    const [first, word] = plan('Écoute : | chat.')
    expect(first.gap).toBe(0)
    expect(word.gap).toBeGreaterThanOrEqual(600)
  })

  it('un seul mot inconnu : toute la phrase revient à la voix de l’appareil', () => {
    expect(plan('Bravo ! Tu as gagné un autocollant !')).toBeNull()
  })

  it('changer la vitesse garde la durée attendue et la hauteur', () => {
    const rate = 24000
    const tone = Float32Array.from({ length: rate }, (_, i) => Math.sin((2 * Math.PI * 220 * i) / rate))
    const crossings = (s) => s.reduce((n, x, i) => n + (i > 0 && s[i - 1] < 0 && x >= 0 ? 1 : 0), 0)
    for (const speed of [0.67, 1.33]) {
      const out = stretchSamples(tone, speed, rate)
      expect(out.length / rate).toBeCloseTo(1 / speed, 1)
      expect(crossings(out) / (1 / speed)).toBeGreaterThan(205)
      expect(crossings(out) / (1 / speed)).toBeLessThan(235)
    }
  })
})

describe('la voix enregistrée dans le navigateur', () => {
  afterEach(() => vi.unstubAllGlobals())

  /** Un faux appareil : played = sons joués, spoken = phrases de la voix de l'appareil. */
  async function open({ online = true } = {}) {
    vi.resetModules()
    const played = []
    const spoken = []
    const synth = { getVoices: () => [], addEventListener() {}, resume() {}, cancel() {}, speak(u) { spoken.push(u.text); setTimeout(() => (u.onstart(), u.onend()), 5) } }
    class Context {
      state = 'running'
      decodeAudioData = async (data) => ({ duration: 0.01, size: data.byteLength })
      createBufferSource() {
        const source = { connect() {}, start() { played.push(source.buffer.size); source.t = setTimeout(() => source.onended?.(), 10) }, stop() { clearTimeout(source.t) } }
        return source
      }
    }
    vi.stubGlobal('window', { speechSynthesis: synth, AudioContext: Context })
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(text) { this.text = text } })
    vi.stubGlobal('fetch', vi.fn(async () => (online ? { ok: true, arrayBuffer: async () => new ArrayBuffer(9e6) } : Promise.reject(new Error('hors ligne')))))
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const speech = await import('../src/lib/speech.js')
    const { useClips } = await import('../src/lib/clips.js')
    return { ...speech, useClips, played, spoken }
  }
  const size = (k) => index[k][1] - index[k][0]

  it('elle parle à la place de l’appareil, dans les jeux et ailleurs, sauf pour une phrase inconnue', async () => {
    const { say, useClips, played, spoken } = await open()
    const outside = (k) => everywhere[k][1] - everywhere[k][0]
    await say('Bravo !')
    useClips(GAMES_BY_ID.syllabes)
    expect(await say('Super ! chat, 2 syllabes !')).toBe(true)
    useClips(null)
    await say('Génial !')
    expect(played).toEqual([outside('bravo'), size('super'), size('chat'), size('2 syllabes'), outside('génial')])
    expect(spoken).toEqual([])
    await say('Coucou Zébulon !')
    expect(spoken).toEqual(['Coucou Zébulon !'])
  })

  it('un mot chinois ou anglais est dit par la voix enregistrée, sans voix de ce pays sur l’appareil', async () => {
    const { sayEn, played, spoken } = await open()
    const { sayZh, zhApproximate } = await import('../src/lib/zh.js')
    expect(zhApproximate()).toBe(false)
    expect(await sayZh({ approx: 'i', zh: '一' })).toBe(true)
    expect(await sayEn('cat', { translation: 'Cherche le chat.' })).toBe(true)
    expect(played).toEqual([zh.一, en.cat].map(([from, to]) => to - from))
    expect(spoken).toEqual([])
  })

  it('avec la voix de l’appareil : une prononciation approchée, et la traduction du mot anglais', async () => {
    const { sayEn, played, spoken } = await open()
    const { store } = await import('../src/lib/store.js')
    const { sayZh, zhApproximate } = await import('../src/lib/zh.js')
    store.updateSettings({ recordedVoice: false })
    expect(zhApproximate()).toBe(true)
    await sayZh({ approx: 'i', zh: '一' })
    await sayEn('cat', { translation: 'Cherche le chat.' })
    expect(spoken).toEqual(['i', 'Cherche le chat.'])
    expect(played).toEqual([])
  })

  it('les étapes de l’aventure et le choix de l’animal sont enregistrés', async () => {
    const { say, spoken } = await open()
    await say('Le village. Pirouette prépare un goûter pour ses amis.')
    await say('Tu as choisi le tigre !')
    expect(spoken).toEqual([])
  })

  it('les comptines (nombres et alphabet) s’allument morceau par morceau', async () => {
    const { sayVerses, played, spoken } = await open()
    const { LETTER_NAMES } = await import('../src/data/letters.js')
    const numbers = [0, 10, 20].map((from) => Array.from({ length: 10 }, (_, i) => String(from + i + 1)))
    const letters = ['ABCDEFG', 'HIJKLMNOP', 'QRSTUV', 'WXYZ'].map((p) => p.split('').map((k) => LETTER_NAMES[k]))
    for (const verses of [numbers, letters]) {
      const lit = []
      expect(await sayVerses(verses, { onPart: (v, i) => lit.push(verses[v][i]) })).toBe(true)
      expect(lit).toEqual(verses.flat())
    }
    expect(played).toHaveLength(56)
    expect(spoken).toEqual([])
  })

  it('les parents peuvent remettre la voix de l’appareil', async () => {
    const { say, useClips, played, spoken } = await open()
    const { store } = await import('../src/lib/store.js')
    store.updateSettings({ recordedVoice: false })
    useClips(GAMES_BY_ID.syllabes)
    await say('Bravo !')
    expect(spoken).toEqual(['Bravo !'])
    expect(played).toEqual([])
    expect(fetch).not.toHaveBeenCalled()
  })

  it('le fichier ne se charge pas : la voix de l’appareil dit la phrase', async () => {
    const { say, sayList, useClips, played, spoken } = await open({ online: false })
    useClips(GAMES_BY_ID.syllabes)
    expect(await say('Bravo !')).toBe(true)
    expect(await sayList(['ba', 'lon'])).toBe(true)
    expect(played).toEqual([])
    expect(spoken).toEqual(['Bravo !', 'ba, lon'])
  })

  it('une phrase coupée s’arrête et ne compte pas comme finie', async () => {
    const { say, stopSpeech, useClips, played } = await open()
    useClips(GAMES_BY_ID.syllabes)
    const first = say('Super ! chat, 2 syllabes !')
    await vi.waitFor(() => expect(played).toHaveLength(1), { interval: 1 })
    stopSpeech()
    expect(await first).toBe(false)
    expect(played).toHaveLength(1)
  })

  it('frappe avec moi : chaque syllabe s’allume, une seule fois', async () => {
    const { sayList, useClips, played } = await open()
    useClips(GAMES_BY_ID.syllabes)
    const lit = []
    expect(await sayList(['pa', 'pi', 'yon'], { rate: 0.75, onPart: (i) => lit.push(i) })).toBe(true)
    expect(played).toEqual([size('pa, pi, yon')])
    expect(lit).toEqual([0, 1, 2])
  })
})
