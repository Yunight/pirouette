"""Aucun texte sous 16 px, aucun nom coupé, aucun écran plus large que l'appareil, sur tablette et téléphone ;
les jeux conseillés se voient sans défiler."""
import os

from playwright.sync_api import sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
SIZES = [(1180, 740), (1024, 690), (768, 950), (390, 760), (360, 640), (844, 390), (568, 320)]
WORLDS = ["lettres", "nombres", "monde", "logique", "chinois"]
SCREENS = ["/", "/maison", "/aventure", "/album", "/parents", "/monde/je-compte", *[f"/monde/{w}" for w in WORLDS],
           "/jeu/piste", "/jeu/habitats", "/jeu/restaurant", "/jeu/kumon-plus", "/jeu/nombre-du-jour", "/jeu/combien-de-fois", "/jeu/ecriture"]
MEASURE = """() => {
  const bad = []
  for (const e of document.querySelectorAll('#app *')) {
    if (e.closest('svg, dialog:not([open]), .sr-only') || !e.getClientRects().length) continue
    const text = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim())
    if (!text.length) continue
    if (parseFloat(getComputedStyle(e).fontSize) < 15.9) bad.push(`trop petit : ${e.textContent.trim().slice(0, 30)}`)
    const box = e.closest('.game-tile, .dock-btn, .theme-tab, .house-categories button')?.getBoundingClientRect()
    if (!box) continue
    const range = document.createRange()
    for (const n of text) {
      range.selectNodeContents(n)
      const r = range.getBoundingClientRect()
      if (r.left < box.left - 1 || r.right > box.right + 1 || r.bottom > box.bottom + 1) bad.push(`coupé : ${n.textContent.trim()}`)
    }
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) bad.push("l'écran déborde sur le côté")
  for (const e of document.querySelectorAll('.is-advised')) if (e.getBoundingClientRect().top > innerHeight - 60) bad.push('jeu conseillé hors de l’écran')
  return { bad, advised: document.querySelectorAll('.is-advised').length }
}"""

failures = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width, height in SIZES:
        p = browser.new_page(viewport=dict(width=width, height=height), has_touch=True, reduced_motion="reduce")
        p.on("pageerror", lambda e: failures.append(str(e)))
        p.goto(url)
        p.locator("[data-start]").tap()
        p.locator("[data-go]").tap()
        p.locator(".home").wait_for()
        for screen in SCREENS:
            p.evaluate("screen => location.hash = '#' + screen", screen)
            p.wait_for_timeout(200)
            m = p.evaluate(MEASURE)
            where = f"{screen} en {width}x{height}"
            failures += [f"{where} : {b}" for b in m["bad"]]
            wanted = 2 if screen.removeprefix("/monde/") in WORLDS else 0
            if m["advised"] != wanted:
                failures.append(f"{where} : {m['advised']} jeux conseillés au lieu de {wanted}")
        p.close()
    browser.close()

for failure in failures:
    print(failure)
assert not failures, f"{len(failures)} défauts de texte ou de mise en page"
print("Textes : tous lisibles, aucun coupé, jeux conseillés visibles")
