"""Lancer sur le build de production avec le même environnement que parcours.py."""
import os
from playwright.sync_api import sync_playwright, expect
from parents_access import open_parents

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p = browser.new_page(has_touch=True, viewport=dict(width=768, height=1024))
    p.set_default_timeout(7000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(url)
    expect(p.locator("html")).to_have_attribute("data-motion", "normal")
    p.locator("[data-start]").tap()
    p.locator("[data-skip]").tap()
    owl = p.locator("[data-mascot]")
    owl.tap()
    expect(owl).to_have_attribute("data-mood", "love")
    p.wait_for_function("document.querySelector('.owl-pose').getAnimations().length > 0")
    expect(owl).not_to_have_attribute("data-mood", "love")

    p.emulate_media(reduced_motion="reduce")
    def route(name, selector):
        p.evaluate("name=>location.hash='#/'+name",name)
        p.locator(selector).first.wait_for()
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),name

    for w,h in [(768,1024),(320,568),(568,320)]:
        p.set_viewport_size(dict(width=w,height=h))
        # Attendre le recalcul de la mise en page après un changement de taille.
        p.evaluate("new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))")
        route("jeu/ecriture",".pen-paper")
        route("maison", ".house-scene")
        p.locator("[data-category='wall']").tap()
        p.locator("[data-option='2']").tap()
        expect(p.locator(".house-scene")).to_have_attribute("data-wall", "2")
        p.locator("[data-category='objects']").tap()
        p.locator("[data-option='2']").tap()
        prop = p.locator(".house-scene").get_by_role("button", name="Chaise", exact=True).last
        expect(prop).to_have_attribute("aria-pressed", "true")
        p.locator("[data-move]").tap()
        p.locator(".house-placement").tap(position={"x": 50, "y": 70})
        prop.press("ArrowRight")
        p.locator("[data-remove]").tap()
        p.locator("[data-mode='owl']").tap()
        p.locator("[data-category='hat']").tap()
        p.get_by_role("button", name="Couronne", exact=True).tap()
        p.locator("[data-category='glasses']").tap()
        p.get_by_role("button", name="Rondes", exact=True).tap()
        assert p.evaluate("JSON.parse(localStorage['pirouette:v1']).settings.owl.glasses === 1")
        route("aventure","[data-stop]")
        p.locator("[data-stop='3']").click()
        expect(p.locator(".trail section:visible")).to_have_count(1)
        p.locator("[data-break]").click()
        expect(p.locator("[data-outside]")).to_be_visible()
        route("histoires","[data-mission]")
        p.locator("[data-book='1']").click()
        expect(p.locator("[data-mission]")).to_have_attribute("href","#/jeu/panier")
    p.set_viewport_size(dict(width=1280, height=680))
    route("maison", ".house-scene")
    p.get_by_role("button", name="Noël", exact=True).tap()
    expect(p.locator(".house-garland")).to_be_visible()
    p.locator("[data-category='objects']").tap()
    p.locator(".house-swatches").get_by_role("button", name="Sapin de Noël", exact=True).tap()
    tree = p.locator(".house-scene").get_by_role("button", name="Sapin de Noël", exact=True)
    expect(tree).to_be_visible()
    p.locator("[data-category='roomPreset']").tap()
    p.get_by_role("button", name="Hiver", exact=True).tap()
    expect(tree).to_be_visible()
    p.locator("[data-mode='owl']").tap()
    p.get_by_role("button", name="Père Noël", exact=True).tap()
    expect(p.get_by_role("button", name="Père Noël", exact=True)).to_have_attribute("aria-pressed", "true")
    p.locator("[data-category='glasses']").tap()
    p.get_by_role("button", name="Étoilées", exact=True).tap()
    assert p.evaluate("JSON.parse(localStorage['pirouette:v1']).settings.owl.clothes === 2")
    assert p.evaluate("document.documentElement.scrollHeight <= innerHeight")

    p.set_viewport_size(dict(width=768,height=1024))
    route("",".home")
    expect(p.locator('.home .mascot image[href*="habit-2"]')).to_have_count(1)
    open_parents(p)
    p.locator("[data-sheet]").wait_for()
    p.evaluate("window.print=()=>{}")
    p.locator("[data-worksheet]").click()
    p.emulate_media(media="print")
    expect(p.locator("#print-root svg")).to_have_count(20)
    expect(p.locator("#print-root")).to_be_visible()
    p.emulate_media(media="screen")
    p.locator("[data-create-profile] input").fill("Lina")
    p.locator("[data-create-profile] button").click()
    p.locator("[data-start]").click()
    p.locator(".home").wait_for()
    assert p.evaluate("""()=>{
      const k='pirouette:v1',id=localStorage['pirouette:active']
      const child=JSON.parse(localStorage[k+':'+id])
      return child.profile.name==='Lina'&&!child.settings?.hat&&JSON.parse(localStorage[k]).settings.hat===7
    }""")
    assert not errors,errors
