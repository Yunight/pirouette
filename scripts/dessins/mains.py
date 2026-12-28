"""Découpe une planche de mains (3 x 2 : zéro, un, deux… cinq doigts levés) dans src/mains.

    python3 scripts/dessins/mains.py planche.png        les mains de l'enfant : 0.webp … 5.webp
    python3 scripts/dessins/mains.py planche.png ami    celles de son ami : ami-0.webp … ami-5.webp

Les six images ont la même taille et le poignet au même endroit : d'un nombre à l'autre, seuls les doigts bougent.
Le script compte aussi les doigts levés, et refuse une planche fausse. Il faut Pillow, numpy et scipy.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

from decouper import SRC, detourer

HAUTEUR = 320  # pixels : net jusqu'à 160 px sur un écran de tablette


def leves(forme, paume):
    """Les doigts levés : ce qui reste quand on efface tout ce qui est plus épais qu'un doigt."""
    rayon = paume * 0.17
    epais = ndimage.distance_transform_edt(forme) > rayon
    corps = ndimage.distance_transform_edt(~epais) <= rayon * 1.25
    bouts, n = ndimage.label(forme & ~corps)
    tailles = ndimage.sum_labels(forme, bouts, range(1, n + 1))
    return int((np.asarray(tailles) > (paume * 0.2) ** 2).sum())


def main(planche, prefixe=''):
    rgb, a = detourer(Image.open(planche))
    h, w = a.shape
    morceaux, n = ndimage.label(a > 0.3)
    tailles = ndimage.sum_labels(np.ones_like(a), morceaux, range(1, n + 1))
    gros = np.argsort(tailles)[::-1][:6] + 1
    centres = ndimage.center_of_mass(a, morceaux, gros)
    mains = {int(y * 2 / h) * 3 + int(x * 3 / w): i for i, (y, x) in zip(gros, centres)}
    assert sorted(mains) == list(range(6)), 'il faut six mains, une par case'
    boites = {}
    for k, i in mains.items():
        forme = morceaux == i
        ys, xs = np.nonzero(forme)
        bas = ys.max() + 1
        poignet = np.nonzero(forme[bas - 40:bas].any(axis=0))[0]
        milieu = (poignet.min() + poignet.max()) / 2
        boites[k] = (forme, bas, milieu, bas - ys.min(), milieu - xs.min(), xs.max() + 1 - milieu)
    paume = boites[0][4] + boites[0][5]
    for k, b in boites.items():
        compte = leves(ndimage.binary_fill_holes(b[0]), paume)
        assert compte == k, f'la main {k} montre {compte} doigts'
    haut, gauche, droite = (int(np.ceil(max(b[c] for b in boites.values()))) + 6 for c in (3, 4, 5))
    sortie = SRC / 'mains'
    sortie.mkdir(exist_ok=True)
    for k, (forme, bas, milieu, *_) in boites.items():
        alpha = a * ndimage.binary_dilation(forme, iterations=2)
        x0, y0 = round(milieu) - gauche, bas - haut
        plein = Image.fromarray(np.dstack([rgb, alpha * 255]).round().astype(np.uint8))
        image = plein.crop((x0, y0, x0 + gauche + droite, y0 + haut + 3))
        f = sortie / f'{prefixe}{k}.webp'
        image.resize((round(HAUTEUR * image.width / image.height), HAUTEUR), Image.LANCZOS).save(f, quality=86, method=6)
        print(f.name, Image.open(f).size, f'{f.stat().st_size / 1024:.0f} ko')


if __name__ == '__main__':
    main(sys.argv[1], f'{sys.argv[2]}-' if len(sys.argv) > 2 else '')
