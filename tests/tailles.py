"""Le matériel garde des tailles justes : les réglettes à choisir à l'échelle du modèle, les barres entières,
les dessins d'anglais bien visibles sur leur carte.
Lancer sur le build de production avec le même environnement que parcours.py."""
import os

from playwright.sync_api import sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
shots = os.getenv("PIROUETTE_CAPTURES")
SIZES = [(1024, 690), (1180, 740), (768, 950), (390, 760), (844, 390)]
GAMES = {"trains-reglettes": [1, 3, 4, 5, 6, 7, 10], "escalier": [1, 2, 3, 5, 6, 8, 10], "combien-de-fois": [8, 9, 10], "barres": [2, 3, 4, 5, 6, 7, 9, 10],
         "en-animaux": [1, 5], "en-couleurs": [5], "graine": [1, 6], "cycle": [5, 8], "semaine": [2, 6, 8]}
MEASURE = """() => {
  const all = (s, root = document) => [...root.querySelectorAll(s)].filter(e => e.offsetWidth)
  const box = e => e.getBoundingClientRect(), root = document.documentElement
  const unit = e => box(e).width / e.style.getPropertyValue('--n')
  const top = all('.cz-zone .cz').map(unit), low = all('.kind-cz .cz').map(unit)
  const bars = document.querySelector('.bars'), cards = all('.choices-zone button')
  const inside = (e, z) => box(e).right <= box(z).right + 1 && box(e).left >= box(z).left - 1
  const art = e => all('.emo, .rounded-full', e).map(x => box(x).width / Math.min(box(e).width, box(e).height))
  return {
    page: root.scrollHeight - innerHeight, side: root.scrollWidth - innerWidth,
    scale: top.length && low.length ? low[0] / top[0] : 1, unit: low[0],
    spill: all('.kind-cz .cz, .kind-cz-place .cz').filter(e => !inside(e, e.closest('button'))).length
      + all('.bar-seg, .bar-brace').filter(e => !inside(e, bars)).length
      + (bars && bars.scrollWidth > bars.clientWidth + 1 ? 1 : 0),
    art: Math.min(1, ...all('.kind-emoji').flatMap(art)),
    smallest: Math.min(...cards.flatMap(e => [box(e).width, box(e).height])),
  }
}"""
failures = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width, height in SIZES:
        p = browser.new_page(viewport=dict(width=width, height=height), reduced_motion="reduce")
        p.on("pageerror", lambda e: failures.append(str(e)))
        p.goto(url)
        p.locator("[data-start]").click()
        p.locator("[data-skip]").click()
        p.locator(".home").wait_for()
        for game, levels in GAMES.items():
            for level in levels:
                p.evaluate("""([id, level]) => {
                  const state = JSON.parse(localStorage['pirouette:v1'])
                  state.games[id] = { ...state.games[id], level }
                  localStorage['pirouette:v1'] = JSON.stringify(state)
                  document.dispatchEvent(new Event('visibilitychange'))
                  location.hash = '#/monde/monde'
                }""", [game, level])
                p.locator(".visual-zone").wait_for(state="detached")
                p.evaluate("game => location.hash = '#/jeu/' + game", game)
                p.locator(".choices-zone button").first.wait_for()
                p.wait_for_timeout(150)
                m = p.evaluate(MEASURE)
                where = f"{game} niveau {level} en {width}x{height}"
                if shots:
                    p.screenshot(path=f"{shots}/{width}-{game}-{level}.jpg", type="jpeg")
                if m["page"] > 4 or m["side"] > 1:
                    failures.append(f"{where} : l'écran défile ({m['page']}, {m['side']})")
                if abs(m["scale"] - 1) > 0.02:
                    failures.append(f"{where} : réglettes à l'échelle {m['scale']:.2f}")
                if m["spill"]:
                    failures.append(f"{where} : du matériel dépasse de sa carte")
                if m["art"] < 0.55:
                    failures.append(f"{where} : dessin trop petit ({m['art']:.2f})")
                if m["smallest"] < 43:
                    failures.append(f"{where} : bouton de {m['smallest']:.0f} px")
        p.close()
    browser.close()
assert not failures, "\n".join(failures)
print("Réglettes à l'échelle, barres entières et dessins visibles")
