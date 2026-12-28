"""Chaque dessin se lit : dans tous les jeux, à tous les niveaux, aucun n'est minuscule, ni coupé, ni plus grand que sa carte.
Lancer sur le build de production avec le même environnement que parcours.py. Avec CAPTURES=dossier, garde une image de
chaque écran : à regarder avant d'ajouter ou de changer un jeu, car seul un œil dit si un enfant comprend le dessin."""
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor

from playwright.sync_api import sync_playwright

url = os.getenv("PIROUETTE_URL", "http://localhost:4173/")
shots = os.getenv("CAPTURES")
SMALLEST = 26  # pixels, sur une tablette de 1024 x 690
WORKERS = 4
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAMES = subprocess.run(["node", "--input-type=module", "-e", "import('./src/games/index.js').then(m => console.log(m.GAMES.map(g => g.id).join(' ')))"],
                       cwd=ROOT, capture_output=True, text=True, check=True).stdout.split()
FRAMES = "new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))"
OPEN = """([id, level]) => {
  const state = JSON.parse(localStorage['pirouette:v1'])
  state.games[id] = { ...state.games[id], level }
  localStorage['pirouette:v1'] = JSON.stringify(state)
  document.dispatchEvent(new Event('visibilitychange'))
  location.hash = '#/monde/monde'
}"""
MEASURE = """smallest => {
  const bad = new Set()
  const name = el => el.getAttribute('alt') || el.getAttribute('aria-label') || el.className.baseVal || el.className
  for (const el of document.querySelectorAll('.visual-zone :is(img, .emo, .die, .frame), .choices-zone :is(img, .emo, .die, .frame)')) {
    const r = el.getBoundingClientRect()
    if (!r.width || getComputedStyle(el).visibility === 'hidden' || el.closest('.btn')) continue
    if (Math.max(r.width, r.height) < smallest) bad.add(`${name(el)} : ${Math.round(Math.max(r.width, r.height))} px`)
    const card = el.closest('.choice')?.getBoundingClientRect() ?? { left: 0, top: 0, right: innerWidth, bottom: innerHeight }
    if (r.left < card.left - 1 || r.right > card.right + 1 || r.top < card.top - 1 || r.bottom > card.bottom + 1) bad.add(`${name(el)} : dépasse`)
  }
  for (const el of document.querySelectorAll('.choices-zone .choice')) {
    const r = el.getBoundingClientRect()
    if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) bad.add('une réponse est coupée par le bord')
  }
  return [...bad]
}"""


def check(part):
    found = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        p = browser.new_page(viewport=dict(width=1024, height=690), reduced_motion="reduce")
        p.on("pageerror", lambda e: found.append(("erreur", 0, str(e))))
        p.goto(url)
        p.locator("[data-start]").click()
        p.locator("[data-go]").click()
        p.locator(".home").wait_for()
        for game in GAMES[part::WORKERS]:
            for level in range(1, 11):
                p.evaluate(OPEN, [game, level])
                p.locator(".game-tile").first.wait_for()
                p.evaluate("game => location.hash = '#/jeu/' + game", game)
                p.locator(".topbar, .play-screen, .screen").first.wait_for()
                p.evaluate(FRAMES)
                if not p.locator(".visual-zone").count():
                    break  # L'atelier : pas de niveaux ici, l'enfant crée.
                found += [(game, level, problem) for problem in p.evaluate(MEASURE, SMALLEST)]
                if shots:
                    p.screenshot(path=f"{shots}/{game}-{level:02d}.jpg", type="jpeg", quality=80)
        browser.close()
    return found


with ThreadPoolExecutor(WORKERS) as pool:
    results = list(pool.map(check, range(WORKERS)))
problems = [x for found in results for x in found]
for problem in sorted(problems):
    print(*problem)
assert not problems, f"{len(problems)} dessins trop petits ou qui dépassent"
print(f"Dessins lisibles dans les {len(GAMES)} jeux, à tous les niveaux")
