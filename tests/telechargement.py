"""La barre de téléchargement, avec une connexion lente : elle avance jusqu'au bout sans gêner le jeu,
et ne revient pas quand tout est déjà dans la tablette. Sert dist/ lui-même : lancer « npm run build » avant."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os, time

DIST = Path(__file__).resolve().parent.parent / 'dist'


class Slow(SimpleHTTPRequestHandler):
    """Environ 5 Mo par seconde et par fichier."""

    def copyfile(self, source, out):
        while chunk := source.read(1 << 18):
            out.write(chunk)
            time.sleep(.05)

    def log_message(self, *_):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Slow, directory=DIST))
Thread(target=server.serve_forever, daemon=True).start()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    context = browser.new_context(viewport=dict(width=568, height=320))
    p = context.new_page()
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    # Tout ce que la barre a montré, dans l'ordre.
    p.add_init_script("""window.seen=[];new MutationObserver(()=>{
      const n=document.querySelector('.download-track')?.getAttribute('aria-valuenow')
      if(n!=null&&seen.at(-1)!==+n)seen.push(+n)
    }).observe(document,{childList:true,subtree:true,attributes:true})""")
    p.goto(f'http://127.0.0.1:{server.server_port}/')
    p.locator('.download-text').wait_for()
    assert 'Téléchargement' in p.locator('.download-text').inner_text()
    for w, h in [(320, 568), (568, 320), (844, 390), (768, 1024), (1024, 690)]:
        p.set_viewport_size(dict(width=w, height=h))
        p.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
        bar, go = p.locator('.download').bounding_box(), p.locator('.splash-go').bounding_box()
        assert bar['x'] >= 0 and bar['x'] + bar['width'] <= w and bar['y'] + bar['height'] <= h, (w, h, bar)
        assert go['y'] + go['height'] <= bar['y'], (w, h, go, bar)
    # On peut jouer pendant le téléchargement : la barre devient un filet en haut de l'écran.
    p.locator('[data-start]').click()
    p.locator('[data-skip]').click()
    p.locator('.home').wait_for()
    bar = p.locator('.download').bounding_box()
    assert bar['y'] == 0 and bar['height'] <= 6, bar
    p.wait_for_function('seen.at(-1)===100', timeout=90_000)
    p.locator('.download').wait_for(state='detached')
    seen = p.evaluate('seen')
    assert seen == sorted(seen) and len(seen) > 20, seen
    kept = p.evaluate("caches.open('voix').then(c=>c.keys()).then(k=>k.length)")
    assert kept == len(list(DIST.glob('assets/*.mp3'))), kept
    # Deuxième ouverture : rien à télécharger, pas de barre.
    p.reload()
    p.locator('[data-start]').wait_for()
    p.wait_for_timeout(2500)
    assert p.evaluate('seen') == []
    assert not errors, errors
    browser.close()
