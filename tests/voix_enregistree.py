"""Les jeux et les écrans parlent avec la voix enregistrée, dans un vrai navigateur, puis sans internet."""
import os
from playwright.sync_api import expect, sync_playwright
from parents_access import open_parents

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
SPY = """
window.clips = []
const start = AudioBufferSourceNode.prototype.start
AudioBufferSourceNode.prototype.start = function (...args) {
  // Les bruitages durent moins de 0,2 s ou partent plus tard ; un morceau de voix part tout de suite.
  if (!args.length) window.clips.push(this.buffer.duration)
  return start.apply(this, args)
}
window.utterances = []
if (window.speechSynthesis) speechSynthesis.speak = (u) => u.text.trim() && window.utterances.push(u.text)
"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_context(has_touch=True, viewport=dict(width=768, height=1024)).new_page()
    page.set_default_timeout(15000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(SPY)
    page.goto(url)
    page.locator("[data-start]").tap()
    page.locator("[data-skip]").tap()
    # L'accueil dit bonjour avec elle.
    page.wait_for_function("window.clips.length >= 1")
    assert page.evaluate("window.utterances") == [], page.evaluate("window.utterances")

    def play_game():
        page.evaluate("location.hash = '#/'")
        page.locator(".home").wait_for()
        page.evaluate("window.clips = []; window.utterances = []; location.hash = '#/jeu/syllabes'")
        # « Écoute : », le mot, « Tape une fois… »
        page.wait_for_function("window.clips.length >= 3")
        page.wait_for_function("!document.querySelector('.is-talking')")
        page.evaluate("window.clips = []")
        page.locator("[data-chant]").tap()
        page.wait_for_function("document.querySelectorAll('.clap').length >= 1 && window.clips.length === 1")
        assert page.evaluate("window.utterances") == [], page.evaluate("window.utterances")
        assert all(d > 0.1 for d in page.evaluate("window.clips"))

    play_game()
    # Tous les autres jeux parlent aussi avec elle, sans rien demander à la voix de l'appareil : un par monde.
    for game in ["syllabes-magiques", "trouve-lettre", "jumelles", "premier-son", "lettre-cachee", "je-lis", "position",
                 "saisons", "additions", "liens-nombres", "perles", "kumon-plus", "escalier", "plaques", "balance", "doigts"]:
        page.evaluate("game => { window.clips = []; window.utterances = []; location.hash = '#/jeu/' + game }", game)
        page.wait_for_function("window.clips.length >= 1")
        assert page.evaluate("window.utterances") == [], (game, page.evaluate("window.utterances"))
    # Et un monde, l'atelier et les albums aussi.
    for path in ["monde/logique", "monde/atelier", "album", "jeu/memory", "jeu/puzzle"]:
        page.evaluate("path => { window.clips = []; window.utterances = []; location.hash = '#/' + path }", path)
        page.wait_for_function("window.clips.length >= 1")
        assert page.evaluate("window.utterances") == [], (path, page.evaluate("window.utterances"))
    # La comptine de l'alphabet : une lettre allumée par morceau, toujours avec elle.
    page.evaluate("location.hash = '#/jeu/abecedaire'")
    page.locator("[data-chant]").tap()
    page.evaluate("window.clips = []; window.utterances = []")
    page.wait_for_function("window.clips.length >= 3 && document.querySelector('.is-singing')")
    assert page.evaluate("window.utterances") == [], page.evaluate("window.utterances")
    page.evaluate("navigator.serviceWorker.ready")
    page.wait_for_function("caches.keys().then(async (keys) => { for (const k of keys) for (const r of await (await caches.open(k)).keys()) if (/lettres.*mp3/.test(r.url)) return true; return false })")
    page.context.set_offline(True)
    page.reload()
    page.locator("[data-start]").tap()
    play_game()

    # Les parents remettent la voix de l'appareil : le jeu ne joue plus aucun morceau, et le choix est gardé.
    page.evaluate("location.hash = '#/'")
    page.locator(".home").wait_for()
    open_parents(page)
    expect(page.locator("[data-recorded]")).to_have_value("on")
    page.locator("[data-recorded]").select_option("off")
    page.reload()
    page.locator("[data-start]").tap()
    page.evaluate("window.clips = []; window.utterances = []; location.hash = '#/jeu/syllabes'")
    page.wait_for_function("window.utterances.some((text) => text.startsWith('Écoute'))")
    assert page.evaluate("window.clips") == []
    assert not errors, errors
    browser.close()
print("voix enregistrée : OK")
