// Vérifie que chaque jeu fabrique des questions valides à tous les niveaux.
import { describe, expect, it } from 'vitest'
import { GAMES, GAMES_BY_ID, WORLDS } from '../src/games/index.js'
import { ALPHABET } from '../src/data/letters.js'
import { PATTERNS } from '../src/games/nombres/suites.js'
import { shareProblem } from '../src/games/nombres/partage.js'

const RUNS = 400
const scored = GAMES.filter((g) => !g.explore && !g.studio)

function play(game, level, runs = RUNS) {
  const ctx = { recent: [] }
  const out = []
  for (let i = 0; i < runs; i++) {
    const q = game.makeQuestion(level, ctx)
    ctx.recent = [q.key ?? q.answer, ...ctx.recent].slice(0, 4)
    out.push(q)
  }
  return out
}

describe('registre', () => {
  it('a des identifiants uniques et des métadonnées complètes', () => {
    expect(new Set(GAMES.map((g) => g.id)).size).toBe(GAMES.length)
    for (const g of GAMES) {
      expect(g.title, g.id).toBeTruthy()
      expect(Object.keys(WORLDS), g.id).toContain(g.world)
      expect(g.skill, g.id).toBeTruthy()
      if (!g.explore && !g.studio) {
        expect(g.levels, g.id).toBeGreaterThanOrEqual(1)
        expect(g.levelInfo?.length, g.id).toBe(g.levels)
        expect(g.intro, g.id).toBeTruthy()
      }
    }
  })
  it('chaque jeu à niveaux monte jusqu’à 10 étoiles', () => {
    for (const g of GAMES.filter((x) => x.levels)) {
      expect(g.levels, g.id).toBe(10)
      expect(g.levelInfo?.length, g.id).toBe(10)
      expect(new Set(g.levelInfo).size, `${g.id} : deux niveaux décrits pareil`).toBe(10)
    }
  })
})

for (const game of scored) {
  describe(game.id, () => {
    for (let level = 1; level <= game.levels; level++) {
      it(`niveau ${level} : questions valides`, () => {
        for (const q of play(game, level)) {
          expect(q.prompt).toBeTruthy()
          expect(q.speech).toBeTruthy()
          expect(q.speech).not.toMatch(/undefined|NaN/)
          expect(String(q.prompt)).not.toMatch(/undefined|NaN/)
          if (q.success) expect(q.success).not.toMatch(/undefined|NaN/)
          if (q.type === 'custom') {
            expect(typeof q.mount).toBe('function')
            continue
          }
          const values = q.choices.map((c) => c.value)
          expect(values.length).toBeGreaterThanOrEqual(2)
          expect(new Set(values).size).toBe(values.length)
          expect(values).toContain(q.answer)
          for (const c of q.choices) expect(String(c.label)).not.toMatch(/undefined|NaN/)
        }
      })
    }
  })
}

describe('règles pédagogiques', () => {
  it('avec des dizaines, tous les choix sont des dizaines (sinon la réponse se voit)', () => {
    for (const [id, level, step] of [['paquets', 6, 10], ['soustractions', 9, 10], ['additions', 10, 10], ['train', 9, 5]]) {
      for (const q of play(GAMES_BY_ID[id], level)) {
        // Additions : 40 + 20 (des dizaines) ou 40 + 3.
        if (id === 'additions' && q.answer % 10) continue
        for (const c of q.choices) expect(c.value % step, `${id} : ${q.key}, choix ${c.value}`).toBe(0)
      }
    }
  })

  it('les descriptions des niveaux disent vrai', () => {
    const { comparer, escalier } = GAMES_BY_ID
    comparer.levelInfo.forEach((info, i) => {
      if (!/écart de 1(?! ou)/i.test(info)) return
      for (const q of play(comparer, i + 1)) {
        const [a, b] = q.key.split('-').map(Number)
        expect(Math.abs(a - b), info).toBe(1)
      }
    })
    // L'escalier niveau 7 montre toutes les couleurs, pas seulement la bleue.
    expect(escalier.levelInfo[6]).not.toMatch(/bleue/)
  })

  it('compter : la quantité reste dans la plage du niveau et correspond aux objets affichés', () => {
    const max = { 1: 5, 2: 8, 3: 10, 4: 15, 5: 20 }
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.compter, level)) {
        expect(q.answer).toBeGreaterThanOrEqual(1)
        expect(q.answer).toBeLessThanOrEqual(max[level])
        expect((q.visual.match(/class="obj"/g) || []).length).toBe(q.answer)
      }
    }
  })

  it('panier : il y a toujours assez de fruits pour remplir le panier', () => {
    const max = { 1: 5, 2: 8, 3: 10, 4: 12, 5: 15 }
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.panier, level)) {
        expect(q.answer).toBeGreaterThanOrEqual(1)
        expect(q.answer).toBeLessThanOrEqual(max[level])
        expect(q.supply).toBeGreaterThanOrEqual(q.answer + 2)
      }
    }
  })

  it('petits problèmes : le résultat reste dans la plage, retraits à partir du niveau 3', () => {
    const max = { 1: 5, 2: 8, 3: 10, 4: 15, 5: 10 }
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.problemes, level)) {
        expect(q.answer).toBeGreaterThanOrEqual(1)
        expect(q.answer).toBeLessThanOrEqual(max[level])
        const [a, op, b] = q.key.match(/^(\d+)([+-])(\d+)$/).slice(1)
        expect(op === '-' ? Number(a) - Number(b) : Number(a) + Number(b)).toBe(q.answer)
        if (level < 3) expect(op).toBe('+')
        // Niveau 5 : les nombres sont écrits, pas d'objets à compter.
        if (level === 5) expect(q.visual).toContain('story-num')
      }
    }
  })

  it('le plus, le moins : jamais deux groupes égaux, écart serré aux niveaux défi', () => {
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.comparer, level)) {
        const [a, b] = q.key.split('-').map(Number)
        expect(a).not.toBe(b)
        if (level === 4) expect(Math.abs(a - b)).toBeLessThanOrEqual(2)
        if (level === 5) expect(Math.abs(a - b)).toBe(1)
      }
    }
  })

  it('train : le nombre manquant reste dans la plage du niveau', () => {
    const max = { 1: 10, 2: 20, 3: 30, 4: 50, 5: 30 }
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.train, level)) {
        expect(q.answer).toBeGreaterThanOrEqual(1)
        expect(q.answer).toBeLessThanOrEqual(max[level])
        for (const c of q.choices) expect(c.value).toBeLessThanOrEqual(max[level])
      }
    }
  })

  it('lettre cachée : la réponse est une lettre de la suite affichée', () => {
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID['lettre-cachee'], level)) {
        expect(ALPHABET).toContain(q.answer)
        expect(q.visual).toContain('slot-missing')
      }
    }
  })

  it('suites logiques : la réponse continue bien le motif', () => {
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.suites, level)) {
        const shown = [...q.visual.matchAll(/<span class="cell">(.+?)<\/span>/g)].map((m) => m[1])
        const pat = PATTERNS[level].find((p) => q.key.startsWith(p) && q.key.length > p.length && !/[A-D]/.test(q.key[p.length]))
        expect(pat).toBeTruthy()
        // L'élément attendu doit être celui qui occupait la même position une période plus tôt.
        const p = pat.length
        expect(q.answer).toBe(shown[shown.length - p])
      }
    }
  })

  it('syllabes : le nombre de syllabes est proposé parmi les choix', () => {
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.syllabes, level)) {
        expect(q.answer).toBeLessThanOrEqual(Math.min(level + 1, 4))
        if (level === 4) expect(q.answer).toBeGreaterThanOrEqual(3)
        // Niveau 5 : plus de bouton « Frappe avec moi ».
        expect(q.visual.includes('data-chant')).toBe(level < 5)
      }
    }
  })

  it('niveaux défi : plus de réponses proposées', () => {
    const count = (id, level) => new Set(play(GAMES_BY_ID[id], level, 60).map((q) => q.choices.length))
    expect(count('trouve-lettre', 4)).toEqual(new Set([5]))
    expect(count('trouve-lettre', 5)).toEqual(new Set([6]))
    expect(count('jumelles', 5)).toEqual(new Set([6]))
    expect(count('premier-son', 5)).toEqual(new Set([6]))
    expect(count('formes', 5)).toEqual(new Set([6]))
  })

  it('premier son : au niveau 5, pas d’image, seulement l’oreille', () => {
    for (const q of play(GAMES_BY_ID['premier-son'], 5, 50)) expect(q.visual).toBeUndefined()
  })

  it('formes : le losange et l’ovale arrivent au niveau 4, l’hexagone au niveau 5', () => {
    const seen = (level) => new Set(play(GAMES_BY_ID.formes, level).map((q) => q.answer))
    expect(seen(3).has('losange')).toBe(false)
    expect(seen(4).has('losange') && seen(4).has('ovale')).toBe(true)
    expect(seen(4).has('hexagone')).toBe(false)
    expect(seen(5).has('hexagone')).toBe(true)
  })

  it('chinois : de 11 à 20 au niveau 5, des caractères au niveau 4', () => {
    for (const q of play(GAMES_BY_ID['zh-ecoute-nombre'], 5)) {
      expect(q.answer).toBeGreaterThanOrEqual(11)
      expect(q.answer).toBeLessThanOrEqual(20)
      expect(q.zh.n).toBe(q.answer)
    }
    for (const q of play(GAMES_BY_ID['zh-ecoute-nombre'], 4, 50)) {
      expect(q.kind).toBe('zh')
      for (const c of q.choices) expect(c.label).toMatch(/[一二三四五六七八九十]/)
    }
  })

  it('chinois : au niveau 5, la bonne réponse est un objet de la couleur entendue', () => {
    for (const q of play(GAMES_BY_ID['zh-ecoute-couleur'], 5)) {
      expect(q.choices.map((c) => c.value)).toContain(q.zh.key)
      expect(new Set(q.choices.map((c) => c.value)).size).toBe(q.choices.length)
    }
  })

  it('additions : la réponse est la somme, le total reste dans la plage du niveau', () => {
    const max = [5, 7, 10, 10, 15]
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.additions, level)) {
        const [a, b] = q.key.split('+').map(Number)
        expect(q.answer).toBe(a + b)
        expect(q.answer).toBeLessThanOrEqual(max[level - 1])
        expect(q.speech).toContain('|')
      }
    }
  })

  it('soustractions : il reste toujours au moins un objet, jamais de nombre négatif', () => {
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.soustractions, level)) {
        const [a, b] = q.key.split('-').map(Number)
        expect(q.answer).toBe(a - b)
        expect(q.answer).toBeGreaterThanOrEqual(1)
        for (const c of q.choices) expect(c.value).toBeGreaterThanOrEqual(0)
      }
    }
    // Jusqu'au niveau 3, ce qu'on enlève est barré ; ensuite il faut l'enlever dans sa tête.
    expect(play(GAMES_BY_ID.soustractions, 2, 20).every((q) => q.visual.includes('obj-crossed'))).toBe(true)
    expect(play(GAMES_BY_ID.soustractions, 4, 20).some((q) => q.visual.includes('obj-crossed'))).toBe(false)
  })

  it('paquets : des paquets tous pareils, écrits comme une addition répétée', () => {
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.paquets, level)) {
        const [g, k] = q.key.split('x').map(Number)
        expect(q.answer).toBe(g * k)
        expect(q.answer).toBeLessThanOrEqual(20)
        expect(q.visual).toContain(Array(g).fill(k).join(' + '))
      }
    }
  })

  it('partage : chacun peut en avoir autant, sans reste', () => {
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.partage, level)) {
        const [k, per] = q.key.split(':').map(Number)
        expect(q.answer).toBe(per)
        expect(k * per).toBeLessThanOrEqual(20)
        if (level <= 2) expect(k).toBe(2)
      }
    }
  })

  it('partage : Pirouette dit ce qui ne va pas', () => {
    const friends = [{ n: 'le lapin' }, { n: "l'ours" }]
    const treat = { s: 'bonbon', p: 'bonbons', f: false }
    expect(shareProblem(2, [1, 1], friends, treat)).toMatch(/reste encore 2 bonbons/)
    expect(shareProblem(0, [3, 1], friends, treat)).toBe("Ce n'est pas juste ! Le lapin en a 3, mais l'ours en a un.")
    expect(shareProblem(0, [2, 2], friends, treat)).toBeNull()
    expect(shareProblem(0, [2, 1], friends, { s: 'fraise', p: 'fraises', f: true })).toMatch(/en a une\.$/)
  })

  it('la voix ne dit jamais « un perle » : le chiffre 1 est écrit « une » devant un mot féminin', () => {
    // La voix lit « 1 » comme « un ». Devant un mot féminin ou après « en » (« il en reste 1 »),
    // il faut écrire « une » ; devant un pluriel (« 1 jetons »), c'est une faute.
    const feminine = /^(perles?|billes?|pommes?|fraises?|fleurs?|étoiles?|cerises?|carottes?|bougies?|cases?|barrettes?|voitures?|coccinelles?|grenouilles?|poires?|tomates?|bananes?|oranges?|perle)$/
    for (const g of GAMES.filter((x) => x.makeQuestion)) {
      for (let level = 1; level <= (g.levels ?? 1); level++) {
        for (const q of play(g, level, 150)) {
          for (const t of [q.speech, q.again, q.success]) {
            if (!t) continue
            for (const m of String(t).matchAll(/(?:^|[^\d])1 ([a-zà-ÿ]+)/g)) {
              expect(feminine.test(m[1]), `${g.id} : « ${t} »`).toBe(false)
              expect(/s$/.test(m[1]) && m[1] !== 'plus', `${g.id} : « ${t} »`).toBe(false)
            }
            expect(String(t), g.id).not.toMatch(/\b(en (a|as|reste|enlève)|en as mis) 1\b/)
          }
        }
      }
    }
  })
})

describe('niveaux défi (6 à 10)', () => {
  const evalSum = (key) => key.split(/(?=[+-])/).reduce((t, part) => t + Number(part), 0)

  it('compter : la bonne quantité, même avec deux sortes d’objets mélangés', () => {
    for (const level of [6, 7, 8, 9, 10]) {
      for (const q of play(GAMES_BY_ID.compter, level, 100)) {
        expect(q.answer).toBeLessThanOrEqual(30)
        const emoji = q.prompt.match(/\p{Extended_Pictographic}/u)?.[0]
        if (level === 8 || level === 10) expect(q.visual.split(emoji).length - 1, q.prompt).toBe(q.answer)
        else expect((q.visual.match(/class="obj"/g) || []).length).toBe(q.answer)
      }
    }
  })

  it('panier : assez de fruits de chaque sorte', () => {
    for (const level of [6, 7, 8, 9, 10]) {
      for (const q of play(GAMES_BY_ID.panier, level, 100)) {
        for (const w of q.wants) expect(w.supply).toBeGreaterThanOrEqual(w.n + 2)
        expect(q.wants.length).toBe(level >= 9 ? 2 : 1)
        expect(q.answer).toBe(q.wants.reduce((t, w) => t + w.n, 0))
      }
    }
  })

  it('train : de 2 en 2, de 5 en 5, et à rebours jusqu’à 100', () => {
    for (const level of [6, 7, 8, 9, 10]) {
      for (const q of play(GAMES_BY_ID.train, level, 100)) {
        expect(q.answer).toBeLessThanOrEqual(100)
        for (const c of q.choices) expect(c.value).toBeGreaterThanOrEqual(1)
        if (level === 8) expect(q.answer % 2).toBe(0)
        if (level === 9) expect(q.answer % 5).toBe(0)
      }
    }
  })

  it('le plus, le moins : la réponse est bien le plus grand ou le plus petit', () => {
    for (const level of [7, 8, 9, 10]) {
      for (const q of play(GAMES_BY_ID.comparer, level, 100)) {
        const values = q.choices.map((c) => c.value)
        const more = /le plus grand|<b>le plus<\/b>/.test(q.prompt)
        expect(q.answer).toBe(more ? Math.max(...values) : Math.min(...values))
        expect(values.length).toBe(level === 8 || level === 9 ? 2 : 3)
      }
    }
  })

  it('additions et soustractions : le calcul est juste', () => {
    for (const level of [6, 7, 8, 10]) {
      for (const q of play(GAMES_BY_ID.additions, level, 100)) expect(evalSum(q.key)).toBe(q.answer)
    }
    for (const q of play(GAMES_BY_ID.additions, 9, 100)) expect(q.answer).toBe(Number(q.key.split('+')[1]))
    for (const level of [6, 7, 9, 10]) {
      for (const q of play(GAMES_BY_ID.soustractions, level, 100)) expect(evalSum(q.key)).toBe(q.answer)
    }
    for (const q of play(GAMES_BY_ID.soustractions, 7, 100)) {
      const [a, b] = q.key.split('-').map(Number)
      expect(a).toBe(2 * b)
    }
  })

  it('paquets et partage : les nombres vont ensemble', () => {
    for (const q of play(GAMES_BY_ID.paquets, 8, 100)) expect(q.answer).toBe(Number(q.key.split('x')[1].split('+')[0]))
    for (const q of play(GAMES_BY_ID.paquets, 9, 100)) expect(q.answer).toBe(Number(q.key.split('x')[0]))
    for (const q of play(GAMES_BY_ID.paquets, 10, 100)) {
      const [g, rest] = q.key.split('x10+').map(Number)
      expect(q.answer).toBe(g * 10 + rest)
    }
    for (const level of [7, 8]) {
      for (const q of play(GAMES_BY_ID.partage, level, 100)) {
        const [k, per] = q.key.split(':').map(Number)
        expect(q.answer).toBe(per)
        expect(k).toBeGreaterThanOrEqual(2)
      }
    }
    const friends = [{ n: 'le lapin' }, { n: "l'ours" }]
    const treat = { s: 'bonbon', p: 'bonbons', f: false }
    // 7 bonbons pour 2 : 3 chacun, et il en reste un.
    expect(shareProblem(1, [3, 3], friends, treat, 1)).toBeNull()
    expect(shareProblem(3, [2, 2], friends, treat, 1)).toMatch(/reste encore/)
  })

  it('Singapour : passer par 10, les parties d’un tout', () => {
    for (const q of play(GAMES_BY_ID['cadre-dix'], 8, 100)) {
      const [a, b] = q.key.split('+').map(Number)
      expect(a + b).toBe(q.answer)
      expect(q.answer).toBeGreaterThan(10)
    }
    for (const q of play(GAMES_BY_ID['cadre-dix'], 7, 100)) expect(q.key + q.answer).toBe(20)
    for (const q of play(GAMES_BY_ID['liens-nombres'], 10, 100)) {
      const whole = Number(q.key.replace('paires', ''))
      const [a, b] = q.answer.split('+').map(Number)
      expect(a + b).toBe(whole)
      for (const c of q.choices) if (c.value !== q.answer) expect(evalSum(c.value)).not.toBe(whole)
    }
  })

  it('formes : les côtés et l’intrus', () => {
    const sides = { triangle: 3, carre: 4, rectangle: 4, losange: 4, pentagone: 5, hexagone: 6 }
    for (const q of play(GAMES_BY_ID.formes, 7, 100)) expect(q.answer).toBe(sides[q.key])
    for (const q of play(GAMES_BY_ID.formes, 8, 100)) {
      expect(q.choices.filter((c) => c.value === 'intrus')).toHaveLength(1)
      expect(q.choices.filter((c) => c.aria !== q.choices.find((x) => x.value === 'intrus').aria)).toHaveLength(4)
    }
  })

  it('chinois : les nombres jusqu’à 99 se construisent comme « trois-dix-cinq »', async () => {
    const { zhNumber } = await import('../src/data/chinese.js')
    expect(zhNumber(35).zh).toBe('三十五')
    expect(zhNumber(40).zh).toBe('四十')
    expect(zhNumber(99).py).toBe('jiǔ shí jiǔ')
    for (const q of play(GAMES_BY_ID['zh-ecoute-nombre'], 10, 100)) expect(q.answer).toBeLessThanOrEqual(99)
  })
})

describe('mêmes tailles dans une question', () => {
  const sizes = (html) => [...html.matchAll(/class="objs [^"]*"/g)].map((m) => m[0].includes('objs-sm'))
  it('additions et le plus, le moins : les objets ont la même taille dans les deux groupes', () => {
    for (const level of [1, 2, 3]) {
      for (const q of play(GAMES_BY_ID.additions, level, 100)) expect(new Set(sizes(q.visual)).size, q.key).toBe(1)
    }
    for (const level of [1, 2, 3, 4, 5, 6, 7]) {
      for (const q of play(GAMES_BY_ID.comparer, level, 100)) {
        expect(new Set(q.choices.flatMap((c) => sizes(c.label))).size, q.key).toBe(1)
        expect(q.choices.some((c) => c.label.includes('objs-lg'))).toBe(false)
      }
    }
  })

  it('formes : toutes les formes d’une question ont la même taille', () => {
    for (let level = 1; level <= 10; level++) {
      for (const q of play(GAMES_BY_ID.formes, level, 60)) {
        const html = (q.choices.map((c) => c.label).join('') + (q.visual ?? ''))
        expect(new Set([...html.matchAll(/scale\(([\d.]+)\)/g)].map((m) => m[1])).size, `niveau ${level}`).toBeLessThanOrEqual(1)
      }
    }
  })

  it('le tout et les parties : les objets ont la même taille dans tous les ronds', () => {
    for (const level of [1, 2]) {
      for (const q of play(GAMES_BY_ID['liens-nombres'], level, 100)) {
        const fonts = new Set([...q.visual.matchAll(/font-size="([\d.]+)"/g)].map((m) => m[1]))
        expect(fonts.size, q.key).toBe(1)
      }
    }
  })
})
