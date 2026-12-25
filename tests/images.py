"""Les images sont là avant l'écran qui les montre : une fois l'appli ouverte, chaque image d'un écran est prête
à l'instant où elle y arrive. Lancer sur le build de production avec le même environnement que parcours.py."""
import os

from playwright.sync_api import sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
errors = []
# Appelé juste après l'arrivée d'une image : « complete » n'est déjà vrai que si le navigateur l'a en mémoire.
SPY = """() => {
  window.ready = []; window.late = []
  const look = (el) => {
    const src = el.getAttribute('src') ?? el.getAttribute('href')
    if (!src.includes('.webp')) return
    const probe = new Image(); probe.src = src
    ;(probe.complete ? ready : late).push(src)
  }
  new MutationObserver(all => all.forEach(m => m.addedNodes.forEach(n => {
    if (n.matches?.('img, image')) look(n)
    n.querySelectorAll?.('img, image').forEach(look)
  }))).observe(document.body, { childList: true, subtree: true })
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    # Sans la copie hors ligne : elle télécharge aussi tout, et cacherait ce qu'on mesure.
    page = browser.new_context(viewport=dict(width=1024, height=690), service_workers="block").new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    seen = []
    page.on("request", lambda r: seen.append(r.url) if ".webp" in r.url else None)
    page.goto(url)
    page.locator("[data-start]").wait_for()
    # Le chargement est fini quand plus aucune image n'est demandée pendant une seconde.
    before = -1
    while len(seen) != before:
        before = len(seen)
        page.wait_for_timeout(1000)
    assert len(seen) == len(set(seen)), "une image est demandée deux fois"
    page.evaluate(SPY)
    page.locator("[data-start]").click()
    page.locator("[data-go]").click()
    page.locator(".home").wait_for()
    for path, count in [("monde/lettres", 15), ("monde/monde", 15), ("album", 200), ("maison", 10), ("histoires", 2)]:
        page.evaluate("path => { ready.length = late.length = 0; location.hash = '#/' + path }", path)
        page.wait_for_function("n => ready.length + late.length >= n", arg=count)
        page.wait_for_timeout(500)
        late = page.evaluate("late")
        assert not late, f"{path} : {len(late)} images pas encore là, dont {late[:3]}"
    assert not errors, errors
    browser.close()
print("Images prêtes avant l'écran")
