// Méthode de Singapour, Montessori, et le bonjour de Pirouette.
import { describe, expect, it } from 'vitest'
import { GAMES, GAMES_BY_ID, METHODS, THEMES, gamesOf, menuGames, menuOf } from '../src/games/index.js'
import { counting, hops } from '../src/games/kumon/echelle.js'
import { outline, plate } from '../src/games/numicon/kit.js'
import { distractors, letterName } from '../src/games/freinet/imprimerie.js'
import { tiltOf } from '../src/games/freinet/balance.js'
import { STORIES, LONG_STORIES, tell } from '../src/games/freinet/histoire.js'
import { hand } from '../src/games/mhm/kit.js'
import { PAUSE_MS } from '../src/lib/speech.js'
import { coverage, FILLED, glyphName, holes, isFilled, MAX_SCRIBBLE, scribble } from '../src/games/montessori/lettres-rugueuses.js'
import { GREET_EVERY, shouldGreet } from '../src/views/home.js'

function play(game, level, runs = 300) {
  const ctx = { recent: [] }
  const out = []
  for (let i = 0; i < runs; i++) {
    const q = game.makeQuestion(level, ctx)
    ctx.recent = [q.key ?? q.answer, ...ctx.recent].slice(0, 4)
    out.push(q)
  }
  return out
}

describe('les mondes des méthodes', () => {
  it('Singapour et Montessori ont chacun quatre jeux', () => {
    expect(gamesOf('singapour').map((g) => g.id)).toEqual(['cadre-dix', 'liens-nombres', 'barres', 'boulier'])
    expect(gamesOf('montessori').map((g) => g.id)).toEqual(['lettres-rugueuses', 'barres-numeriques', 'perles', 'nuances'])
  })

  it('sept méthodes, rangées derrière une carte, quatre jeux chacune', () => {
    expect(METHODS.map((w) => w.id)).toEqual(['singapour', 'montessori', 'kumon', 'cuisenaire', 'numicon', 'freinet', 'mhm'])
    for (const w of METHODS) expect(gamesOf(w.id), w.id).toHaveLength(4)
    expect(gamesOf('kumon').map((g) => g.id)).toEqual(['kumon-plus', 'kumon-moins', 'tableau-nombres', 'labyrinthes'])
    expect(gamesOf('cuisenaire').map((g) => g.id)).toEqual(['reglettes', 'trains-reglettes', 'escalier', 'combien-de-fois'])
    expect(gamesOf('numicon').map((g) => g.id)).toEqual(['plaques', 'plaques-ensemble', 'sac-a-toucher', 'pair-impair'])
    expect(gamesOf('freinet').map((g) => g.id)).toEqual(['imprimerie', 'balance', 'histoire', 'laboratoire'])
    expect(gamesOf('mhm').map((g) => g.id)).toEqual(['nombre-du-jour', 'doigts', 'piste', 'nombre-mystere'])
  })
})

describe('la voix', () => {
  it('chaque jeu d’une méthode est dans un thème, et un seul', () => {
    const themed = Object.values(THEMES).flatMap((t) => t.games)
    expect([...themed].sort()).toEqual(METHODS.flatMap((w) => gamesOf(w.id)).map((g) => g.id).sort())
    expect(menuOf(GAMES_BY_ID.balance)).toBe('je-compare')
    expect(menuOf(GAMES_BY_ID.compter)).toBe('nombres')
    for (const id of Object.keys(THEMES)) expect(menuGames(id).every(Boolean), id).toBe(true)
  })

  it('un petit silence de 0,6 seconde', () => {
    expect(PAUSE_MS).toBe(600)
  })
})

const sumOf = (key) => key.split('+').map(Number).reduce((a, b) => a + b, 0)

describe('Kumon', () => {
  it('plus 1, plus 2 : la bonne somme, un seul pas qui change à chaque niveau', () => {
    for (let level = 1; level <= 10; level++) {
      for (const q of play(GAMES_BY_ID['kumon-plus'], level)) {
        const [x, y] = q.key.split('+').map(Number)
        expect(q.answer, q.key).toBe(x + y)
        if (level === 1) expect(Math.min(x, y)).toBe(1)
        if (level === 1) expect(q.answer).toBeLessThanOrEqual(5)
        if (level === 3) expect(y).toBe(2)
        if (level === 4) expect(x).toBeLessThan(y) // le petit nombre d'abord : on part du plus grand
        if (level === 5) expect(x).toBe(y)
        if (level <= 8) expect(q.answer).toBeLessThanOrEqual(10)
        if (level >= 9) expect(q.answer).toBeLessThanOrEqual(20)
      }
    }
  })

  it('moins 1, moins 2 : on recule, jamais en dessous de zéro', () => {
    for (let level = 1; level <= 10; level++) {
      for (const q of play(GAMES_BY_ID['kumon-moins'], level)) {
        const [a, k] = q.key.split('-').map(Number)
        expect(q.answer).toBe(a - k)
        expect(q.answer).toBeGreaterThanOrEqual(1)
        if (level === 5) expect(a).toBe(2 * k)
        if (level === 8) expect(a).toBe(10)
      }
    }
  })

  it('on dit la suite en comptant, et la bande montre les sauts', () => {
    expect(counting(7, 9)).toBe('7… 8, 9 !')
    expect(counting(7, 5)).toBe('7… 6, 5 !')
    const strip = hops(8, 13)
    expect(strip).toContain('>0<') // la bande commence à 0 pour montrer 8
    expect((strip.match(/is-hop/g) || []).length).toBe(4)
  })

  it('le tableau : de 2 en 2, puis par colonnes (les voisins sont cachés)', () => {
    for (const q of play(GAMES_BY_ID['tableau-nombres'], 6)) expect(q.answer % 2).toBe(0)
    for (const q of play(GAMES_BY_ID['tableau-nombres'], 9)) {
      expect(q.visual).not.toContain(`>${q.answer - 1}<`)
      expect(q.visual).not.toContain(`>${q.answer + 1}<`)
      expect(q.visual).toContain(`>${q.answer - 10}<`)
    }
  })
})

describe('Cuisenaire', () => {
  it('les trains : les wagons font le modèle, la réglette qui manque est la réponse', () => {
    for (const level of [1, 2, 3, 5, 6, 9, 10]) {
      for (const q of play(GAMES_BY_ID['trains-reglettes'], level)) {
        const [whole, parts] = q.key.split(':')
        const ps = parts.split('-').map(Number)
        expect(ps.reduce((a, b) => a + b, 0)).toBe(Number(whole))
        expect(ps.every((p) => p >= 1)).toBe(true)
        expect(q.answer).toBe(ps.at(-1))
        if (level === 1) expect(Number(whole)).toBe(5)
        if (level === 9) expect(Number(whole)).toBe(10)
        if (level === 5 || level === 10) expect(ps).toHaveLength(3)
      }
    }
    for (const q of play(GAMES_BY_ID['trains-reglettes'], 4)) expect(2 * q.answer).toBe(Number(q.key.slice(1)))
    for (const q of play(GAMES_BY_ID['trains-reglettes'], 7)) expect(q.answer).toBe(sumOf(q.key))
  })

  it('ranger les réglettes : de la plus courte à la plus longue (ou l’inverse au niveau 10)', () => {
    for (const q of play(GAMES_BY_ID.reglettes, 9)) {
      const ns = q.answer.split('-').map(Number)
      expect(ns).toHaveLength(5)
      expect(ns).toEqual([...ns].sort((a, b) => a - b))
    }
    for (const q of play(GAMES_BY_ID.reglettes, 10)) {
      const ns = q.answer.split('-').map(Number)
      expect(ns).toEqual([...ns].sort((a, b) => b - a))
    }
  })

  it('l’escalier : un cube de plus, un cube de moins, de 2 en 2', () => {
    for (const q of play(GAMES_BY_ID.escalier, 3)) expect(q.answer).toBe(q.key + 1)
    for (const q of play(GAMES_BY_ID.escalier, 4)) expect(q.answer).toBe(q.key - 1)
    for (const q of play(GAMES_BY_ID.escalier, 8)) expect(q.answer % 2).toBe(0)
  })
})

describe('Numicon', () => {
  const holes = (svg) => (svg.match(/np-hole/g) || []).length

  it('une plaque a autant de trous que son nombre, rangés par deux', () => {
    for (let n = 1; n <= 10; n++) {
      const svg = plate(n)
      expect(holes(svg)).toBe(n)
      expect(svg).toContain(`--cols:${Math.ceil(n / 2)}`)
    }
    expect(holes(plate([3, 5]))).toBe(8)
    expect(plate(7, { turn: 90 })).toContain('--cols:2; --rows:4')
    expect(holes(plate(6, { holes: false }))).toBe(0)
  })

  it('deux plaques ensemble : la plaque qui complète, les doubles, 10 et encore', () => {
    for (const level of [3, 5, 8]) {
      for (const q of play(GAMES_BY_ID['plaques-ensemble'], level)) {
        const [total, a] = q.key.split('-').map(Number)
        expect(q.answer).toBe(total - a)
        if (level === 5) expect(total).toBe(10)
      }
    }
    for (const q of play(GAMES_BY_ID['plaques-ensemble'], 4)) expect(q.answer).toBe(2 * Number(q.key.slice(1)))
    for (const q of play(GAMES_BY_ID['plaques-ensemble'], 7)) {
      expect(q.key.split('+')).toHaveLength(3)
      expect(q.answer).toBe(sumOf(q.key))
      expect(q.answer).toBeLessThanOrEqual(10)
    }
  })

  it('le sac à toucher : la plaque est grise, et sans trous aux niveaux 6 et 7', () => {
    for (const q of play(GAMES_BY_ID['sac-a-toucher'], 6)) {
      expect(q.visual).toContain('#a59eb0')
      expect(holes(q.visual)).toBe(0)
    }
  })
})

describe('Freinet', () => {
  it('l’imprimerie : des lettres pièges qui ne sont pas dans le mot', () => {
    for (let i = 0; i < 100; i++) for (const l of distractors('MOTO', 3)) expect('MOTO').not.toContain(l)
    expect(letterName('M')).toBe('aime')
    expect(letterName('É')).toBe('é')
    for (let level = 1; level <= 10; level++) {
      for (const q of play(GAMES_BY_ID.imprimerie, level, 60)) {
        expect(q.type).toBe('custom')
        if (level === 6) expect(q.answer).toMatch(/^[A-Z]{2}$/)
      }
    }
  })

  it('la balance penche du côté le plus lourd', () => {
    expect(tiltOf({ w: 5 }, { w: 2 })).toBe(-1)
    expect(tiltOf({ w: 2 }, { w: 5 })).toBe(1)
    expect(tiltOf({ w: 3 }, { w: 3 })).toBe(0)
    expect(tiltOf(null, { w: 1 })).toBe(1)
  })

  it('les histoires : des images toutes différentes dans une histoire, racontées dans l’ordre', () => {
    for (const st of [...STORIES, ...LONG_STORIES]) {
      const pics = st.steps.map(([e]) => e)
      expect(new Set(pics).size, st.id).toBe(pics.length)
    }
    for (const st of LONG_STORIES) expect(st.steps).toHaveLength(5)
    expect(tell(STORIES[0].steps)).toMatch(/^D'abord, l'œuf\. Ensuite, .* Enfin, c'est une poule\.$/)
    // « Juste après » : la bonne image vient juste après celle qu'on voit.
    for (const q of play(GAMES_BY_ID.histoire, 5)) expect(q.choices.some((c) => c.value === q.answer)).toBe(true)
  })
})

describe('MHM', () => {
  it('une main montre autant de doigts levés que demandé', () => {
    for (let k = 0; k <= 5; k++) expect((hand(k).match(/f-up/g) || []).length).toBe(k)
  })

  it('les doigts : il faut autant de doigts baissés pour faire 10', () => {
    for (const q of play(GAMES_BY_ID.doigts, 5)) expect(q.key + q.answer).toBe(10)
    for (const q of play(GAMES_BY_ID.doigts, 9)) expect(q.answer).toBeGreaterThan(10)
  })

  it('la piste : l’arrivée, le départ et l’avance sont justes', () => {
    for (let level = 1; level <= 9; level++) {
      for (const q of play(GAMES_BY_ID.piste, level)) {
        const [start, d, d2] = q.key.split(':').map(Number)
        const end = start + d + d2
        expect(end).toBeGreaterThanOrEqual(1)
        if (level === 5) expect(q.answer).toBe(start)
        else if (level === 6) expect(q.answer).toBe(Math.abs(d))
        else expect(q.answer).toBe(end)
        if (level === 1) expect(start).toBe(0)
        if (level === 4) expect(d).toBeLessThan(0)
      }
    }
    for (const q of play(GAMES_BY_ID.piste, 10)) {
      const [a, b] = q.key.split('-').map(Number)
      expect(q.answer).toBe(b - a)
    }
  })

  it('le nombre du jour : la boîte cache ce qui manque', () => {
    for (const q of play(GAMES_BY_ID['nombre-du-jour'], 4)) {
      expect(q.answer).toBeGreaterThanOrEqual(1)
      expect(q.answer).toBeLessThan(q.key)
    }
    for (const q of play(GAMES_BY_ID['nombre-du-jour'], 9)) expect(q.answer).toBe(q.key - 10)
  })
})

describe('Singapour', () => {
  it('cadre à 10 : au niveau 3, la réponse complète à 10', () => {
    for (const q of play(GAMES_BY_ID['cadre-dix'], 3)) expect(q.key + q.answer).toBe(10)
    for (const q of play(GAMES_BY_ID['cadre-dix'], 4)) expect(q.answer).toBeGreaterThan(10)
  })

  it('le tout et les parties : le tout est toujours la somme des parties', () => {
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID['liens-nombres'], level)) {
        const [whole, parts, missing] = q.key.split(':')
        const ps = parts.split('-').map(Number)
        expect(ps.reduce((a, b) => a + b, 0)).toBe(Number(whole))
        expect(ps.every((p) => p >= 1)).toBe(true)
        expect(q.answer).toBe(missing === 'whole' ? Number(whole) : ps[Number(missing)])
        if (level === 4) expect(Number(whole)).toBe(10)
        if (level === 5) expect(ps).toHaveLength(3)
      }
    }
  })

  it('les barres : réponses entre 1 et 10, dans les choix', () => {
    for (let level = 1; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.barres, level)) {
        expect(q.answer).toBeGreaterThanOrEqual(1)
        expect(q.answer).toBeLessThanOrEqual(10)
        expect(q.speech).not.toMatch(/undefined/)
        expect(q.visual).toContain('bar-brace')
      }
    }
  })
})

describe('Montessori', () => {
  it('lettres rugueuses : la voix dit le nom des lettres et des chiffres', () => {
    expect(glyphName('Q')).toBe('cu')
    expect(glyphName('m')).toBe('aime')
    expect(glyphName('7')).toBe('sept')
  })

  it('lettres rugueuses : on mesure la part de la lettre suivie par le doigt', () => {
    const letter = Uint8Array.from([1, 1, 1, 1, 0, 0])
    expect(coverage(letter, Uint8Array.from([1, 1, 0, 0, 1, 1]))).toBe(0.5)
    expect(coverage(letter, Uint8Array.from([1, 1, 1, 1, 0, 0]))).toBe(1)
  })

  it('lettres rugueuses : la lettre n\'est finie que quand tout le gris est comblé', () => {
    // Un « E » simplifié sur une grille de 64 : une barre verticale et trois barres horizontales.
    const G = 64
    const mask = (rects) => {
      const m = new Uint8Array(G * G)
      for (const [x0, y0, x1, y1] of rects)
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) m[y * G + x] = 1
      return m
    }
    const E = mask([[10, 8, 18, 56], [10, 8, 50, 16], [10, 28, 44, 36], [10, 48, 50, 56]])
    expect(isFilled(E, E, G)).toBe(true)
    // Trois traits sur quatre : un trait fini ne suffit pas.
    const threeStrokes = mask([[10, 8, 18, 56], [10, 8, 50, 16], [10, 28, 44, 36]])
    expect(coverage(E, threeStrokes)).toBeGreaterThan(0.7) // l'ancienne règle disait déjà « bravo »
    expect(isFilled(E, threeStrokes, G)).toBe(false)
    // Le bout de la barre du bas oublié : 96 % rempli, mais il reste un vrai trou gris.
    const noEnd = mask([[10, 8, 18, 56], [10, 8, 50, 16], [10, 28, 44, 36], [10, 48, 44, 56]])
    expect(coverage(E, noEnd)).toBeGreaterThanOrEqual(FILLED)
    expect(holes(E, noEnd, G)).toBeGreaterThan(4)
    expect(isFilled(E, noEnd, G)).toBe(false)
    // Un fin liseré gris le long du trait (doigt un peu à côté) : c'est rempli.
    const sliver = mask([[11, 8, 18, 56], [10, 8, 50, 16], [10, 28, 44, 36], [10, 48, 50, 56]])
    expect(holes(E, sliver, G)).toBe(0)
    expect(isFilled(E, sliver, G)).toBe(true)
  })

  it('lettres rugueuses : déborder un peu en remplissant n\'est pas un gribouillage', () => {
    const G = 64
    const I = new Uint8Array(G * G)
    for (let y = 8; y < 56; y++) for (let x = 28; x < 36; x++) I[y * G + x] = 1
    // Le doigt a frotté toute la lettre en débordant de 4 points de chaque côté : c'est bien.
    const rubbed = new Uint8Array(G * G)
    for (let y = 4; y < 60; y++) for (let x = 24; x < 40; x++) rubbed[y * G + x] = 1
    expect(scribble(I, rubbed, G)).toBeLessThan(0.05)
    // Tout l'écran barbouillé : c'est un gribouillage.
    expect(scribble(I, new Uint8Array(G * G).fill(1), G)).toBeGreaterThan(MAX_SCRIBBLE)
  })

  it('barres numériques : au niveau 5, les deux barres font 10', () => {
    for (const q of play(GAMES_BY_ID['barres-numeriques'], 5)) expect(q.key + q.answer).toBe(10)
  })

  it('perles dorées : de 1 à 9, puis jusqu’à 30', () => {
    for (const q of play(GAMES_BY_ID.perles, 1)) expect(q.answer).toBeLessThanOrEqual(9)
    for (let level = 2; level <= 5; level++) {
      for (const q of play(GAMES_BY_ID.perles, level)) {
        expect(q.answer).toBeGreaterThanOrEqual(10)
        expect(q.answer).toBeLessThanOrEqual(30)
      }
    }
  })
})

describe('le bonjour de Pirouette', () => {
  it('une fois, puis plus avant 30 minutes', () => {
    const t = 1_000_000
    expect(shouldGreet(t, 0)).toBe(true)
    expect(shouldGreet(t + 5 * 60 * 1000, t)).toBe(false)
    expect(shouldGreet(t + GREET_EVERY, t)).toBe(true)
  })
})

describe('des lettres au même son', () => {
  // À l'oreille, « cochon » commence par C ou par K : on ne propose jamais les deux.
  const TWINS = [['C', 'K'], ['I', 'Y']]
  // Dans un seul sens : « jus » pourrait s'écrire avec un G et « singe » avec un C, mais pas « gâteau » avec un J.
  const ONE_WAY = [['J', 'G'], ['S', 'C']]

  it('premier son : pas de choix que l’oreille ne peut pas départager', () => {
    for (let level = 1; level <= 6; level++) {
      for (const q of play(GAMES_BY_ID['premier-son'], level)) {
        const offered = q.choices.map((c) => c.value)
        for (const [heard, trap] of [...TWINS, ...TWINS.map(([a, b]) => [b, a]), ...ONE_WAY]) {
          if (q.answer === heard) expect(offered, q.key).not.toContain(trap)
        }
      }
    }
  })

  it('imprimerie : pas de C en trop dans un mot en K', () => {
    for (const word of ['KIWI', 'KOALA', 'KIMONO']) for (let i = 0; i < 100; i++) expect(distractors(word, 5)).not.toContain('C')
  })

  it('une question à écouter, sans image, reste jouable sans la voix', () => {
    for (const g of GAMES.filter((x) => x.makeQuestion)) {
      for (let level = 1; level <= g.levels; level++) {
        for (const q of play(g, level, 30)) if (q.listen && !q.visual) expect(q.reveal, `${g.id} niveau ${level}`).toBeTruthy()
      }
    }
  })
})

describe('la forme à compléter (plaques à trous)', () => {
  /** Les trous d'un dessin, ramenés dans le coin : deux plaques pareilles donnent la même chose, même retournées. */
  const holesOf = (svg) => [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map(([, x, y]) => [Number(x), Number(y)])
  const shape = (points) => {
    const place = (pts) => {
      const [x0, y0] = [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1]))]
      return pts.map(([x, y]) => `${x - x0},${y - y0}`).sort().join(' ')
    }
    return [place(points), place(points.map(([x, y]) => [-x, -y]))].sort()[0]
  }

  it('le trou qui reste a la forme de la bonne plaque', () => {
    for (let total = 2; total <= 10; total++) {
      for (let a = 1; a < total; a++) {
        const [ghost, placed] = outline(total, a).split('</g>')
        const taken = new Set(holesOf(placed).map(String))
        expect(taken.size).toBe(a)
        const gap = holesOf(ghost).filter((p) => !taken.has(String(p)))
        expect(shape(gap), `${total} = ${a} + ${total - a}`).toBe(shape(holesOf(plate(total - a))))
      }
    }
  })
})
