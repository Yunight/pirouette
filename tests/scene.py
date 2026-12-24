"""Le dessin d'un jeu remplit sa scène et n'en dépasse pas, sur tablette et téléphone (voir src/lib/fit.js et src/scene.css)."""
import os

from playwright.sync_api import sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
# Un jeu de chaque sorte de scène : dessin seul, cases à remplir, grilles, matériel agrandi.
GAMES = ["habitats", "graine", "robot", "marchande", "cubes", "differences", "miroir", "en-fruits", "additions", "partage"]
SIZES = [(1024, 690), (768, 950), (390, 760)]
MEASURE = """() => {
  const zone = document.querySelector('.visual-zone')
  const z = zone.getBoundingClientRect(), e = zone.firstElementChild.getBoundingClientRect()
  return { width: e.width / z.width, height: e.height / z.height, page: document.documentElement.scrollHeight - innerHeight }
}"""

failures = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width, height in SIZES:
        p = browser.new_page(viewport=dict(width=width, height=height), has_touch=True, reduced_motion="reduce")
        p.goto(url)
        p.locator("[data-start]").tap()
        p.locator("[data-skip]").tap()
        p.locator(".home").wait_for()
        for game in GAMES:
            p.evaluate("location.hash = '#/'")
            p.locator(".home").wait_for()
            p.evaluate("game => location.hash = '#/jeu/' + game", game)
            p.locator(".visual-zone > *").first.wait_for(state="attached")
            p.evaluate("() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))")
            m = p.evaluate(MEASURE)
            if max(m["width"], m["height"]) < 0.3 or max(m["width"], m["height"]) > 1.01 or m["page"] > 1:
                failures.append((f"{width}x{height}", game, m))
        p.close()
    browser.close()

for failure in failures:
    print(*failure)
assert not failures, f"{len(failures)} dessins trop petits ou coupés"
print("Scènes : le dessin de chaque jeu remplit sa place")
