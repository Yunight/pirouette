"""Les jeux du programme de grande section : réponses entières et assez grandes, à chaque niveau.
Lancer sur le build de production avec le même environnement que parcours.py."""
import os
from playwright.sync_api import sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
SIZES = [(1024, 690), (1180, 740), (768, 950), (390, 760)]
GAMES = ["ecoute-histoire", "syllabes-magiques", "je-lis", "contraires", "familles-mots", "mois", "eau", "corps-animaux",
         "lieux", "prudence", "corps", "saisons", "semaine", "dictionnaire"]
MEASURE = """() => {
  const boxes = [...document.querySelectorAll('.choices-zone button')].map(e => e.getBoundingClientRect())
  return { bottom: Math.max(...boxes.map(b => b.bottom)) - innerHeight, side: document.documentElement.scrollWidth - innerWidth,
    smallest: Math.min(...boxes.flatMap(b => [b.width, b.height])) }
}"""
# Les cartes arrivent l'une après l'autre en grandissant : on mesure leur taille une fois posées.
SETTLED = "Promise.all(document.querySelector('.choices-zone').getAnimations({ subtree: true }).map(a => a.finished.catch(() => {})))"
FRAMES = "new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))"
failures = []

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width, height in SIZES:
        p = browser.new_page(viewport=dict(width=width, height=height), reduced_motion="reduce")
        p.on("pageerror", lambda e: failures.append(str(e)))
        p.goto(url)
        p.locator("[data-start]").click()
        p.locator("[data-go]").click()
        p.locator(".home").wait_for()
        # Tous les jeux d'un monde se voient d'un coup sur une tablette.
        for world in ["lettres", "nombres", "monde"] if width > 700 else []:
            p.evaluate("world => location.hash = '#/monde/' + world", world)
            p.locator(".game-tile").first.wait_for()
            if p.locator("[data-all]").count():
                p.locator("[data-all]").click()
            p.evaluate(FRAMES)
            over = p.evaluate("document.documentElement.scrollHeight - innerHeight")
            if over > 1:
                failures.append((f"{width}x{height}", world, over))
        for level in range(1, 11):
            p.evaluate("""([games, level]) => {
              const state = JSON.parse(localStorage['pirouette:v1'])
              state.settings.voice = false // sans la voix, la consigne écrite est la plus longue
              for (const id of games) state.games[id] = { ...state.games[id], level }
              localStorage['pirouette:v1'] = JSON.stringify(state)
              document.dispatchEvent(new Event('visibilitychange'))
            }""", [GAMES, level])
            for game in GAMES:
                p.evaluate("location.hash = '#/monde/monde'")
                p.locator(".choices-zone").wait_for(state="detached")
                p.evaluate("game => location.hash = '#/jeu/' + game", game)
                p.locator(".choices-zone button").first.wait_for()
                assert p.locator(".level-short").inner_text().endswith(f"{level}/10")
                p.evaluate(FRAMES)
                p.evaluate(SETTLED)
                m = p.evaluate(MEASURE)
                if m["bottom"] > 0 or m["side"] > 1 or m["smallest"] < 46 - 0.01:
                    failures.append((f"{width}x{height}", game, level, m))
        p.close()

    # Une bonne réponse, avec un vrai toucher, fait avancer la partie.
    p = browser.new_page(viewport=dict(width=1024, height=690), has_touch=True, reduced_motion="reduce")
    p.goto(url)
    p.locator("[data-start]").tap()
    p.locator("[data-go]").tap()
    p.locator(".home").wait_for()
    for game in ["ecoute-histoire", "eau"]:
        p.evaluate("game => location.hash = '#/jeu/' + game", game)
        p.wait_for_function("id => JSON.parse(localStorage['pirouette:v1']).games[id]?.last", arg=game)
        p.locator(".choice").first.tap()
        if not p.locator(".choice.is-correct").count():
            p.locator(".choice:not([disabled])").first.tap()
        p.locator(".choice.is-correct").wait_for()
        # La question suivante arrive, avec des réponses à toucher.
        p.locator(".dots .dot-current:nth-child(2)").wait_for()
        p.locator(".choice.is-correct").wait_for(state="detached")
        assert p.locator(".choice:not([disabled])").count() == 2
    browser.close()

for failure in failures:
    print(*failure if isinstance(failure, tuple) else [failure])
assert not failures, f"{len(failures)} écrans coupés"
print("Programme de grande section : tous les niveaux tiennent à l'écran")
