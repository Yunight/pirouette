"""Tablette en paysage : toutes les familles de coloriages et les réponses des syllabes tiennent à l'écran.
Lancer sur le build de production avec le même environnement que parcours.py."""
import os
from playwright.sync_api import sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
# De la petite tablette à la grande, avec et sans les barres du navigateur.
SIZES = [(960, 600), (1024, 690), (1024, 768), (1180, 740), (1180, 820), (1280, 720), (1366, 950)]
# Ce qui dépasse de la page, et le plus petit côté des boutons mesurés.
MEASURE = """selector => {
  const boxes = [...document.querySelectorAll(selector)].map(e => e.getBoundingClientRect())
  return { over: document.documentElement.scrollHeight - innerHeight, side: document.documentElement.scrollWidth - innerWidth,
    bottom: Math.max(...boxes.map(b => b.bottom)) - innerHeight, smallest: Math.min(...boxes.flatMap(b => [b.width, b.height])) }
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

        def check(name, selector):
            m = p.evaluate(MEASURE, selector)
            if m["over"] > 1 or m["side"] > 1 or m["bottom"] > 0 or m["smallest"] < 46:
                failures.append((f"{width}x{height}", name, m))

        for game in ["coloriage", "coloriage-magique", "zh-coloriage"]:
            p.evaluate("game => location.hash = '#/jeu/' + game", game)
            p.locator(".gallery-item").first.wait_for()
            for i in range(p.locator("[data-family]").count()):
                p.locator("[data-family]").nth(i).click()
                check(f"{game}, famille {i + 1}", ".gallery-item")

        for level in range(1, 11):
            p.evaluate("""level => {
              const state = JSON.parse(localStorage['pirouette:v1'])
              state.games.syllabes = { ...state.games.syllabes, level }
              localStorage['pirouette:v1'] = JSON.stringify(state)
              document.dispatchEvent(new Event('visibilitychange'))
            }""", level)
            # Les mots sont tirés au sort : plusieurs tirages.
            for _ in range(3):
                p.evaluate("location.hash = '#/monde/lettres'")
                p.locator(".choice").first.wait_for(state="detached")
                p.evaluate("location.hash = '#/jeu/syllabes'")
                p.locator(".choice").first.wait_for()
                assert p.evaluate("JSON.parse(localStorage['pirouette:v1']).games.syllabes.level") == level
                check(f"syllabes, niveau {level}", ".choice")
        p.close()
    browser.close()

for failure in failures:
    print(*failure if isinstance(failure, tuple) else [failure])
assert not failures, f"{len(failures)} écrans coupés"
print("Tablette en paysage : coloriages et syllabes entiers")
