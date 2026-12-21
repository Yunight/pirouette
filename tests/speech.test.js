import { describe, expect, it } from 'vitest'
import { cleanForSpeech, partAt, partStarts, scoreVoice, splitPauses, voiceQuality } from '../src/lib/speech.js'
import { GAMES } from '../src/games/index.js'
import { ALPHABET, LETTER_NAMES } from '../src/data/letters.js'
import { SYLLABLE_WORDS } from '../src/data/words.js'

const voice = (name, lang = 'fr-FR', extra = {}) => ({ name, lang, voiceURI: name, localService: true, ...extra })

describe('choix de la voix', () => {
  const edgeDenise = voice('Microsoft Denise Online (Natural) - French (France)', 'fr-FR', { localService: false })
  const edgeVivienne = voice('Microsoft Vivienne Multilingual Online (Natural) - French (France)', 'fr-FR', { localService: false })
  const google = voice('Google français', 'fr-FR', { localService: false })
  const hortense = voice('Microsoft Hortense - French (France)')
  const canada = voice('Microsoft Sylvie Online (Natural) - French (Canada)', 'fr-CA', { localService: false })
  const amelie = voice('Amélie', 'fr-FR', { voiceURI: 'com.apple.voice.enhanced.fr-FR.Amelie' })
  const eddy = voice('Eddy (Français (France))')
  const english = voice('Microsoft Aria Online (Natural) - English (United States)', 'en-US')

  it('reconnaît les voix naturelles, standard et robotiques', () => {
    expect(voiceQuality(edgeDenise)).toBe('natural')
    expect(voiceQuality(google)).toBe('natural')
    expect(voiceQuality(amelie)).toBe('natural')
    expect(voiceQuality(hortense)).toBe('standard')
    expect(voiceQuality(eddy)).toBe('robotic')
  })

  it('préfère une voix naturelle de France, puis Google, puis les voix standard', () => {
    const order = [hortense, eddy, google, canada, edgeVivienne, edgeDenise]
      .sort((a, b) => scoreVoice(b) - scoreVoice(a))
      .map((v) => v.name)
    expect(order[0]).toBe(edgeDenise.name)
    expect(order.indexOf(google.name)).toBeLessThan(order.indexOf(hortense.name))
    expect(order.at(-1)).toBe(eddy.name)
    expect(scoreVoice(amelie)).toBeGreaterThan(scoreVoice(hortense))
  })

  it('ignore les voix qui ne parlent pas français', () => {
    expect(scoreVoice(english)).toBeLessThan(0)
  })
})

describe('texte dit à voix haute', () => {
  it('retire les émojis et les espaces en trop', () => {
    expect(cleanForSpeech('Bravo ! ⭐  Super 🎉')).toBe('Bravo ! Super')
    expect(cleanForSpeech('Un 👍🏽 pouce')).toBe('Un pouce')
    expect(cleanForSpeech(null)).toBe('')
  })

  it('retrouve quel élément de la comptine est en train d’être dit', () => {
    const parts = ['a', 'bé', 'double vé', 'iks']
    const sep = ', '
    const text = parts.join(sep)
    const starts = partStarts(parts, sep)
    parts.forEach((p, i) => {
      expect(text.slice(starts[i], starts[i] + p.length)).toBe(p)
      expect(partAt(starts, starts[i])).toBe(i)
    })
    // Le 2e mot de « double vé » appartient toujours au 3e élément.
    expect(partAt(starts, text.indexOf('vé'))).toBe(2)
  })
})

describe('écritures lisibles par toutes les voix', () => {
  // Aucun mot français ne commence par « è » ni ne finit par « è », « ê » ou « â » :
  // certaines voix épellent alors le mot (« èl » devient « e accent grave, l »).
  const unreadable = (w) => /^[èêëâàôûùî]/.test(w) || /[èêâ]$/.test(w)
  const spoken = [
    ...ALPHABET.map((l) => [l, LETTER_NAMES[l]]),
    ...SYLLABLE_WORDS.flatMap((x) => x.say.map((syl) => [x.w, syl])),
  ]

  it('chaque lettre a un nom à dire', () => {
    for (const l of ALPHABET) expect(LETTER_NAMES[l], l).toBeTruthy()
  })

  it('aucun nom de lettre ni syllabe n’est une écriture inventée illisible', () => {
    for (const [from, text] of spoken) {
      for (const word of text.split(' ')) expect(unreadable(word), `${from} : « ${word} »`).toBe(false)
    }
  })

  it('évite les vrais mots qui se lisent autrement', () => {
    expect(LETTER_NAMES.E).not.toBe('eu') // « eu » se dit « u » (j'ai eu)
    for (const x of SYLLABLE_WORDS) expect(x.say, x.w).not.toContain('fan') // « fan » se dit comme en anglais
  })
})

describe('nom des lettres', () => {
  it('Q se dit « cu », pas « cou »', () => {
    expect(LETTER_NAMES.Q).toBe('cu')
  })
  it('aucune écriture à la japonaise (ku, ki…) ni accent seul', () => {
    for (const l of ALPHABET) {
      expect(LETTER_NAMES[l], l).not.toMatch(/^k[uiéeo]$/)
      expect(LETTER_NAMES[l], l).not.toMatch(/^[èêà][a-z]/)
    }
  })
})

describe('mots difficiles', () => {
  it('« Pokémon » se dit comme « anémone »', () => {
    expect(cleanForSpeech('Tu as 3 Pokémon !')).toBe('Tu as 3 Pokémone !')
    expect(cleanForSpeech('Mes pokémons')).toBe('Mes Pokémone')
  })

  it('« plus » se dit « plusse » quand on ajoute', () => {
    expect(cleanForSpeech('2 plus 3 ?')).toBe('2 plusse 3 ?')
    expect(cleanForSpeech('3 pommes, plus une pomme.')).toBe('3 pommes, plusse une pomme.')
    expect(cleanForSpeech('5 plus combien, ça fait 9 ?')).toBe('5 plusse combien, ça fait 9 ?')
    expect(cleanForSpeech('Il en a 3 de plus.')).toBe('Il en a 3 de plusse.')
    expect(cleanForSpeech('Combien de morceaux de plus a la grande barre ?')).toBe('Combien de morceaux de plusse a la grande barre ?')
    expect(cleanForSpeech('Où y a-t-il le plus de pommes ?')).toBe('Où y a-t-il le plusse de pommes ?')
    expect(cleanForSpeech("Où y a-t-il le plus d'étoiles ?")).toBe("Où y a-t-il le plusse d'étoiles ?")
    expect(cleanForSpeech("C'est le plus !")).toBe("C'est le plusse !")
    expect(cleanForSpeech("7, c'est plus que 5 !")).toBe("7, c'est plusse que 5 !")
    expect(cleanForSpeech('Plus 2 !')).toBe('Plusse 2 !')
    expect(cleanForSpeech('Et en plus !')).toBe('Et en plusse !')
  })

  it('« plus » reste « plu » devant un adjectif et dans « il n’y a plus »', () => {
    for (const s of [
      "C'est le plus grand !",
      'Laquelle est la plus lourde ?',
      'Elle est plus légère que la bleue.',
      'Pars du plus grand nombre.',
      "Il n'y a plus les trous.",
      "Il n'y en a plus que 3.",
      'On ne le voit plus.',
      'Il grandit de plus en plus.',
    ]) expect(cleanForSpeech(s), s).not.toMatch(/plusse/)
  })
})

describe('silences dans les phrases', () => {
  it('coupe la phrase avant le mot important', () => {
    expect(splitPauses('Par quelle lettre commence le mot | tortue ?')).toEqual(['Par quelle lettre commence le mot', 'tortue ?'])
  })
  it('un « blanc » à la place de la lettre cachée', () => {
    expect(splitPauses('Quelle lettre se cache ? | a, bé, |, dé.')).toEqual(['Quelle lettre se cache ?', 'a, bé,', 'dé.'])
    // Cachée en premier : deux silences de suite.
    expect(splitPauses('Quelle lettre se cache ? | |, bé, cé.')).toEqual(['Quelle lettre se cache ?', '', 'bé, cé.'])
  })
  it('une phrase sans silence reste entière', () => {
    expect(splitPauses('Bravo !')).toEqual(['Bravo !'])
  })
  it('les jeux ne font plus dire « hum hum » (lu « eum-eum »)', () => {
    for (const g of GAMES.filter((x) => x.makeQuestion)) {
      for (let level = 1; level <= (g.levels ?? 1); level++) {
        for (let i = 0; i < 15; i++) {
          const q = g.makeQuestion(level, { recent: [] })
          expect(`${q.speech} ${q.again ?? ''}`, g.id).not.toMatch(/hum hum/)
        }
      }
    }
  })
})
