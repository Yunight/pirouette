"""Parcours tactiles après npm run build et npm run preview (voir README)."""
import os
from playwright.sync_api import sync_playwright, expect

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")


def open_game(page, name):
    page.evaluate("name => location.hash = '#/jeu/' + name", name)
    page.wait_for_function("id => JSON.parse(localStorage['pirouette:v1']).games[id]?.last", arg=name)
    expect(page.locator(".level-chip")).to_be_visible()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p = browser.new_page(reduced_motion="reduce", has_touch=True, viewport=dict(width=320, height=568))
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(url)
    p.locator("[data-start]").tap()
    p.locator("[data-go]").tap()
    p.locator(".home").wait_for()
    expect(p.locator(".mission-game")).to_have_count(3)
    expect(p.locator(".mission-game.is-next")).to_have_count(1)

    open_game(p, "robot")
    grid = p.locator(".robot-grid span")
    expect(grid).to_have_count(9)
    cells = grid.evaluate_all("els=>els.map(e=>e.querySelector('svg')?.getAttribute('aria-label')||e.textContent)")
    delta = cells.index("⭐") - cells.index("🤖")
    keys = p.locator(".robot-steps button")
    assert keys.last.bounding_box()["y"] + keys.last.bounding_box()["height"] <= 568
    keys.nth({-3: 0, 3: 1, -1: 2, 1: 3}[delta]).tap()
    expect(keys).to_have_count(4)
    p.wait_for_function("JSON.parse(localStorage['pirouette:v1']).games.robot.played === 1")

    p.set_viewport_size(dict(width=768, height=1024))
    open_game(p, "cahier")
    svg = p.locator("svg:has([data-ink])")
    box = svg.bounding_box()
    p.mouse.move(box["x"] + 50, box["y"] + 90)
    p.mouse.down()
    p.mouse.move(box["x"] + 250, box["y"] + 90, steps=20)
    p.mouse.up()
    expect(p.locator("[data-done]")).to_be_enabled()
    p.locator("[data-clear]").tap()
    expect(p.locator("[data-done]")).to_be_disabled()

    open_game(p, "rimes")
    p.locator(".level-chip").tap()
    p.locator("dialog button[value='8']").tap()
    expect(p.locator(".level-chip")).to_have_attribute("data-practice", "true")
    expect(p.locator(".level-short")).to_contain_text("8/10")
    p.locator(".level-chip").tap()
    p.locator("dialog button[value='2']").tap()
    expect(p.locator(".level-short")).to_contain_text("2/10")
    assert p.evaluate("JSON.parse(localStorage['pirouette:v1']).games.rimes.level") == 1
    open_game(p, "marchande")
    expect(p.locator(".level-short")).to_contain_text("1/10")
    p.evaluate("location.hash='#/aventure'")
    expect(p.locator(".trail a")).to_have_count(15)
    assert not errors, errors
    browser.close()
