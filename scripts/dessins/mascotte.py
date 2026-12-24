"""Prépare les morceaux de Pirouette (la chouette et ses habits) à partir des planches dessinées par Codex.

    python3 scripts/dessins/mascotte.py dossier-des-planches

Écrit dans src/dessins/pirouette :
- corps-N, tete-N, aile-N : un jeu par couleur de plumes (l'ordre de featherColors, src/data/maison.js) ;
- aigrettes-N, bouts-N : le bout des aigrettes et des ailes, un jeu par couleur de tipColors ;
- bec-ferme, bec, bouche, chapeau-N, lunettes-N, cou-N, habit-N (l'ordre de hats, glasses, collars, clothes).
Et dans public : les icônes de l'appli.
Un nouvel habit s'ajoute à la fin de sa planche : les choix des enfants sont enregistrés par numéro.
Il faut Pillow, numpy et scipy.
"""
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

RACINE = Path(__file__).resolve().parents[2]
SORTIE = RACINE / 'src' / 'dessins' / 'pirouette'
HAUTEUR = 520  # pixels pour toute la chouette : net sur la tablette, même en grand dans « Ma maison »
CORPS = (236, 29, 1017, 1237)  # la chouette dans corps.png
ECHELLE = HAUTEUR / (CORPS[3] - CORPS[1])
VIOLET, OMBRE, TURQUOISE = (np.array(c, np.float32) for c in ((138, 92, 252), (118, 70, 232), (42, 197, 216)))


def couleurs(liste):
    """Les paires (couleur, ombre) d'une liste de src/data/maison.js."""
    texte = (RACINE / 'src/data/maison.js').read_text(encoding='utf-8')
    bloc = texte.split(f'export const {liste} = [')[1].split('\n]')[0]
    rvb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
    return [(rvb(a), rvb(b)) for a, b in re.findall(r"'(#\w{6})', '(#\w{6})'", bloc)]


def ouvrir(planche):
    px = np.asarray(Image.open(planche).convert('RGBA')).astype(np.float32)
    # Le fond garde un voile presque invisible, et les pleins ne sont pas tout à fait opaques.
    return px[..., :3], np.clip((px[..., 3] - 24) / 208, 0, 1)


def ecrire(nom, rgb, a, taille):
    image = Image.fromarray(np.dstack([rgb, a * 255]).round().clip(0, 255).astype(np.uint8))
    SORTIE.mkdir(parents=True, exist_ok=True)
    f = SORTIE / f'{nom}.webp'
    image.resize(taille, Image.LANCZOS).save(f, quality=84, method=4)
    return f.stat().st_size


def repeindre(rgb, couleur, ombre):
    """Le violet devient la couleur choisie, avec ses ombres et ses reflets ; le reste ne bouge pas."""
    part = np.clip((rgb[..., 2] - rgb[..., 1] - 30) / 115, 0, 1)
    part *= np.clip((rgb[..., 2] - rgb[..., 0] - 10) / 60, 0, 1)  # pas les joues
    axe = OMBRE - VIOLET
    t = np.clip(((rgb - VIOLET) @ axe) / (axe @ axe), -1.5, 1.5)
    t = np.where(part > 0.85, t, 0)[..., None]
    vers = np.where(t > 0, couleur + (ombre - couleur) * t * 0.6, couleur + (255 - couleur) * -t * 0.24)
    vide = np.where(t > 0, VIOLET + axe * t, VIOLET + (255 - VIOLET) * -t * 0.24)
    return np.clip(rgb + part[..., None] * (vers - vide), 0, 255)


def separer_bouts(rgb, a):
    """Les bouts turquoise à part. Dessous, les plumes continuent un peu, pour cacher le raccord."""
    w = np.clip((rgb[..., 1] - rgb[..., 0] + 30) / 150, 0, 1)
    w *= np.clip((rgb[..., 2] - rgb[..., 0] - 40) / 60, 0, 1)
    dedans = ndimage.gaussian_filter((ndimage.minimum_filter(w, 9) > 0.8).astype(np.float32), 1)
    plume = rgb.copy()
    plume[w > 0.02] = VIOLET
    # Au bord du dessin, loin du raccord, rien ne doit dépasser sous le bout.
    raccord = ndimage.maximum_filter(((w < 0.1) & (a > 0.9)).astype(np.float32), 9)
    return (plume, a * (1 - dedans) * np.maximum(1 - w, raccord)), w * a


def tete_et_corps(rgb, a):
    """Sépare la tête du corps le long du menton : le col des habits passe entre les deux."""
    h, l = a.shape
    y, x = np.mgrid[:h, :l].astype(np.float32)
    menton = 799 - ((x - 626) / 203) ** 2 * 17
    masque = np.clip(menton - y + 0.5, 0, 1)
    masque[:, :400] = y[:, :400] < 800
    masque[:, 850:] = y[:, 850:] < 800
    # Sous le masque clair, un liseré d'ombre ferme le menton.
    bas = 790 - ((x - 626) / 67) ** 2 * 6
    lisere = np.clip(y - bas, 0, 1) * (np.abs(x - 626) < 120) * (y > 770)
    tete = rgb + lisere[..., None] * (OMBRE - rgb)
    # Le corps continue sous la tête, qui penche quand Pirouette réfléchit.
    cou = np.clip(1 - np.hypot((x - 626) / 215, (y - 800) / 110), 0, 1) * 40
    cou = np.clip(cou, 0, 1) * (masque > 0)
    corps = rgb + masque[..., None] * (OMBRE - rgb)
    return (tete, a * masque), (corps, a * (1 - masque) + cou * masque)


def objets(planche, colonnes, lignes, nom, largeur):
    """Un fichier par case, coupé au plus juste. Renvoie leurs proportions (hauteur / largeur)."""
    rgb, a = ouvrir(planche)
    h, w = a.shape
    morceaux, n = ndimage.label(a > 0.25)
    index = range(1, n + 1)
    tailles = ndimage.sum_labels(np.ones_like(a), morceaux, index)
    cases = {}
    places = ndimage.find_objects(morceaux)
    for i, (t, c) in enumerate(zip(tailles, places), 1):
        if t >= 60:
            cy, cx = (c[0].start + c[0].stop) / 2, (c[1].start + c[1].stop) / 2
            cases.setdefault(int(cy * lignes / h) * colonnes + int(cx * colonnes / w), []).append(i)
    if len(cases) != colonnes * lignes:
        sys.exit(f'{planche} : {len(cases)} objets trouvés')
    total, formes = 0, []
    for k in range(colonnes * lignes):
        zone = tuple(
            slice(max(0, min(places[i - 1][axe].start for i in cases[k]) - 2), max(places[i - 1][axe].stop for i in cases[k]) + 2)
            for axe in (0, 1)
        )
        m = ndimage.binary_dilation(np.isin(morceaux[zone], cases[k]), iterations=2)
        forme = m.shape
        total += ecrire(f'{nom}-{k + 1}', rgb[zone], a[zone] * m, (largeur, round(largeur * forme[0] / forme[1])))
        formes.append(round(forme[0] / forme[1], 3))
    print(f'{nom} : {total / 1024:.0f} ko, proportions {formes}')
    return total


def becs(planche):
    """Le bec fermé, le haut du bec ouvert, et la bouche seule : elle s'ouvre et se ferme quand Pirouette parle."""
    rgb, a = ouvrir(planche)
    milieu = a.shape[1] // 2
    total = 0
    for nom, moitie in (('bec-ferme', np.s_[:, :milieu]), ('bec', np.s_[:, milieu:])):
        p, b = rgb[moitie], a[moitie]
        ys, xs = np.nonzero(b > 0.25)
        z = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        p, b = p[z], b[z]
        taille = (100, round(100 * b.shape[0] / b.shape[1]))
        if nom == 'bec':
            rouge = np.clip((110 - p[..., 1] + np.maximum(p[..., 2] - 20, 0) * 2) / 50, 0, 1)
            y = np.arange(b.shape[0])[:, None] / b.shape[0]
            fond = np.where(rouge[..., None] > 0.9, p, np.array((184, 16, 36), np.float32))
            total += ecrire('bouche', fond, b * np.maximum(rouge, y > 0.3), taille)
            b = b * (1 - rouge)
        total += ecrire(nom, p, b, taille)
        print(nom, taille)
    return total


def icones():
    """Les icônes de l'appli : Pirouette telle que l'enfant la voit au départ (mêmes places que src/data/tenues.js)."""
    k = 8  # pixels par unité du dessin
    chouette = Image.new('RGBA', (120 * k, 124 * k))

    def poser(nom, x, y, w, h, miroir=False):
        image = Image.open(SORTIE / f'{nom}.webp').convert('RGBA').resize((round(w * k), round(h * k)), Image.LANCZOS)
        if miroir:
            image, x = image.transpose(Image.FLIP_LEFT_RIGHT), 120 - x - w
        chouette.alpha_composite(image, (round(x * k), round(y * k)))

    def rond(x, y, r, couleur):
        s = 4
        disque = Image.new('L', (round(2 * r * k * s),) * 2)
        ImageDraw.Draw(disque).ellipse((0, 0, disque.width - 1, disque.height - 1), fill=255)
        disque = disque.resize((round(2 * r * k),) * 2, Image.LANCZOS)
        chouette.paste(couleur, (round((x - r) * k), round((y - r) * k)), disque)

    poser('corps-0', 21.9, 65.6, 76.3, 53.4)
    for miroir in (False, True):
        poser('aile-0', 13, 70, 28, 33.6, miroir)
        poser('bouts-0', 13, 70, 28, 33.6, miroir)
    poser('tete-0', 21.9, 1, 76.3, 76.3)
    poser('aigrettes-0', 21.9, 1, 76.3, 21.6)
    for x, p in ((44.9, 47.4), (75.1, 72.6)):
        rond(x, 46.4, 12.2, '#ffffff')
        rond(p, 46.2, 6.9, '#2b2140')
        rond(p + 2.4, 43.6, 2.4, '#ffffff')
    poser('bouche', 52, 50.5, 16, 18.9)
    poser('bec', 52, 50.5, 16, 18.9)

    # Android découpe l'icône (rond, goutte...) : la chouette reste dans la zone sûre.
    for nom, cote, part in (('apple-touch-icon', 180, 0.84), ('icon-192', 192, 0.84), ('icon-512', 512, 0.84), ('icon-maskable-512', 512, 0.66)):
        t = np.linspace(0, 1, cote)[:, None, None]
        fond = np.array((255, 233, 168)) * (1 - t) + np.array((255, 200, 61)) * t
        image = Image.fromarray(np.broadcast_to(fond, (cote, cote, 3)).round().astype(np.uint8))
        petit = chouette.resize((round(cote * part * 120 / 124), round(cote * part)), Image.LANCZOS)
        image.paste(petit, ((cote - petit.width) // 2, (cote - petit.height) // 2), petit)
        image.save(RACINE / 'public' / f'{nom}.png', optimize=True)
    # Dans un onglet, à 16 pixels, on ne reconnaît que la tête.
    chouette.crop((20 * k, 0, 100 * k, 80 * k)).resize((96, 96), Image.LANCZOS).save(RACINE / 'public' / 'favicon.png', optimize=True)


def main(dossier):
    d = Path(dossier)
    total = 0
    x0, y0, x1, y1 = CORPS
    taille = (round((x1 - x0) * ECHELLE), HAUTEUR)
    rgb, a = ouvrir(d / 'corps.png')
    (plume, plein), bouts = separer_bouts(rgb, a)
    tete, corps = tete_et_corps(plume, plein)
    aile_rgb, aile_a = ouvrir(d / 'aile.png')
    (aile, aile_plein), aile_bouts = separer_bouts(aile_rgb, aile_a)
    z = np.s_[y0:y1, x0:x1]
    haut, bas = np.s_[y0:810, x0:x1], np.s_[690:y1, x0:x1]
    za = np.s_[66:1202, 152:1100]
    ta = (190, round(190 * 1136 / 948))
    f = lambda s: (taille[0], round((s[0].stop - s[0].start) * ECHELLE))
    for i, (c, o) in enumerate(couleurs('featherColors')):
        r = (lambda p: p) if i == 0 else (lambda p: repeindre(p, c, o))
        total += ecrire(f'tete-{i}', r(tete[0][haut]), tete[1][haut], f(haut))
        total += ecrire(f'corps-{i}', r(corps[0][bas]), corps[1][bas], f(bas))
        total += ecrire(f'aile-{i}', r(aile[za]), aile_plein[za], ta)
    aig = np.s_[y0:250, x0:x1]
    for i, (c, _) in enumerate(couleurs('tipColors')):
        teinte = lambda p: np.clip(np.where((p[..., 1:2] - p[..., :1]) > 130, (p - TURQUOISE).clip(-12, 12), 0) + c, 0, 255)
        total += ecrire(f'aigrettes-{i}', teinte(rgb[aig]), bouts[aig], f(aig))
        total += ecrire(f'bouts-{i}', teinte(aile_rgb[za]), aile_bouts[za], ta)
    total += becs(d / 'bec.png')
    total += objets(d / 'chapeaux.png', 4, 4, 'chapeau', 300)
    total += objets(d / 'lunettes.png', 4, 2, 'lunettes', 280)
    total += objets(d / 'accessoires.png', 4, 3, 'cou', 220)
    total += objets(d / 'vetements.png', 4, 3, 'habit', 280)
    icones()
    print(f'{total / 1024:.0f} ko en tout')


if __name__ == '__main__':
    main(sys.argv[1])
