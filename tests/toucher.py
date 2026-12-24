"""Le retour au toucher : un rond de lumière sous le doigt et un petit bruit, sur chaque bouton, sans rien laisser
derrière. Lancer sur le build de production avec le même environnement que parcours.py."""
import os

from playwright.sync_api import sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
shots = os.getenv("PIROUETTE_CAPTURES")
errors = []
SPY = """() => {
  window.rings = 0; window.notes = 0
  new MutationObserver(all => all.forEach(m => m.addedNodes.forEach(n => { if (n.className === 'touch-ring') window.rings++ })))
    .observe(document.body, { childList: true, subtree: true })
  const make = AudioContext.prototype.createOscillator
  AudioContext.prototype.createOscillator = function () { window.notes++; return make.call(this) }
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for motion in ["no-preference", "reduce"]:
        page = browser.new_page(viewport=dict(width=1024, height=690), has_touch=True, reduced_motion=motion)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url)
        page.evaluate(SPY)
        page.locator("[data-start]").tap()
        page.locator("[data-skip]").tap()
        page.locator(".home").wait_for()

        def touch(selector):
            page.wait_for_timeout(500)
            page.evaluate("() => { window.rings = 0; window.notes = 0 }")
            page.locator(selector).first.tap()
            if shots and motion != "reduce":
                page.screenshot(path=f"{shots}/toucher-{selector.strip('.[]').replace(' ', '')}.png")
            page.wait_for_timeout(150)
            return page.evaluate("() => [window.rings, window.notes]")

        lights = 0 if motion == "reduce" else 1
        rings, one_tap = touch(".world-card")  # ce bouton avait déjà son bruit : un seul, pas deux
        assert rings == lights and 0 < one_tap <= 3, (motion, rings, one_tap)
        rings, notes = touch(".topbar a, .topbar button")  # celui-ci était muet
        assert rings == lights and notes == one_tap, (motion, rings, notes)
        page.evaluate("location.hash = '#/jeu/habitats'")
        page.locator(".choice").first.wait_for()
        rings, notes = touch(".choice")
        assert rings == lights and notes > one_tap, (motion, rings, notes)
        page.evaluate("location.hash = '#/jeu/piano'")
        page.locator(".piano-key").first.wait_for()
        rings, notes = touch(".piano-key")
        assert notes <= 2, ("le piano ne joue que sa note", notes)
        page.wait_for_timeout(700)
        assert page.locator(".touch-ring").count() == 0
        page.close()
    browser.close()
assert not errors, errors
print("Chaque bouton répond au toucher : lumière et petit bruit")
