// Outils communs aux tests.

const classes = () => {
  const set = new Set()
  return { add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c), toggle() {} }
}

/**
 * Un faux écran, juste assez pour jouer aux jeux où l'on range des cartes (voir games/sequence.js) :
 * cards() : les cartes à toucher (avec leur aria-label) ; tap(carte) ; emptySlots() : les cases encore vides.
 */
export function fakeScreen() {
  let onTap = null
  let buttons = []
  let html = ''
  const filled = {}
  const element = () => ({ innerHTML: '', classList: classes(), style: { setProperty() {} }, addEventListener() {}, querySelectorAll: () => [], insertAdjacentHTML: (_, h) => (html += h) })
  const choices = {
    set innerHTML(h) {
      buttons = [...h.matchAll(/class="seq-card" data-c="(\d+)"[^>]*?(?:aria-label="([^"]*)")?>/g)].map(([, c, label]) => {
        const b = { dataset: { c }, label, disabled: false, classList: classes() }
        b.closest = (sel) => (sel === '.seq-card' ? b : null)
        return b
      })
    },
    querySelector: (sel) => (sel === '.seq-cards' ? { addEventListener: (_, fn) => (onTap = fn) } : (buttons[Number(sel.match(/data-c="(-?\d+)"/)?.[1])] ?? null)),
    querySelectorAll: (sel) => (sel === '.is-hint' ? buttons.filter((b) => b.classList.contains('is-hint')) : []),
  }
  const visual = {
    set innerHTML(h) {
      html = h
    },
    get innerHTML() {
      return html
    },
    querySelector(sel) {
      const slot = sel.match(/data-slot="(\d+)"/)?.[1]
      if (slot === undefined) return element()
      return html.includes(`data-slot="${slot}"`) ? (filled[slot] ??= { innerHTML: '', classList: classes() }) : null
    },
    querySelectorAll: () => [],
  }
  const allSlots = () => [...html.matchAll(/class="seq-slot([^"]*)" data-slot="(\d+)"/g)].map(([, cls, i]) => ({ i, given: cls.includes('is-filled') }))
  return {
    zones: { choices, visual },
    cards: () => buttons.filter((b) => !b.disabled),
    tap: (b) => onTap({ target: b }),
    emptySlots: () => allSlots().filter(({ i, given }) => !given && !filled[i]?.classList.contains('is-filled')).length,
  }
}

/** Les niveaux où l'on touche des cartes dans l'ordre (l'imprimerie : le niveau 4 a besoin du prénom). */
export const SEQUENCES = { histoire: [1, 2, 3, 4, 7, 9, 10], reglettes: [5, 9, 10], balance: [9, 10], imprimerie: [1, 2, 3, 5, 6, 7, 8, 9, 10] }

/** Joue une question « cartes à ranger » : on essaie les cartes une par une, jusqu'à la bonne. */
export function playByTrial(q) {
  const screen = fakeScreen()
  const api = fakeApi()
  q.mount(screen.zones, api)
  for (let step = 0; step < 20 && !api.corrects; step++) {
    for (const card of screen.cards()) {
      const errors = api.wrongs.length
      screen.tap(card)
      if (api.wrongs.length === errors) break
    }
  }
  return { screen, api }
}

/** Le faux moteur de jeu donné aux jeux sur mesure : il compte les erreurs et les réussites. */
export function fakeApi() {
  const api = {
    wrongs: [],
    said: [],
    instructions: [],
    corrects: 0,
    locked: () => api.corrects > 0,
    alive: () => true,
    say: (text) => api.said.push(text),
    instruction: (text) => api.instructions.push(text),
    sfx: { pop() {}, unpop() {}, tap() {} },
    wrong: (_, message) => api.wrongs.push(message),
    correct: () => api.corrects++,
  }
  return api
}
