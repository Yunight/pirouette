// Le français de tout ce que disent et écrivent les jeux : élisions, accords, « plus ».
import { describe, expect, it } from 'vitest'
import { GAMES } from '../src/games/index.js'
import { cleanForSpeech } from '../src/lib/speech.js'
import { de, nb } from '../src/lib/utils.js'

// Toutes les phrases des jeux, à tous les niveaux : ce qui est dit, et ce qui est écrit.
function allTexts(runs = 120) {
  const out = []
  for (const g of GAMES.filter((x) => x.makeQuestion)) {
    for (let level = 1; level <= (g.levels ?? 1); level++) {
      const ctx = { recent: [] }
      for (let i = 0; i < runs; i++) {
        const q = g.makeQuestion(level, ctx)
        ctx.recent = [q.key ?? q.answer, ...ctx.recent].slice(0, 4)
        for (const k of ['prompt', 'reveal', 'speech', 'again', 'success']) {
          if (typeof q[k] === 'string') out.push({ where: `${g.id} niveau ${level} (${k})`, text: q[k].replace(/<[^>]+>/g, ''), spoken: !['prompt', 'reveal'].includes(k) })
        }
      }
    }
  }
  return out
}
const TEXTS = allTexts()

describe('le français des jeux', () => {
  it('« de » et l’article s’élident devant une voyelle : « d’étoiles », « l’orange »', () => {
    // « Imprime-le avec » et « de un », « de onze », « de huit » (h aspiré) sont justes.
    const missing = /(?<![\p{L}-])(de|la|le|que)\s+(?!un\b|une\b|onze\b|huit\b|h)[aeiouyéèêàâîôûœ]/iu
    const bad = TEXTS.filter((t) => missing.test(t.text))
    expect(bad.slice(0, 5).map((t) => `${t.where} : ${t.text}`)).toEqual([])
  })

  it('pas de « de le », « de les », « à le », « à les »', () => {
    const bad = TEXTS.filter((t) => /(?<!\p{L})(de|à)\s+les?\s/iu.test(t.text))
    expect(bad.slice(0, 5).map((t) => `${t.where} : ${t.text}`)).toEqual([])
  })

  it('la voix dit « plusse » pour ajouter : jamais « plus » devant un nombre, ni « de plus » prononcé « de plu »', () => {
    const bad = TEXTS.filter((t) => t.spoken).map((t) => ({ ...t, said: cleanForSpeech(t.text) }))
      .filter((t) => /\bplus\s+(\d|un\b|une\b|combien\b)|\bde plus\b(?!\s+en)|\ble plus\s*(de\b|d'|[!?.])/i.test(t.said))
    expect(bad.slice(0, 5).map((t) => `${t.where} : ${t.said}`)).toEqual([])
  })

  it('un nombre en 1 devant un nom féminin : « une », « vingt-et-une »', () => {
    expect(nb(1, true)).toBe('une')
    expect(nb(21, true)).toBe('vingt-et-une')
    expect(nb(81, true)).toBe('quatre-vingt-une')
    expect(nb(11, true)).toBe('11')
    expect(nb(71, true)).toBe('71')
    expect(nb(21)).toBe('21')
    const bad = TEXTS.filter((t) => t.spoken && /(?<![\d,])\b[2-9]1\s+perles/.test(t.text))
    expect(bad.map((t) => t.text)).toEqual([])
  })

  it('« de » devant un nom', () => {
    expect(de('pommes')).toBe('de pommes')
    expect(de('étoiles')).toBe("d'étoiles")
    expect(de('Emma')).toBe("d'Emma")
    expect(de('haricots')).toBe('de haricots')
    expect(de('le chat')).toBe('du chat')
    expect(de('les bananes')).toBe('des bananes')
    expect(de('la pomme')).toBe('de la pomme')
    expect(de("l'avion")).toBe("de l'avion")
  })
})
