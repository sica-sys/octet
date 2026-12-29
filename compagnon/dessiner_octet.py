#!/usr/bin/env python3
"""Dessine Octet en vrai pixel art (64 x 64), image par image.
Chaque pixel porte un ROLE (contour, corps, ombre, ecran...) et non une couleur : changer de palette recolore tout."""
import json, math, os
import numpy as np
from PIL import Image

N = 64
VIDE, CONTOUR, CLAIR, CORPS, OMBRE, REFLET, ECRAN, ECRAN2, YEUX, BLANC, JOUE, ACCENT, ACCENT2, METAL, METAL2 = range(15)
Y, X = np.mgrid[0:N, 0:N]
ICI = os.path.dirname(os.path.abspath(__file__))

def ovale(cx, cy, rx, ry, n=2.0): return np.abs((X - cx) / rx) ** n + np.abs((Y - cy) / ry) ** n <= 1
def rect(x, y, w, h): return (X >= x) & (X < x + w) & (Y >= y) & (Y < y + h)
def decale(m, dx, dy):
    r = np.zeros_like(m); ys, xs = np.nonzero(m); ys, xs = ys + dy, xs + dx
    ok = (ys >= 0) & (ys < N) & (xs >= 0) & (xs < N); r[ys[ok], xs[ok]] = True; return r
def gonfle(m): return m | decale(m, 1, 0) | decale(m, -1, 0) | decale(m, 0, 1) | decale(m, 0, -1)
def trait(pts, ep):
    m = np.zeros((N, N), bool)
    for (a, b), (c, d) in zip(pts, pts[1:]):
        for k in range(41):
            x, y = a + (c - a) * k / 40, b + (d - b) * k / 40
            m |= (np.abs(X - x) <= ep / 2) & (np.abs(Y - y) <= ep / 2)
    return m

class Toile:
    def __init__(s): s.g = np.zeros((N, N), int)
    def matiere(s, m, base, ombre=None, clair=None, e=2, l=1):
        s.g[gonfle(m) & ~m] = CONTOUR; s.g[m] = base
        if ombre is not None: s.g[m & ~decale(m, -e, -e)] = ombre
        if clair is not None: s.g[m & ~decale(m, l, l)] = clair
    def motif(s, x, y, lignes, role):
        for j, li in enumerate(lignes):
            for i, c in enumerate(li):
                if c == '#' and 0 <= y + j < N and 0 <= x + i < N: s.g[y + j, x + i] = role
                if c == 'o' and 0 <= y + j < N and 0 <= x + i < N: s.g[y + j, x + i] = BLANC

OEIL = [" ### ", "#oo##", "#oo##", "#####", "#####", "###o#", " ### "]
OEIL_HAUT = [" ### ", "#oo##", "#oo##", "#####", "###o#", " ### "]
FERME = ["     ", "     ", "     ", "#   #", "#####", " ### "]
JOIE = ["     ", " ### ", "#####", "#   #"]
FONCE = ["##   ", " ##  ", "  ## ", " ##  ", "##   "]
COEUR = [" ## ## ", "#oo####", "#o#####", " ##### ", "  ###  ", "   #   "]
COCHE = ["         #", "        ##", "       ## ", "#     ##  ", "##   ##   ", " ## ##    ", "  ###     ", "   #      "]
ALERTE = ["###", "###", "###", "###", "###", "   ", "###", "###"]
Z = ["#####", "   # ", "  #  ", " #   ", "#####"]

CROIX = ["#   #", " # # ", "  #  ", " # # ", "#   #"]
REGARDS = {'normal': OEIL, 'haut': OEIL_HAUT, 'ferme': FERME, 'joie': JOIE, 'fonce': FONCE, 'croix': CROIX}
BOUCHES = {'sourire': ["#   #", " ### "], 'grand': ["#####", "#####", " ### "], 'petit': ["###"], 'rond': [" ## ", "#  #", " ## "], 'triste': [" ### ", "#   #"]}
def visage(t, ex, ey, yeux, bouche, regard=0, cotes=(-10, 5)):
    m = REGARDS[yeux]; h = ey - 5 + (yeux in ('joie', 'croix'))
    for s in cotes: t.motif(ex + s + regard, h, [li[::-1] for li in m] if yeux == 'fonce' and s > 0 else m, YEUX)
    bo = BOUCHES[bouche]; t.motif(ex - len(bo[0]) // 2 + regard, ey + 3, bo, YEUX)

def octet(dy=0, large=0, yeux='normal', bouche='sourire', ant=0, pieds=(0, 0, 0, 0), queue=0, bras=(0, 0), regard=0, ecran=None, lampe=True, extra=None, saut=0, dos=False):
    t = Toile(); b = -saut; cx = 31
    rx, ry = 19 + large, 16 - dy; cy = 58 - ry - 2 + b
    # queue : le cable et sa prise
    q = [(cx + rx - 3, cy + 9), (cx + rx + 4, cy + 11 - queue * .3), (cx + rx + 7, cy + 5 - queue), (cx + rx + 6, cy - 2 - queue)]
    t.matiere(trait(q, 2), ACCENT, ACCENT2, None, 1)
    px, py = round(q[-1][0]) - 2, round(q[-1][1]) - 6
    for k in (0, 4): t.matiere(rect(px + k, py - 4, 1, 4), METAL, None, None)
    t.matiere(rect(px - 1, py, 7, 5), CLAIR, OMBRE, None, 1)
    # pieds
    for i, s in enumerate((-9, 8)): t.matiere(ovale(cx + s + pieds[i * 2], 59.5 - pieds[i * 2 + 1] + b, 5.4, 3.3, 2.4), ACCENT, ACCENT2, None, 1)
    # antenne
    ax, ay = cx + ant, cy - ry - 8
    t.matiere(trait([(cx, cy - ry), (ax, ay + 3)], 1), METAL, None, None)
    t.matiere(ovale(ax, ay, 3.4, 3.4), YEUX if lampe else METAL2, None, None); t.g[ay - 2:ay, ax - 2:ax] = BLANC if lampe else METAL
    # corps
    corps = ovale(cx, cy, rx, ry, 3.1); t.matiere(corps, CORPS, OMBRE, CLAIR, 3, 2)
    for x, y, w in ((-rx + 6, -ry + 3, 5), (-rx + 4, -ry + 5, 4), (-rx + 3, -ry + 8, 2)): t.g[cy + y:cy + y + 2, cx + x:cx + x + w] = REFLET
    # aeration du bas, comme un vieux terminal
    for k in range(4): t.g[cy + ry - 4, cx - 5 + k * 3:cx - 3 + k * 3] = OMBRE
    # visage = ecran
    ex, ey = cx, cy - 1
    if dos:
        for k in range(4): t.g[cy - 7 + k * 4, cx - rx // 2:cx + rx // 2 + 1] = OMBRE
    vit = ovale(ex, ey, rx - 4.5, max(6, ry - 5.2), 3.4)
    if not dos: t.g[gonfle(vit)] = OMBRE; t.g[vit] = ECRAN; t.g[vit & ~decale(vit, 0, 2)] = ECRAN2
    if dos: pass
    elif ecran: t.motif(ex - len(ecran[0][0]) // 2, ey - len(ecran[0]) // 2, *ecran)
    else:
        visage(t, ex, ey, yeux, bouche, regard)
    # bras
    for i, s in enumerate((-1, 1)): t.matiere(ovale(cx + s * (rx + 0), cy + 8 - bras[i], 3.6, 4.2), CORPS, OMBRE, CLAIR, 1)
    if extra: extra(t, cx, cy)
    return t.g

def zzz(k):
    def f(t, cx, cy): t.motif(46 + k % 3, 14 - k * 2, Z, BLANC); (k > 1) and t.motif(53, 6, ["###", " # ", "###"], BLANC)
    return f
def coeurs(k):
    def f(t, cx, cy): t.motif(4, 18 - k * 3, COEUR, JOUE)
    return f
def eclairs(k):
    def f(t, cx, cy):
        for x, y in ((47, 10), (59, 14), (45, 20))[k % 3:] + ((58, 6),): t.motif(x, y, [" #", "##", "# "], YEUX)
    return f
def balayage(k): return (["#" * 20 if j == k * 2 else ("# # ## # #  ## # # #" if j % 4 == 1 else " " * 20) for j in range(11)], YEUX)

A = {
    'repos': (True, [(900, dict()), (320, dict(dy=1, queue=1)), (700, dict(dy=1, large=1, queue=2)), (320, dict(dy=1, queue=1))]),
    'cligne': (False, [(60, dict(yeux='haut')), (110, dict(yeux='ferme', dy=1)), (60, dict(yeux='haut'))]),
    'regarde': (False, [(140, dict(regard=-1)), (700, dict(regard=-3, ant=-1)), (140, dict()), (700, dict(regard=2, ant=1)), (140, dict())]),
    'marche': (True, [(100, dict(pieds=(3, 0, -3, 2), queue=0, ant=-1)), (100, dict(pieds=(1, 0, 0, 3), saut=1, queue=1, ant=-1)), (100, dict(pieds=(-2, 0, 3, 1), queue=2)),
                      (100, dict(pieds=(-3, 2, 3, 0), queue=0, ant=-1)), (100, dict(pieds=(0, 3, 1, 0), saut=1, queue=1, ant=-1)), (100, dict(pieds=(3, 1, -2, 0), queue=2))]),
    'content': (True, [(110, dict(yeux='joie', bouche='grand', dy=2, large=1, extra=coeurs(0))), (110, dict(yeux='joie', bouche='grand', saut=5, bras=(7, 7), queue=3, extra=coeurs(1))),
                       (130, dict(yeux='joie', bouche='grand', saut=7, bras=(9, 9), queue=4, extra=coeurs(2))), (110, dict(yeux='joie', bouche='grand', saut=3, bras=(5, 5), queue=1, extra=coeurs(3)))]),
    'dort': (True, [(800, dict(yeux='ferme', bouche='petit', dy=3, large=1, lampe=False, ant=2, extra=zzz(0))), (700, dict(yeux='ferme', bouche='petit', dy=4, large=2, lampe=False, ant=2, extra=zzz(1))),
                    (800, dict(yeux='ferme', bouche='petit', dy=4, large=2, lampe=False, ant=3, extra=zzz(2))), (700, dict(yeux='ferme', bouche='petit', dy=3, large=1, lampe=False, ant=2, extra=zzz(3)))]),
    'branche': (True, [(120, dict(yeux='normal', bouche='rond', queue=4, extra=eclairs(0))), (120, dict(yeux='normal', bouche='rond', queue=6, saut=1, extra=eclairs(1))), (120, dict(yeux='joie', bouche='grand', queue=5, large=1, extra=eclairs(2)))]),
    'examine': (True, [(150, dict(ecran=balayage(k), ant=(k % 3) - 1, lampe=k % 2 == 0)) for k in range(6)]),
    # poses du jeu
    'saute': (True, [(200, dict(pieds=(2, 3, -2, 1), bras=(6, 6), queue=-4, bouche='rond'))]), 'tombe': (True, [(200, dict(yeux='haut', pieds=(-2, 0, 2, 0), bras=(9, 9), queue=6, bouche='rond', ant=1))]),
    'fonce': (True, [(200, dict(yeux='fonce', bouche='petit', dy=2, large=2, queue=-3, ant=2, pieds=(3, 1, 3, 1)))]), 'peur': (True, [(90, dict(regard=2, bouche='rond', pieds=(3, 0, -3, 2), bras=(8, 6), ant=2)), (90, dict(regard=2, bouche='rond', pieds=(0, 2, 0, 2), bras=(6, 8), saut=1, queue=2, ant=1)), (90, dict(regard=2, bouche='rond', pieds=(-3, 2, 3, 0), bras=(8, 6), queue=1, ant=2))]),
    'vole': (True, [(260, dict(yeux='normal', bouche='sourire', pieds=(-3, 2, 3, 1), bras=(7, 4), queue=7, ant=-2)), (260, dict(yeux='normal', bouche='sourire', pieds=(-2, 1, 2, 2), bras=(4, 7), queue=4, ant=2))]),
    'ok': (True, [(350, dict(ecran=(COCHE, YEUX), bras=(3, 3))), (350, dict(ecran=(COCHE, YEUX), bras=(5, 5), dy=1))]),
    'alerte': (True, [(260, dict(ecran=(ALERTE, JOUE), ant=-1)), (260, dict(ecran=(ALERTE, JOUE), ant=1, lampe=False, dy=1))]),
}

def teinte(h, f):
    r = [int(h[i:i + 2], 16) for i in (1, 3, 5)]; c = 255 if f > 0 else 0; return '#%02x%02x%02x' % tuple(round(v + (c - v) * abs(f)) for v in r)
def palette(corps, ecran, yeux, accent):
    return [None, teinte(corps, -.8), teinte(corps, .38), corps, teinte(corps, -.22), '#ffffff', ecran, teinte(ecran, .14), yeux, '#ffffff', '#ff7f9f', accent, teinte(accent, -.28), '#dfe6ea', '#8b98a5']
PALETTES = {
    'Minitel': ('#ecd3a4', '#10303d', '#5ffbee', '#f2703f'), 'Turquoise': ('#4fd8cb', '#0d2c3a', '#eafffb', '#ffb02e'), 'Menthe': ('#a5eeb0', '#12362c', '#c8ff8a', '#33a56b'),
    'Rose': ('#ffb3cb', '#3d1733', '#ffe9f2', '#e0518b'), 'Lavande': ('#c3b2f7', '#231a45', '#ffd86b', '#7a55d6'), 'Soleil': ('#ffd45c', '#3a2410', '#fff6cf', '#e2572b'),
    'Glace': ('#b5ddf7', '#12274a', '#8affe8', '#3c78d8'), 'Nuit': ('#4a5578', '#0b1020', '#8dff9c', '#ff5f6d'),
}

if __name__ == '__main__':
    grilles, pal = {}, palette(*PALETTES['Minitel'])
    rgba = np.array([[0, 0, 0, 0]] + [[int(c[i:i + 2], 16) for i in (1, 3, 5)] + [255] for c in pal[1:]], dtype=np.uint8)
    for nom, (boucle, images) in A.items():
        grilles[nom] = {'boucle': boucle, 'images': []}
        for i, (ms, p) in enumerate(images):
            g = octet(**p); Image.fromarray(rgba[g], 'RGBA').save(f'{ICI}/images/{nom}_{i + 1:02d}.png')
            grilles[nom]['images'].append({'ms': ms, 'g': ''.join('%x' % v for v in g.flat)})
    with open(f'{ICI}/octet-donnees.js', 'w', encoding='utf-8') as f:
        f.write('const OCTET = ' + json.dumps({'anims': grilles, 'palettes': PALETTES}, ensure_ascii=False) + ';\n')
    print(sum(len(v['images']) for v in grilles.values()), 'images')
