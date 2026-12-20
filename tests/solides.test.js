// Les solides : cube, boule, cylindre, pyramide (attendu de GS), puis pavé et cône.
import { describe, expect, it } from 'vitest'
import { GAMES_BY_ID, gamesOf } from '../src/games/index.js'
import { FACE_VIEWS, GS_SOLIDS, OBJECTS, ROLLS, SOLIDS, TOTAL_FACES, TRACE } from '../src/games/nombres/solides.js'

const game = GAMES_BY_ID.solides

function play(level, runs = 300) {
  const ctx = { recent: [] }
  const out = []
  for (let i = 0; i < runs; i++) {
    const q = game.makeQuestion(level, ctx)
    ctx.recent = [q.key ?? q.answer, ...ctx.recent].slice(0, 4)
    out.push(q)
  }
  return out
}

const values = (q) => q.choices.map((c) => c.value)
const facesIn = (html) => (html.match(/data-face/g) || []).length
const LEVELS = Array.from({ length: 10 }, (_, i) => i + 1)

describe('les solides', () => {
  it('est dans le monde des nombres, juste après les formes', () => {
    const ids = gamesOf('nombres').map((g) => g.id)
    expect(ids.indexOf('solides')).toBe(ids.indexOf('formes') + 1)
  })

  it('niveaux 1 et 2 : seulement le cube, la boule, le cylindre et la pyramide du programme de GS', () => {
    for (const q of play(1)) {
      expect(q.choices).toHaveLength(3)
      for (const v of values(q)) expect(GS_SOLIDS).toContain(v)
    }
    for (const q of play(2)) expect(new Set(values(q))).toEqual(new Set(GS_SOLIDS))
    expect(new Set(play(1).map((q) => q.answer))).toEqual(new Set(GS_SOLIDS))
  })

  it('niveau 3 : le pavé et le cône arrivent, toujours à côté du solide qui leur ressemble', () => {
    const twin = { cube: 'pave', pave: 'cube', cone: 'pyramide', pyramide: 'cone' }
    const seen = new Set()
    for (const q of play(3)) {
      seen.add(q.answer)
      expect(q.choices).toHaveLength(5)
      if (twin[q.answer]) expect(values(q)).toContain(twin[q.answer])
    }
    expect(seen.has('pave') && seen.has('cone')).toBe(true)
  })

  it('niveau 4 : un seul solide roule, ou un seul ne roule pas', () => {
    for (const q of play(4)) {
      expect(values(q).filter((v) => ROLLS[v] === ROLLS[q.answer])).toEqual([q.answer])
      expect(q.prompt).toMatch(ROLLS[q.answer] ? /qui roule/ : /qui ne roule pas/)
    }
  })

  it('niveau 5 : une seule forme plate, à côté du solide qui lui ressemble (le carré et le cube)', () => {
    const twin = { carre: 'cube', cercle: 'boule', triangle: 'pyramide', rectangle: 'pave' }
    for (const q of play(5)) {
      expect(q.choices).toHaveLength(5)
      expect(values(q).filter((v) => v === 'plat')).toHaveLength(1)
      expect(values(q)).toContain(twin[q.key])
      expect(q.choices.find((c) => c.value === 'plat').label).not.toContain('data-face')
    }
  })

  it('niveaux 6 et 7 : l’objet ressemble au bon solide, avec les 6 solides au niveau 7', () => {
    for (const q of play(6)) {
      expect(OBJECTS[q.key].easy).toBe(true)
      expect(q.answer).toBe(OBJECTS[q.key].solid)
      expect(q.choices).toHaveLength(4)
    }
    const seen = new Set()
    for (const q of play(7)) {
      seen.add(q.key)
      expect(q.answer).toBe(OBJECTS[q.key].solid)
      expect(new Set(values(q))).toEqual(new Set(SOLIDS))
    }
    expect(seen).toEqual(new Set(Object.keys(OBJECTS)))
    for (const solid of SOLIDS) expect(Object.values(OBJECTS).filter((o) => o.solid === solid).length, solid).toBeGreaterThanOrEqual(2)
  })

  it('niveau 8 : la réponse est le nombre de faces dessinées', () => {
    for (const q of play(8)) {
      expect(facesIn(q.visual)).toBe(q.answer)
      expect(q.answer).toBe(FACE_VIEWS[q.key].faces)
    }
  })

  it('niveau 9 : le cube et le pavé dépliés ont 6 faces, la pyramide 5', () => {
    expect(TOTAL_FACES).toEqual({ cube: 6, pave: 6, pyramide: 5 })
    for (const q of play(9)) {
      const net = q.visual.slice(q.visual.indexOf('class="net"'))
      expect(facesIn(net), q.key).toBe(q.answer)
      expect(q.answer).toBe(TOTAL_FACES[q.key])
    }
  })

  it('niveau 10 : en traçant le tour de la face, on dessine la bonne forme plate', () => {
    const shapes = new Set()
    for (const q of play(10)) {
      shapes.add(q.answer)
      expect(TRACE[q.traced].shape).toBe(q.answer)
      expect(new Set(values(q))).toEqual(new Set(['cercle', 'carre', 'triangle', 'rectangle']))
    }
    expect(shapes.size).toBe(4)
  })

  it('les solides et les objets sont dessinés en SVG, sans émoji', () => {
    for (const level of LEVELS) {
      for (const q of play(level, 80)) {
        const html = q.choices.map((c) => c.label).join('') + (q.visual ?? '')
        expect(html, `niveau ${level}`).not.toMatch(/\p{Extended_Pictographic}/u)
        if (q.kind === 'shape') for (const c of q.choices) expect(c.label).toMatch(/^<svg /)
      }
    }
  })

  it('la voix accorde bien : « une boule », « un cube », « la pyramide, elle »', () => {
    const wrong = [
      /\b(un|le|ce) (boule|pyramide)s?(?!\p{L})/iu,
      /\b(une|la|cette) (cube|pavé|cylindre|cône)s?(?!\p{L})/iu,
      /\b(le|la) (cube|pavé|cylindre|cône), elle\b/i,
      /\b(la) (boule|pyramide), lui\b/i,
      /\bl'orange est rond\b/i,
    ]
    for (const level of LEVELS) {
      for (const q of play(level, 150)) {
        const text = [q.prompt, q.speech, q.again, q.success].filter(Boolean).join(' ')
        for (const re of wrong) expect(text, `niveau ${level}`).not.toMatch(re)
      }
    }
  })
})
