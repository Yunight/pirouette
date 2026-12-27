"""Fluidité : rien ne redessine l'écran en boucle, et le dessin libre reste juste après « annuler ».
Lancer sur le build de production avec le même environnement que parcours.py."""
import json
import os
from playwright.sync_api import sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")

# Une animation sans fin doit se limiter à transform et opacity, sur un élément entier (pas un morceau
# de SVG) : la carte graphique s'en charge alors seule.
LOOPS = """() => document.getAnimations()
  .filter(a => a.effect.getComputedTiming().iterations === Infinity)
  .filter(a => a.effect.target.ownerSVGElement || a.effect.getKeyframes().some(k => Object.keys(k).some(p =>
    !['transform','opacity','offset','computedOffset','easing','composite'].includes(p))))
  .map(a => a.animationName)"""
PIXELS = """() => { const c = document.querySelector('[data-canvas]')
  return Array.from(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.filter((_, i) => i % 4 !== 3)) }"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p = browser.new_page(viewport=dict(width=1024, height=768))
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(url)
    assert p.evaluate(LOOPS) == [], ("ouverture", p.evaluate(LOOPS))
    p.locator("[data-start]").click()
    # Le paysage s'efface tout seul après l'entrée dans l'appli.
    p.wait_for_selector(".splash", state="detached")
    p.locator("[data-go]").click()
    for name, selector in [("", ".home"), ("jeu/compter", ".choice"), ("jeu/train", ".wagon-missing"),
                           ("jeu/suites", ".cell-missing"), ("jeu/lettre-cachee", ".slot-missing")]:
        p.evaluate("name=>location.hash='#/'+name", name)
        p.locator(selector).first.wait_for()
        assert p.evaluate(LOOPS) == [], (name, p.evaluate(LOOPS))

    # Les réponses arrivent en fondu, sans être cachées par leur propre style : sur Firefox et iPad, quand l'arrivée
    # finit, la transition de .choice repartirait de cette opacité nulle et les images clignoteraient.
    p.evaluate("""() => { const seen = window.arrivals = []
      const look = () => document.querySelectorAll('.choice').forEach(c =>
        seen.push([c.style.opacity, Number(getComputedStyle(c).opacity)]))
      new MutationObserver(changes => {
        if (changes.some(c => [...c.addedNodes].some(n => n.matches?.('.choices')))) { look(); requestAnimationFrame(look) }
      }).observe(document.querySelector('#app'), { childList: true, subtree: true })
      location.hash = '#/jeu/habitats' }""")
    p.wait_for_function("window.arrivals.length >= 4")
    arrivals = p.evaluate("window.arrivals")
    assert all(style != "0" for style, _ in arrivals), ("clignotement", arrivals)
    assert all(shown < 0.5 for _, shown in arrivals), ("pas de fondu", arrivals)
    p.wait_for_function("""() => [...document.querySelectorAll('.choice')].every(c =>
      !c.getAttribute('style').includes('opacity') && getComputedStyle(c).opacity === '1')""")

    p.evaluate("location.hash='#/jeu/dessin'")
    p.locator("[data-canvas]").wait_for()
    p.wait_for_timeout(600)
    box = p.locator("[data-canvas]").bounding_box()

    def stroke(i):
        y = box["y"] + 10 + (i * 37) % (box["height"] - 20)
        p.mouse.move(box["x"] + 10, y)
        p.mouse.down()
        p.mouse.move(box["x"] + box["width"] / 2, box["y"] + 20 + i * 5, steps=4)
        p.mouse.move(box["x"] + box["width"] - 10, y, steps=4)
        p.mouse.up()

    for i in range(34):
        if i % 9 == 0:
            p.locator("[data-color]").nth(i // 9 * 3).click()
        if i == 20:
            p.locator("[data-stamp]").first.click()
        if i == 23:
            p.locator("[data-color='arc-en-ciel']").click()
        stroke(i)
    for _ in range(16):
        p.locator("[data-undo]").click()
    stroke(40)
    p.locator("[data-undo]").click()
    p.wait_for_timeout(800)
    kept = len(json.loads(p.evaluate("localStorage['pirouette:dessin']")))
    assert kept == 18, kept
    before = p.evaluate(PIXELS)
    # Rouvert, le dessin est refait trait par trait : il doit être le même.
    p.evaluate("location.hash='#/'")
    p.locator(".home").wait_for()
    p.evaluate("location.hash='#/jeu/dessin'")
    p.locator("[data-canvas]").wait_for()
    p.wait_for_timeout(600)
    after = p.evaluate(PIXELS)
    assert len(before) == len(after) and any(v != 255 for v in after)
    wrong = sum(abs(a - b) > 8 for a, b in zip(before, after))
    assert wrong == 0, wrong
    assert not errors, errors
    browser.close()
