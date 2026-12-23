// Le français de tout ce que disent et écrivent les jeux : élisions, accords, « plus ».
import { describe, expect, it } from 'vitest'
import { GAMES } from '../src/games/index.js'
import { DRAWINGS } from '../src/data/drawings.js'
import { cleanForSpeech } from '../src/lib/speech.js'
import { bareName, de, itIs, nb, typo } from '../src/lib/utils.js'
import { SEQUENCES, playByTrial } from './helpers.js'

/** Le texte sans les balises ni les pauses « | » : « de | étoiles » devient « de étoiles ». */
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/\|/g, ' ').replace(/\s+/g, ' ').trim()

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
          if (typeof q[k] === 'string') out.push({ where: `${g.id} niveau ${level} (${k})`, text: plain(q[k]), spoken: !['prompt', 'reveal'].includes(k) })
        }
        // Les phrases dites pendant le jeu, quand on range des cartes.
        if (i < 20 && SEQUENCES[g.id]?.includes(level)) {
          const { api } = playByTrial(q)
          for (const text of [...api.said, ...api.wrongs]) out.push({ where: `${g.id} niveau ${level} (pendant le jeu)`, text: plain(text), spoken: true })
        }
      }
    }
  }
  return out
}
const TEXTS = allTexts()

describe('le français des jeux', () => {
  it('« de » et l’article s’élident devant une voyelle : « d’étoiles », « l’orange »', () => {
    // « Imprime-le avec », « de un » (le nombre), « de onze », « de huit » (h aspiré) sont justes, pas « de une case ».
    const missing = /(?<![\p{L}-])(de|la|le|que)\s+(?!une?\b|onze\b|huit\b|h)[aeiouyéèêàâîôûœ]|(?<![\p{L}-])de\s+une?\s+\p{L}/iu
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

  it('balance niveau 8 : « la clé est petite, mais elle est plus lourde »', () => {
    const wins = TEXTS.filter((t) => t.where === 'balance niveau 8 (success)').map((t) => t.text)
    expect(wins.filter((t) => t.startsWith('La ')).length).toBeGreaterThan(0)
    for (const t of wins) {
      expect(t).toMatch(t.startsWith('La ') ? /^La \p{L}+ est (petite|grosse), mais elle est plus (lourde|légère) que /u : /^L\S* ?\p{L}* est (petit|gros), mais il est plus (lourd|léger) que /u)
    }
    // La clé et la plume : « Lequel » serait faux.
    expect(TEXTS.filter((t) => t.where.startsWith('balance niveau 8') && /lequel/i.test(t.text)).map((t) => t.text)).toEqual([])
  })

  it('paquets niveau 8 : « des fraises, rangées dans 2 assiettes, toutes pareilles »', () => {
    const texts = TEXTS.filter((t) => t.where.startsWith('paquets niveau 8'))
    const FEMININE = { rangés: /fraises|fleurs|pommes|bougies/, tous: /assiettes|trousses|boîtes/ }
    for (const { text } of texts.filter((t) => t.where.endsWith('(speech)'))) {
      const [, things, ranged, packs, all] = text.match(/^Il y a (.+), (rangée?s) dans (.+), (tous pareils|toutes pareilles)\./) ?? []
      expect(ranged, text).toBe(FEMININE.rangés.test(things) ? 'rangées' : 'rangés')
      expect(all, text).toBe(FEMININE.tous.test(packs) ? 'toutes pareilles' : 'tous pareils')
    }
    for (const { text } of texts.filter((t) => t.where.endsWith('(prompt)'))) {
      expect(text).toMatch(FEMININE.tous.test(text) ? /pareilles : combien dans chacune \?$/ : /pareils : combien dans chacun \?$/)
    }
  })

  it('paquets niveau 10 : « 1 tout seul », « 3 toutes seules »', () => {
    const texts = TEXTS.filter((t) => t.where === 'paquets niveau 10 (prompt)').map((t) => t.text)
    for (const t of texts) {
      const [, emoji, n, alone] = t.match(/de 10 (\S+) et (\d+) (.+) : combien/)
      const feminine = ['🍓', '🌷', '🍎', '🕯️'].includes(emoji)
      expect(alone, t).toBe(feminine ? (n === '1' ? 'toute seule' : 'toutes seules') : n === '1' ? 'tout seul' : 'tout seuls')
    }
  })

  it('perles et barres : une seule carte, un seul autre ballon', () => {
    const cards = TEXTS.filter((t) => /^perles niveau (5|8) \(speech\)/.test(t.where) && !t.text.includes('et la carte'))
    expect(cards.length).toBeGreaterThan(0)
    expect(TEXTS.filter((t) => /^perles niveau (5|8) \(prompt\)/.test(t.where) && /ces deux cartes/.test(t.text)).length).toBeLessThan(TEXTS.filter((t) => /^perles niveau (5|8) \(prompt\)/.test(t.where)).length)
    // Une phrase commence par une majuscule, et le dernier ballon est « l'autre ».
    expect(TEXTS.filter((t) => /^barres /.test(t.where) && /\. une? /.test(t.text)).map((t) => t.text)).toEqual([])
    const left = (t) => Number(t.text.match(/a (\d+) /)?.[1]) - Number(t.text.match(/\. (\d+|Une?) /)?.[1].replace(/Une?/, '1'))
    for (const t of TEXTS.filter((x) => /^barres niveau (3|7) \(speech\)/.test(x.where))) expect(t.text).toMatch(left(t) === 1 ? /, l'autre est / : /, les autres sont /)
  })

  it('les noms des dessins : « ce sont les cerises », le titre sans l’article', () => {
    expect(itIs('le chat')).toBe("c'est le chat")
    expect(itIs('les cerises')).toBe('ce sont les cerises')
    expect(bareName('les tulipes')).toBe('tulipes')
    expect(bareName("l'avion")).toBe('avion')
    expect(bareName('le lézard')).toBe('lézard')
    for (const d of DRAWINGS) expect(bareName(d.name), d.name).toMatch(/^\p{L}{2,}/u)
  })

  it('le signe de ponctuation ne part pas seul à la ligne', () => {
    expect(typo('Combien ?')).toBe('Combien\u00a0?')
    expect(typo('Bravo ! Où est « a » ?')).toBe('Bravo\u00a0! Où est «\u00a0a\u00a0»\u00a0?')
    expect(typo('<b style="color: red">Trouve le 3</b>')).toBe('<b style="color: red">Trouve le 3</b>')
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
