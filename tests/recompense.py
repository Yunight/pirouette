"""Dessin libre puis récompense : la feuille a une vraie taille, et la fête tient à l'écran, coffret ouvert compris.
Lancer sur le build de production avec le même environnement que parcours.py."""
import json
import os
from playwright.sync_api import sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
SAVED = json.dumps(dict(studioDone=2, profile=dict(name="Lou", avatar="🦊"), settings=dict(voice=False, sound=True)))
# Ce qui sort de l'écran parmi le titre, le coffret, la surprise et les boutons.
OUTSIDE = """() => [...document.querySelectorAll('.reward-title, .pochette, .sticker-big, .reveal-name, .reward-screen .btn')]
  .map(e => [e.className, e.getBoundingClientRect()])
  .filter(([, b]) => b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight).map(([name]) => name)"""
failures = []

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width, height in [(1024, 690), (768, 950), (390, 760), (844, 390)]:
        size = f"{width}x{height}"
        p = browser.new_page(viewport=dict(width=width, height=height))
        p.set_default_timeout(7000)
        p.on("pageerror", lambda e: failures.append(str(e)))
        p.goto(url)
        p.evaluate("saved => localStorage.setItem('pirouette:v1', saved)", SAVED)
        p.reload()
        p.locator("[data-start]").click()
        p.wait_for_selector(".splash", state="detached")
        p.evaluate("location.hash = '#/jeu/dessin'")
        p.locator("[data-canvas]").wait_for()
        p.wait_for_timeout(600)
        box = p.locator("[data-canvas]").bounding_box()
        if box["height"] < 150:
            failures.append((size, "feuille", box))
            continue
        for i in range(3):
            p.mouse.move(box["x"] + 20 + i * 30, box["y"] + 20)
            p.mouse.down()
            p.mouse.move(box["x"] + 60 + i * 30, box["y"] + 80, steps=4)
            p.mouse.up()
        p.locator("[data-finish]").click()
        p.locator("[data-pochette]").wait_for()
        p.wait_for_timeout(1800)
        if out := p.evaluate(OUTSIDE):
            failures.append((size, "coffret fermé", out))
        p.locator("[data-pochette]").click()
        p.locator(".sticker-big").wait_for()
        p.wait_for_timeout(900)
        if out := p.evaluate(OUTSIDE):
            failures.append((size, "surprise sortie", out))
        assert p.evaluate("JSON.parse(localStorage['pirouette:v1']).stickers.length") == 1
        p.close()
    browser.close()

assert not failures, failures
