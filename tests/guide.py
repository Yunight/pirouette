"""Ce qui guide l'enfant qui ne lit pas : la carte brille quand la voix la nomme, et « Montre-moi » joue un autre
exemple sans donner la réponse. Lancer sur le build de production avec le même environnement que parcours.py."""
import os

from playwright.sync_api import sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
shots = os.getenv("PIROUETTE_CAPTURES")
SCREEN = "() => [document.querySelector('[data-prompt]').textContent, document.querySelector('.choices, .seq-cards').textContent]"
errors = []


def play(p, game, level=1):
    p.evaluate("""([id, level]) => {
      const state = JSON.parse(localStorage['pirouette:v1'])
      state.games[id] = { ...state.games[id], level }
      localStorage['pirouette:v1'] = JSON.stringify(state)
      document.dispatchEvent(new Event('visibilitychange'))
      window.lit = []
      location.hash = '#/monde/monde'
    }""", [game, level])
    p.locator(".visual-zone").wait_for(state="detached")
    p.evaluate("game => location.hash = '#/jeu/' + game", game)
    p.locator(".choices-zone button").first.wait_for()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--autoplay-policy=no-user-gesture-required"])
    for width, height in [(1024, 690), (390, 760)]:
        p = browser.new_page(viewport=dict(width=width, height=height))
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.goto(url)
        p.locator("[data-start]").click()
        p.locator("[data-skip]").click()
        p.locator(".home").wait_for()
        # Les cartes allumées, dans l'ordre où elles le sont.
        p.evaluate("""() => { window.lit = []; new MutationObserver(all => all.forEach(({ target: t }) => {
          if (t.classList.contains('is-said') && window.lit.at(-1) !== t) window.lit.push(t)
        })).observe(document.body, { subtree: true, attributeFilter: ['class'] }) }""")
        for game in ["mois", "graine"]:
            play(p, game)
            p.wait_for_function("() => window.lit.length > 1", timeout=20000)
            if shots:
                p.screenshot(path=f"{shots}/{width}-brille-{game}.png")
            assert p.evaluate("() => window.lit.every((b, i) => b === document.querySelectorAll('.choices-zone button')[i])"), game
        # Une réponse nommée seule ne brille pas.
        play(p, "formes")
        p.wait_for_timeout(5000)
        assert p.evaluate("() => window.lit.length") == 0, "« Les formes » montre la réponse"

        for game in ["habitats", "additions", "en-animaux"]:
            play(p, game)
            before = p.evaluate(SCREEN)
            p.locator("[data-guide-game]").click()
            p.locator(".demo-stop").wait_for()
            assert p.evaluate(SCREEN) != before, f"{game} : le même exemple"
            p.locator(".demo-hand").wait_for(timeout=20000)
            p.locator(".is-demo .choice.is-correct").wait_for(timeout=5000)
            if shots:
                p.screenshot(path=f"{shots}/{width}-montre-{game}.png")
            assert p.evaluate("() => { const r = document.querySelector('.demo-stop').getBoundingClientRect(); return r.right <= innerWidth && r.height >= 46 }")
            p.locator(".demo-stop").wait_for(state="detached", timeout=15000)
            assert p.evaluate(SCREEN) == before, f"{game} : la question de l'enfant n'est pas revenue"
            assert p.locator(".is-correct, .is-hint, .demo-hand").count() == 0
        # « À moi ! » rend la main tout de suite.
        play(p, "habitats")
        before = p.evaluate(SCREEN)
        p.locator("[data-guide-game]").click()
        p.locator(".demo-stop").click()
        assert p.evaluate(SCREEN) == before
        p.locator(".choice").first.click()
        p.locator(".choice.is-correct, .choice.is-wrong").first.wait_for()
        p.close()
    browser.close()
assert not errors, errors
print("Les cartes brillent avec la voix, et « Montre-moi » joue un autre exemple")
