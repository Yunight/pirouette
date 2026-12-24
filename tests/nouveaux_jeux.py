"""Les jeux ajoutés après la revue de chaque thème : ils tiennent à l'écran, et se jouent vraiment du doigt.
Lancer sur le build de production avec le même environnement que parcours.py."""
import os

from playwright.sync_api import sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
GAMES = ["tour-du-monde", "origines", "metiers", "durees", "presque-pareil", "ecrits", "ombres", "sudoku", "tableau", "mesures", "boulier",
         "nuances", "labyrinthes", "combien-de-fois", "pair-impair", "laboratoire", "nombre-mystere", "en-actions", "en-combien", "zh-repas"]
FRAMES = "new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))"
MEASURE = """() => {
  const boxes = [...document.querySelectorAll('.choices-zone button')].map(e => e.getBoundingClientRect())
  const root = document.documentElement, scene = document.querySelector('.visual-zone')
  const [z, e] = [scene, scene.firstElementChild ?? scene].map(x => x.getBoundingClientRect())
  return { page: root.scrollHeight - innerHeight, side: root.scrollWidth - innerWidth, over: Math.round(Math.max(e.width - z.width, e.height - z.height)),
    smallest: Math.min(...boxes.flatMap(b => [b.width, b.height])) }
}"""
failures = []


def opened(browser, width, height):
    p = browser.new_page(viewport=dict(width=width, height=height), reduced_motion="reduce")
    p.on("pageerror", lambda e: failures.append(str(e)))
    p.goto(url)
    p.locator("[data-start]").click()
    p.locator("[data-go]").click()
    p.locator(".home").wait_for()
    return p


def play(p, game, level):
    p.evaluate("""([id, level]) => {
      const state = JSON.parse(localStorage['pirouette:v1'])
      state.games[id] = { ...state.games[id], level }
      localStorage['pirouette:v1'] = JSON.stringify(state)
      document.dispatchEvent(new Event('visibilitychange'))
      location.hash = '#/monde/monde'
    }""", [game, level])
    p.locator(".visual-zone").wait_for(state="detached")
    p.evaluate("game => location.hash = '#/jeu/' + game", game)
    p.locator(".visual-zone").wait_for(state="attached")
    p.evaluate(FRAMES)


def solved(p, what):
    """Une bonne réponse remplit le premier point de la partie."""
    try:
        p.locator(".dot-star, .dot-ok").first.wait_for(timeout=4000)
    except Exception:
        failures.append(f"{what} : la bonne réponse n'est pas comptée")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width, height in [(1024, 690), (768, 950), (390, 760)]:
        p = opened(browser, width, height)
        for world in ["logique", "anglais"] if width > 700 else []:
            p.evaluate("world => location.hash = '#/monde/' + world", world)
            p.locator(".game-tile").first.wait_for()
            if p.locator("[data-all]").count():
                p.locator("[data-all]").click()
            p.evaluate(FRAMES)
            over = p.evaluate("document.documentElement.scrollHeight - innerHeight")
            if over > 1:
                failures.append((f"{width}x{height}", world, over))
        for level in [1, 5, 8, 10]:
            for game in GAMES:
                play(p, game, level)
                m = p.evaluate(MEASURE)
                if m["page"] > 1 or m["side"] > 1 or m["over"] > 1 or m["smallest"] < 46 - 0.01:
                    failures.append((f"{width}x{height}", game, level, m))
        p.close()

    p = opened(browser, 1024, 690)
    # Le labyrinthe : on essaie chaque passage, et on revient sur ses pas quand c'est bouché.
    play(p, "labyrinthes", 3)
    box = p.locator(".maze > svg").bounding_box()
    cell = box["width"] / (5 * 40 + 6) * 40

    def go(i):
        p.mouse.move(box["x"] + cell * (i % 5 + 0.57), box["y"] + cell * (i // 5 + 0.57))
        left, top = p.evaluate("(e => [parseFloat(e.left), parseFloat(e.top)])(document.querySelector('.maze-hero').style)")
        return int(left / 100 * 5) + 5 * int(top / 100 * 3)

    def explore(i, seen):
        if i == 14:
            return True
        seen.add(i)
        near = [i + 1] * (i % 5 < 4) + [i + 5] * (i < 10) + [i - 1] * (i % 5 > 0) + [i - 5] * (i > 4)
        for j in near:
            if j in seen:
                continue
            if go(j) != j:
                go(i)
            elif explore(j, seen):
                return True
            else:
                go(i)
        return False

    go(0)
    p.mouse.down()
    if not explore(0, set()):
        failures.append("labyrinthe : pas de chemin du doigt")
    p.mouse.up()
    solved(p, "labyrinthes")

    # Le sudoku : deux erreurs, et la bonne réponse s'entoure de vert.
    play(p, "sudoku", 3)
    for _ in range(12):
        if not p.locator(".sudoku .is-next").count():
            break
        hint = p.locator(".gs-tools .is-hint")
        left = p.locator(".sudoku .is-next").get_attribute("data-cell")
        for b in p.locator(".gs-tools button").all():
            (hint if hint.count() else b).click()
            following = p.locator(".sudoku .is-next")
            if not following.count() or following.get_attribute("data-cell") != left:
                break
    solved(p, "sudoku")

    # Le boulier : toucher la quatrième perle en pousse quatre.
    play(p, "boulier", 4)
    n = int(p.locator(".bubble b").first.inner_text())
    p.locator(f'[data-bead="{n - 1}"]').click()
    p.locator(".tool-done").click()
    solved(p, "boulier")

    # Mon décor : on pose trois dessins, on en déplace un, et tout est encore là en revenant.
    p.evaluate("location.hash = '#/jeu/decor'")
    p.locator("[data-add]").first.wait_for()
    for i in range(3):
        p.locator("[data-add]").nth(i).click()
    item = p.locator(".decor-item").last
    start = item.bounding_box()
    x, y = start["x"] + start["width"] / 2, start["y"] + start["height"] / 2
    p.mouse.move(x, y)
    p.mouse.down()
    p.mouse.move(x - 90, y - 120, steps=4)
    p.mouse.up()
    end = item.bounding_box()
    if abs(end["x"] - start["x"] + 90) > 3 or abs(end["y"] - start["y"] + 120) > 3:
        failures.append(f"décor : le dessin ne suit pas le doigt ({start} puis {end})")
    p.evaluate("location.hash = '#/'")
    p.locator(".home").wait_for()
    p.evaluate("location.hash = '#/jeu/decor'")
    p.locator("[data-add]").first.wait_for()
    if p.locator(".decor-item").count() != 3:
        failures.append("décor : les dessins posés ont disparu")
    p.locator("[data-finish]").click()
    p.get_by_text("Raconte ton histoire !").wait_for()

    # Mon piano : suivre les touches qui brillent joue l'air jusqu'au bout.
    p.evaluate("location.hash = '#/jeu/piano'")
    p.locator("[data-song]").first.click()
    for _ in range(11):
        p.locator(".is-next[data-key]").click()
    p.get_by_text("Quelle belle musique !").wait_for()
    p.close()
    browser.close()

for failure in failures:
    print(*(failure if isinstance(failure, tuple) else [failure]))
assert not failures, f"{len(failures)} défauts dans les nouveaux jeux"
print("Nouveaux jeux : tout tient à l'écran et se joue du doigt")
