"""Téléphone couché : l'accueil, la maison et l'aventure tiennent sans défiler, avec de l'air entre les blocs."""
import os
from playwright.sync_api import sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
# Un Xiaomi en plein écran, le même avec la barre du navigateur, un grand et deux petits téléphones.
SIZES = [(822, 369), (822, 310), (915, 412), (667, 375), (568, 320)]
MEASURE = """() => {
  const box = (s) => [...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect())
  const cards = box('.home-worlds .world-card'), dock = box('.home-dock > *'), top = box('.home-top > *')
  return {
    haut: cards[0].top - Math.max(...top.map((b) => b.bottom)),
    rangees: cards[4].top - cards[0].bottom,
    barre: dock[0].top - cards[7].bottom,
    bas: innerHeight - Math.max(...dock.map((b) => b.bottom)),
    gauche: cards[0].left,
    coupees: [...document.querySelectorAll('.world-card, .dock-btn, .mission')].filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1).length,
  }
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width, height in SIZES:
        page = browser.new_page(viewport=dict(width=width, height=height), has_touch=True, reduced_motion="reduce")
        page.goto(url)
        page.locator("[data-start]").tap()
        page.locator("[data-go]").tap()
        page.locator(".home").wait_for()
        for route, screen in (("", ".home"), ("maison", ".house-screen"), ("aventure", ".adventure")):
            page.evaluate("r => location.hash = '#/' + r", route)
            page.locator(screen).wait_for()
            page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
            extra = page.evaluate("document.documentElement.scrollHeight - innerHeight")
            assert extra <= 0, f"{width}x{height} {screen} défile de {extra} px"
            if not route:
                gaps = page.evaluate(MEASURE)
                assert gaps.pop("coupees") == 0, f"{width}x{height} : un texte est coupé"
                assert min(gaps.values()) >= 12, f"{width}x{height} : trop serré {gaps}"
        page.close()
    browser.close()
print("Téléphone couché : accueil, maison et aventure tiennent, avec de l'air")
