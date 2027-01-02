"""L'album : toucher un autocollant ouvre une petite fenêtre qui dit ce que c'est, entière à l'écran.
La voix enregistrée dit son nom, puis cette description, et se tait quand on ferme.
Lancer sur le build de production avec le même environnement que parcours.py."""
import json
import os
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
shots = os.getenv("CAPTURES")
source = (Path(__file__).parent.parent / "src/data/stickers.js").read_text("utf-8")
about = dict(re.findall(r"id: '([^']+)'.*?d: '([^']+)'", source))
longest = max(about, key=lambda k: len(about[k]))
errors = []
SPY = """
window.clips = []; window.stopped = 0; window.utterances = []
const { start, stop } = AudioBufferSourceNode.prototype
AudioBufferSourceNode.prototype.start = function (...args) {
  // Les bruitages durent moins de 0,2 s ou partent plus tard ; un morceau de voix part tout de suite.
  if (!args.length) window.clips.push(this.buffer.duration)
  return start.apply(this, args)
}
AudioBufferSourceNode.prototype.stop = function (...args) { if (!args.length) window.stopped++; return stop.apply(this, args) }
if (window.speechSynthesis) speechSynthesis.speak = (u) => u.text.trim() && window.utterances.push(u.text)
"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width, height in [(1024, 690), (768, 1024), (390, 844), (844, 390), (667, 375), (568, 320)]:
        context = browser.new_context(viewport=dict(width=width, height=height), service_workers="block")
        context.add_init_script(f"localStorage['pirouette:v1'] ??= {json.dumps(json.dumps(dict(stickers=list(about), onboarded=True)))}")
        page = context.new_page()
        page.add_init_script(SPY)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url)
        page.locator("[data-start]").click()
        page.evaluate("location.hash = '#/album'")
        for name in ["tournesol", longest]:
            page.locator(f".sticker[data-id='{name}']").click()
            box = page.locator("[data-detail]")
            expect(box).to_contain_text(about[name])
            page.wait_for_timeout(400)  # la fenêtre finit de s'ouvrir
            size = box.evaluate("""el => { const r = el.getBoundingClientRect()
              return { in: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth,
                       whole: el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1 } }""")
            if shots:
                page.screenshot(path=f"{shots}/{width}-{name}.png")
            assert size["in"] and size["whole"], f"{width}x{height}, {name} : la fenêtre ne tient pas, {size}"
            if width == 1024:
                page.wait_for_function("window.clips.at(-1) > 2.5")  # la description, après le nom
                page.evaluate("window.stopped = 0")
            box.get_by_role("button", name="Fermer").click()
            if width == 1024:
                page.wait_for_function("window.stopped === 1")
                assert page.evaluate("window.utterances") == [], page.evaluate("window.utterances")
                page.evaluate("window.clips = []")
            expect(page.locator("dialog[open]")).to_have_count(0)
        context.close()
    assert not errors, errors
    browser.close()
