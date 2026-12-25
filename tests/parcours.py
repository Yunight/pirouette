"""Après npm run build et npm run preview, lancer python tests/parcours.py."""
import json
import os
from playwright.sync_api import sync_playwright
from parents_access import enter_pin

URL = os.getenv("PIROUETTE_URL", "http://localhost:4173/")


def check_layout(page, selector):
    box = page.locator(selector).bounding_box()
    assert box and box["x"] >= 0 and box["y"] >= 0, (selector, box)
    assert box["x"] + box["width"] <= page.viewport_size["width"] + 1, (selector, box)
    assert box["y"] + box["height"] <= page.viewport_size["height"] + 1, (selector, box)


def resize(page, width, height):
    page.set_viewport_size(dict(width=width, height=height))
    # Attendre le recalcul de la mise en page après un changement de taille.
    page.evaluate("new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))")


def state(page):
    return page.evaluate("JSON.parse(localStorage['pirouette:v1'])")


sizes = [(320, 568), (360, 640), (390, 844), (568, 320), (768, 1024), (1024, 768)]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(reduced_motion="reduce", has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(URL)
    page.locator("[data-start]").tap()
    page.locator("[data-go]").wait_for()
    page.evaluate("document.fonts.ready")
    for width, height in sizes:
        resize(page, width, height)
        check_layout(page, "[data-go]")
    page.locator("[data-go]").tap()
    page.locator(".home").wait_for()
    page.evaluate("""() => {
      const s = JSON.parse(localStorage['pirouette:v1'])
      s.settings.voice = false
      localStorage['pirouette:v1'] = JSON.stringify(s)
    }""")
    page.goto(URL + "#/jeu/comparer")
    page.reload()
    page.locator("[data-start]").tap()
    page.locator(".level-chip").wait_for()
    for width, height in reversed(sizes):
        resize(page, width, height)
        check_layout(page, ".level-chip")
        check_layout(page, ".dots")
        for choice in page.locator(".choice").all():
            box = choice.bounding_box()
            assert box["y"] + box["height"] <= height
    page.wait_for_function("navigator.serviceWorker.controller !== null", timeout=10000)
    page.context.set_offline(True)
    for index in range(5):
        choices = page.locator(".choice:enabled")
        choices.first.wait_for()
        counts = choices.evaluate_all("els => els.map(e => e.querySelectorAll('.obj-static').length)")
        choices.nth(counts.index(max(counts))).tap()
        if index == 0:
            # Simuler la mise en veille au milieu des félicitations.
            page.evaluate("Object.defineProperty(document, 'hidden', {value:true, configurable:true})")
            page.wait_for_timeout(2100)
            assert choices.count() == 0
            page.evaluate("delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))")
    page.reload()
    page.locator("[data-start]").wait_for()
    page.context.set_offline(False)
    saved = state(page)
    game = saved["games"]["comparer"]
    # Une partie réussie ne suffit pas pour monter : il en faut deux de suite.
    assert game["rounds"] == 1 and game["level"] == 1 and game["streak"] == 1 and saved["stars"] == 5
    # Jamais les deux à la fois : les Pokémon attendent que l'album d'autocollants soit complet.
    assert len(saved["stickers"]) == 1 and saved["pokemon"] == []
    assert not errors, errors
    page.goto(URL + "#/")
    page.locator("[data-start]").tap()
    page.locator("[data-library]").tap()
    page.locator("[data-shelf] a[href='#/jeu/comparer']").wait_for()
    page.locator("[data-shelf] button", has_text="Fermer").tap()
    # Sur un petit téléphone, l'accueil défile : on remonte en haut.
    page.evaluate("scrollTo(0, 0)")
    check_layout(page, "[data-parents]")
    page.locator("[data-parents]").tap()
    page.locator("[data-parents-access='setup']").wait_for()
    enter_pin(page, "004", "004")
    page.get_by_text("Le code doit contenir exactement quatre chiffres.").wait_for()
    enter_pin(page, "0042", "1234")
    page.get_by_text("Les deux codes doivent être identiques.").wait_for()
    # Sans le bon calcul, pas de code.
    page.locator("[name='code']").fill("0042")
    page.locator("[name='confirmation']").fill("0042")
    page.locator("[name='sum']").fill("1")
    page.locator("[data-parents-access] [type='submit']").tap()
    page.get_by_text("Ce n’est pas le bon résultat.").wait_for()
    enter_pin(page, "0042", "0042")
    page.locator("[data-export]").wait_for()
    with page.expect_download() as download:
        page.locator("[data-export]").click()
    data = json.loads(download.value.path().read_text())
    assert data["stars"] == 5 and "profile" not in data
    page.locator("[data-reset]").click()
    page.locator("[data-confirm]").click()
    assert state(page)["stars"] == 0
    page.once("dialog", lambda dialog: dialog.accept())
    page.locator("[data-file]").set_input_files(download.value.path())
    page.get_by_text("Progression restaurée.").wait_for(timeout=5000)
    assert state(page)["stars"] == 5

    page.locator('.parents a[href="#/"]').tap()
    page.locator(".home").wait_for()
    page.locator("[data-parents]").tap()
    enter_pin(page, "1234")
    page.get_by_text("Ce code n’est pas correct.", exact=False).wait_for()
    assert page.locator("[data-export]").count() == 0
    page.locator("[data-forgot]").tap()
    recovery = page.locator("[data-parents-access='year']")
    recovery.locator("[name='year']").fill("1900")
    recovery.locator("[type='submit']").tap()
    page.get_by_text("Entrez l’année en cours avec quatre chiffres.").wait_for()
    recovery.locator("[name='year']").fill(str(page.evaluate("new Date().getFullYear()")))
    recovery.locator("[type='submit']").tap()
    page.locator("[data-parents-access='reset']").wait_for()
    enter_pin(page, "0099", "0099")
    page.locator("[data-export]").wait_for()

    page.reload()
    page.locator("[data-start]").tap()
    page.locator("[data-parents-access='login']").wait_for()
    enter_pin(page, "0042")
    page.get_by_text("Ce code n’est pas correct.", exact=False).wait_for()
    enter_pin(page, "0099")
    page.locator("[data-export]").wait_for()
    assert state(page)["stars"] == 5
    assert not errors, errors
    browser.close()
