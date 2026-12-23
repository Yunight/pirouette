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
    # Un bouton s'enfonce un peu sous le doigt, sans jamais disparaître : sinon le toucher se perd.
    smallest = p.locator("[data-library]").evaluate("""async el => {
      const width = el.offsetWidth, seen = []
      el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }))
      for (let i = 0; i < 20; i++) {
        await new Promise(requestAnimationFrame)
        seen.push(el.getBoundingClientRect().width / width)
      }
      el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' }))
      return Math.min(...seen)
    }""")
    assert 0.9 < smallest < 0.99, smallest
    owl.tap()
    expect(owl).to_have_attribute("data-mood", "love")
    p.wait_for_function("document.querySelector('.owl-pose').getAnimations().length > 0")
    expect(owl).not_to_have_attribute("data-mood", "love")

    open_parents(p)
    p.locator("[data-motion-mode]").wait_for()
    p.locator("[data-motion-mode]").select_option("lively")
    expect(p.locator("html")).to_have_attribute("data-motion", "lively")
    p.emulate_media(reduced_motion="reduce")
    expect(p.locator("html")).to_have_attribute("data-motion", "calm")
    p.locator("[data-motion-mode]").select_option("calm")
    p.emulate_media(reduced_motion="no-preference")
    p.reload()
    expect(p.locator("html")).to_have_attribute("data-motion", "calm")
    p.locator("[data-start]").tap()
    p.locator("[data-parents-access='login']").wait_for()
    p.locator('main header a[href="#/"]').tap()
    owl.tap()
    assert owl.get_attribute("data-mood") is None
    open_parents(p, create=False)
    p.locator("[data-motion-mode]").wait_for()
    p.locator("[data-motion-mode]").select_option("lively")
    p.locator("[data-set=voice]").uncheck()
    p.set_viewport_size(dict(width=360, height=640))
    p.evaluate("location.hash='#/jeu/comparer'")
    for _ in range(5):
        choices = p.locator(".choice:enabled")
        choices.first.wait_for()
        counts = choices.evaluate_all("els=>els.map(e=>e.querySelectorAll('.obj-static').length)")
        choices.nth(counts.index(max(counts))).tap()
    expect(p.locator(".reward-star.on")).to_have_count(5, timeout=8000)
    p.locator("[data-pochette]").tap()
    expect(p.locator(".sticker-big")).to_be_visible()
    assert p.evaluate("JSON.parse(localStorage['pirouette:v1']).stars") == 5
    assert not errors, errors
    browser.close()
