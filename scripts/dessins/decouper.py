"""Découpe une planche de dessins (grille régulière) en un fichier WebP par émoji, dans src/dessins.

    python3 scripts/dessins/decouper.py planche.png 4 🐶 🍎 🤖 …

    python3 scripts/dessins/decouper.py --vignettes planche.png 4 compter rimes …

Le nombre est celui des colonnes. Les émojis suivent l'ordre de la planche, ligne par ligne.
Avec --vignettes, ce sont les images des jeux : un nom par dessin (l'identifiant du jeu), dans src/vignettes.
Un nom « - » saute sa case.
Le fond est soit transparent (les halos légers sont effacés), soit magenta uni.
Il faut Pillow, numpy et scipy.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

TAILLE = 192  # pixels : net jusqu'à 96 px sur un écran de tablette, et léger
MARGE = 0.04  # autour du dessin, comme les Fluent Emoji
SRC = Path(__file__).resolve().parents[2] / 'src'


def nom(emoji):
    return '-'.join(f'{ord(c):x}' for c in emoji if c != '\ufe0f') + '.webp'


def detourer(image):
    """La planche en RVBA, sans son fond."""
    px = np.asarray(image.convert('RGBA')).astype(np.float32)
    rgb, a = px[..., :3], px[..., 3] / 255
    if a.min() > 0.9:  # pas de transparence : le fond est magenta
        fond = np.median(rgb[:8].reshape(-1, 3), axis=0)
        # Part de fond : distance à la couleur du fond, puis on retire cette part de la couleur des bords.
        d = np.linalg.norm(rgb - fond, axis=-1)
        # Seulement au bord du dessin : un dessin rose, proche du magenta, garde son plein.
        pres = ndimage.binary_dilation(d < 60, iterations=2)
        a = np.where(pres, np.clip((d - 40) / 120, 0, 1), 1)
        bord = (a > 0) & (a < 1)
        rgb = np.where(bord[..., None], np.clip((rgb - (1 - a[..., None]) * fond) / np.maximum(a[..., None], 0.05), 0, 255), rgb)
    else:  # transparent : le dessin est presque opaque, le halo ne dépasse pas la moitié
        a = np.clip((a - 0.6) / 0.35, 0, 1)
    return rgb, a


def decouper(planche, colonnes, emojis, vignettes=False):
    sortie, taille = (SRC / 'vignettes', 256) if vignettes else (SRC / 'dessins', TAILLE)
    rgb, a = detourer(Image.open(planche))
    lignes = -(-len(emojis) // colonnes)
    h, w = a.shape
    morceaux, n = ndimage.label(a > 0.3)
    tailles = ndimage.sum_labels(np.ones_like(a), morceaux, range(1, n + 1))
    centres = ndimage.center_of_mass(np.ones_like(a), morceaux, range(1, n + 1))
    # Chaque morceau va dans la case où est son centre ; les poussières sont ignorées.
    cases = {}
    for i, (t, (y, x)) in enumerate(zip(tailles, centres), 1):
        if t >= 40:
            cases.setdefault(int(y * lignes / h) * colonnes + int(x * colonnes / w), []).append(i)
    sortie.mkdir(exist_ok=True)
    total = 0
    for k, emoji in enumerate(emojis):
        if emoji == '-':
            continue
        if k not in cases:
            sys.exit(f'case vide : {emoji}')
        masque = ndimage.binary_dilation(np.isin(morceaux, cases[k]), iterations=2)
        ys, xs = np.nonzero(masque)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        cote = int(max(y1 - y0, x1 - x0) * (1 + 2 * MARGE))
        # Une vignette toute en largeur garde sa forme : la tuile l'affiche alors plus grande.
        haut, large = (y1 - y0, x1 - x0) if vignettes else (cote, cote)
        carre = np.zeros((haut, large, 4), np.uint8)
        dy, dx = (haut - (y1 - y0)) // 2, (large - (x1 - x0)) // 2
        alpha = (a * masque)[y0:y1, x0:x1]
        carre[dy:dy + y1 - y0, dx:dx + x1 - x0] = np.dstack([rgb[y0:y1, x0:x1], alpha * 255]).round().astype(np.uint8)
        f = sortie / (f'{emoji}.webp' if vignettes else nom(emoji))
        Image.fromarray(carre).resize((round(taille * large / max(haut, large)), round(taille * haut / max(haut, large))), Image.LANCZOS).save(f, quality=82, method=6)
        total += f.stat().st_size
    print(f'{len(emojis)} dessins, {total / 1024:.0f} ko')


if __name__ == '__main__':
    vignettes = '--vignettes' in sys.argv
    planche, colonnes, *noms = [x for x in sys.argv[1:] if x != '--vignettes']
    decouper(planche, int(colonnes), noms, vignettes)
