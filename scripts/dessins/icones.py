"""Dessine l'icône de l'appli et les écrans de démarrage, à partir de Pirouette et de son paysage.

    npm run build && npx vite preview --port 4173 &
    python3 scripts/dessins/icones.py

Tout est photographié dans la vraie appli : après une retouche de la chouette ou du paysage, il suffit de relancer.
Écrit dans public :
- icone-192, icone-512 (coins arrondis), icone-pleine-512 (Android la découpe à sa forme), apple-touch-icon, favicon ;
- pirouette.webp, la chouette de l'attente (« Pirouette arrive… ») ;
- demarrage/LxH@E.jpg, l'image que l'iPhone et l'iPad montrent à l'ouverture : l'écran « Jouer » sans son bouton.
Changer aussi le nom des icônes quand leur dessin change : une appli déjà installée ne regarde que leur adresse.
Il faut Pillow et Playwright.
"""
import base64
import io
import os
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

PUBLIC = Path(__file__).resolve().parents[2] / 'public'
ADRESSE = os.getenv('ADRESSE', 'http://localhost:4173/')

# Les écrans d'Apple, debout, en pixels, et leur densité (liste de pwa-asset-generator 8.1.7).
ECRANS = [
    (750, 1334, 2), (828, 1792, 2), (1080, 2340, 3), (1125, 2436, 3), (1170, 2532, 3), (1179, 2556, 3),
    (1206, 2622, 3), (1242, 2208, 3), (1242, 2688, 3), (1260, 2736, 3), (1284, 2778, 3), (1290, 2796, 3),
    (1320, 2868, 3), (1488, 2266, 2), (1536, 2048, 2), (1620, 2160, 2), (1640, 2360, 2), (1668, 2224, 2),
    (1668, 2388, 2), (1668, 2420, 2), (2048, 2732, 2), (2064, 2752, 2),
]
SANS_BORD = {(750, 1334), (1242, 2208), (1536, 2048), (1620, 2160), (1668, 2224)}  # un bouton rond, pas de barre en bas

FIGE = '*,*::before,*::after{animation:none!important;transition:none!important}.download{display:none!important}'


def icone(part, haut, arrondi=0):
    """L'icône en SVG. part : largeur de la chouette, ailes comprises ; haut : où commencent ses aigrettes."""
    k = 512 * part / 94  # la chouette fait 94 unités de large, d'une aile à l'autre
    return f'''<svg id="icone" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"
      style="position:fixed;inset:0;z-index:999;border-radius:{arrondi}px">
      <defs>
        <linearGradient id="i-ciel" x2="0" y2="1"><stop stop-color="#4fb4ff"/><stop offset="1" stop-color="#c4eaff"/></linearGradient>
        <linearGradient id="i-soleil" x2="0" y2="1"><stop stop-color="#fff0a3"/><stop offset="1" stop-color="#ffc93d"/></linearGradient>
      </defs>
      <rect width="512" height="512" fill="url(#i-ciel)"/>
      <circle cx="256" cy="{haut + 40 * k}" r="{47 * k}" fill="#fff" opacity=".3"/>
      <circle cx="256" cy="{haut + 40 * k}" r="{41.5 * k}" fill="url(#i-soleil)"/>
      <g transform="translate({256 - 60 * k} {haut - k}) scale({k})" class="ici"></g>
      <path d="M0 512V452Q256 372 512 452V512Z" fill="#92dd93"/>
      <path d="M0 512V470Q256 396 512 470V512Z" fill="#62c274"/>
    </svg>'''


def ouvre(navigateur):
    page = navigateur.new_context(viewport=dict(width=512, height=512), device_scale_factor=2, service_workers='block').new_page()
    page.clock.set_fixed_time('2026-06-15T12:00:00')  # le paysage de la journée
    page.goto(ADRESSE)
    page.locator('.splash-mascot svg').wait_for()
    page.evaluate('document.fonts.ready')
    page.wait_for_load_state('networkidle')
    page.wait_for_timeout(1200)  # la fin des petits gestes de l'arrivée
    page.add_style_tag(content=FIGE)
    return page


def photo(page, **options):
    return Image.open(io.BytesIO(page.screenshot(**options)))


with sync_playwright() as pw:
    navigateur = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))

    page = ouvre(navigateur)

    def dessine(svg):
        page.evaluate('''svg => {
          document.querySelector('#icone')?.remove()
          document.documentElement.style.background = document.body.style.background = 'transparent'
          document.querySelector('#app').style.visibility = 'hidden'
          document.body.insertAdjacentHTML('beforeend', svg)
          const chouette = document.querySelector('.splash-mascot .mascot-body').cloneNode(true)
          for (const part of [chouette, ...chouette.querySelectorAll('*')]) part.removeAttribute('style')
          chouette.querySelectorAll('.beak-closed, .owl-smile').forEach((part) => part.remove())
          chouette.querySelectorAll('.beak-open, .eyes-open').forEach((part) => (part.style.opacity = 1))
          document.querySelector('#icone .ici').append(chouette)
        }''', svg)
        page.wait_for_timeout(200)
        return photo(page, omit_background=True)

    def range_icone(image, nom, cote):
        image.resize((cote, cote), Image.LANCZOS).save(PUBLIC / f'{nom}.png', optimize=True)

    arrondie = dessine(icone(.93, 36, 112))
    range_icone(arrondie, 'icone-512', 512)
    range_icone(arrondie, 'icone-192', 192)
    range_icone(arrondie, 'favicon', 96)
    range_icone(dessine(icone(.93, 36)).convert('RGB'), 'apple-touch-icon', 180)
    # Android peut découper un rond : tout ce qui compte tient dans les 80 % du milieu.
    range_icone(dessine(icone(.76, 92)).convert('RGB'), 'icone-pleine-512', 512)

    # La chouette seule, en pied.
    seule = dessine('<svg id="icone" viewBox="0 0 120 124" width="495" height="512" style="position:fixed;inset:0;z-index:999"><g class="ici"></g></svg>')
    seule = seule.crop(seule.getbbox())
    seule.thumbnail((420, 420), Image.LANCZOS)
    seule.save(PUBLIC / 'pirouette.webp', quality=86, method=4)
    page.context.close()

    page = ouvre(navigateur)
    page.add_style_tag(content='.splash-go{visibility:hidden}')
    ecran = page.context.new_cdp_session(page)
    dossier = PUBLIC / 'demarrage'
    dossier.mkdir(exist_ok=True)
    for ancienne in dossier.glob('*.jpg'):
        ancienne.unlink()
    for court, long, echelle in ECRANS:
        for largeur, hauteur in ((court, long), (long, court)):
            l, h = largeur // echelle, hauteur // echelle
            # La barre du bas d'iOS remonte un peu le paysage : la chouette doit être au même endroit que dans l'appli.
            barre = 0 if (court, long) in SANS_BORD else 20 if court > 1400 else 34 if h > l else 21
            ecran.send('Emulation.setDeviceMetricsOverride', dict(width=l, height=h, deviceScaleFactor=echelle, mobile=False))
            ecran.send('Emulation.setSafeAreaInsetsOverride', dict(insets=dict(bottom=barre)))
            page.evaluate('() => new Promise((fini) => requestAnimationFrame(() => requestAnimationFrame(fini)))')
            cliche = ecran.send('Page.captureScreenshot', dict(format='png'))['data']
            image = Image.open(io.BytesIO(base64.b64decode(cliche))).convert('RGB')
            assert image.size == (largeur, hauteur), image.size
            image.save(dossier / f'{largeur}x{hauteur}@{echelle}.jpg', quality=80, optimize=True, progressive=True)
    navigateur.close()
