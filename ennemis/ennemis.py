#!/usr/bin/env python3
"""Les ennemis des dix mondes, avec la même technique qu'Octet (un pixel = un rôle). Ils regardent vers la droite."""
import json, os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(ICI, "../compagnon"))
from mouvements import *
from mouvements import bloc, ecran
ICI = os.path.dirname(os.path.abspath(__file__))      # l'import ci-dessus apporte aussi un ICI : on remet le nôtre

def oeil_mechant(t, x, y): t.motif(x, y, ["#   ", "### ", "#o##", " ## "], YEUX)
def taureau(k):
    """Un taureau de mémoire vive : en anglais, RAM veut aussi dire bélier."""
    t = Toile(); h = (0, 2, 1, 0)[k]; av, ar = ((7, -5), (2, 2), (-5, 6), (0, 0))[k]
    t.matiere(trait([(9, 33 - h), (4, 28 - h + k % 2 * 3), (3, 22 - h)], 2), ACCENT, ACCENT2)
    for x, d in ((17, ar), (23, -ar), (40, av), (46, -av)): t.matiere(trait([(x, 44 - h), (x + d, 57 - abs(d) // 3)], 4), OMBRE, None, None); t.matiere(rect(x + d - 2, 58 - abs(d) // 3, 6, 4), METAL2)
    corps = ovale(27, 37 - h, 19, 12, 2.6) | ovale(40, 32 - h, 12, 13, 2.2); t.matiere(corps, CORPS, OMBRE, CLAIR, 3, 1)
    for i in range(5): t.g[rect(13 + i * 6, 34 - h, 4, 7)] = CONTOUR; t.g[rect(14 + i * 6, 35 - h, 2, 1)] = METAL
    for i in range(9): t.g[rect(12 + i * 3, 45 - h, 2, 3)] = JOUE
    tete = ovale(52, 38 - h, 8, 8, 2.6); t.matiere(tete, CORPS, OMBRE, CLAIR, 2, 1); t.matiere(ovale(57, 42 - h, 4, 4), CLAIR, OMBRE); t.g[rect(58, 41 - h, 1, 2)] = CONTOUR
    for a, b in ((46, 30), (54, 31)): t.matiere(trait([(a, b - h), (a + 4, b - 5 - h), (a + 8, b - 9 - h)], 2), BLANC, METAL)
    oeil_mechant(t, 51, 35 - h); return t.g
def aspirateur(k):
    t = Toile(); t.matiere(trait([(30, 40), (22, 22), (30, 12), (42, 20), (50, 50)], 3), METAL2, None, METAL); t.matiere(bloc(40, 52, 22, 8, 3), ACCENT, ACCENT2, None)
    t.matiere(bloc(6, 32 + k, 32, 25 - k, 8), CORPS, OMBRE, CLAIR, 3); ecran(t, bloc(13, 39 + k, 20, 10, 4)); oeil_mechant(t, 17, 42 + k); oeil_mechant(t, 25, 42 + k)
    for x in (12, 31): t.matiere(ovale(x, 59, 4, 3.4), METAL2)
    for i in range(3): t.motif(44 + i * 6 + k * 2, 46 - k - i % 2 * 3, ["#"], BLANC)
    return t.g
def foreuse(k):
    t = Toile()
    for s in (-1, 1): t.matiere(ovale(32 + s * 15, 22 - k * 5, 9, 4 + k), METAL, METAL2)
    t.matiere(bloc(20, 18, 25, 18, 6), CORPS, OMBRE, CLAIR, 2); ecran(t, bloc(24, 22, 17, 9, 3)); oeil_mechant(t, 26, 24); oeil_mechant(t, 35, 24)
    for y in range(20): l = 10 - y // 2; t.g[38 + y, 32 - l:32 + l + 1] = METAL if (y + k * 2) % 5 < 3 else CONTOUR; t.g[38 + y, [32 - l - 1, 32 + l + 1]] = CONTOUR
    return t.g
def chauve(k):
    t = Toile(); h = (-12, 8)[k]
    for s in (-1, 1): t.matiere(trait([(32, 32), (32 + s * 13, 30 + h), (32 + s * 25, 36 + h // 2)], 5), CORPS, OMBRE)
    t.matiere(ovale(32, 34, 8, 9), CORPS, OMBRE, CLAIR)
    for s in (-1, 1): t.matiere(trait([(32 + s * 5, 26), (32 + s * 7, 19)], 3), CORPS)
    for x in (27, 34): t.g[rect(x, 31, 4, 3)] = YEUX
    return t.g
def meduse(k):
    t = Toile()
    for i, x in enumerate((20, 27, 34, 41)): s = (1 if (i + k) % 2 else -1) * 2; t.matiere(trait([(x, 34), (x + s, 42), (x - s, 50), (x + s, 57 - k * 2)], 1), ACCENT); t.matiere(rect(x + s - 1, 57 - k * 2, 4, 3), METAL)
    t.matiere(ovale(32, 26 + k, 18 + k, 14 - k, 2.4) & (Y < 34), CORPS, OMBRE, CLAIR, 3); t.motif(24, 24, ["# #", " # "], YEUX); t.motif(36, 24, ["# #", " # "], YEUX); t.motif(28, 29, [" ## ## ", "#  #  #"], YEUX); return t.g
def bug(k):
    t = Toile()
    for s in (-1, 1):
        for i in range(3): t.matiere(trait([(32 + s * 12, 34 + i * 7), (32 + s * 20, 31 + i * 8 + (k + i) % 2 * 3), (32 + s * 22, 37 + i * 8)], 2), ACCENT)
        t.matiere(trait([(32 + s * 5, 22), (32 + s * 10, 13 + k)], 2), ACCENT)
    t.matiere(ovale(32, 42, 14, 15), CORPS, OMBRE, CLAIR, 3); t.g[rect(32, 34, 1, 22)] = CONTOUR; t.matiere(ovale(32, 27, 10, 8), CORPS, OMBRE, CLAIR); oeil_mechant(t, 25, 25); oeil_mechant(t, 35, 25); return t.g
def garde(k):
    t = Toile()
    for s in (-8, 8): t.matiere(ovale(32 + s, 59 - (k if s > 0 else 1 - k) * 2, 6, 3), METAL2)
    t.matiere(bloc(17, 22, 30, 34, 6), CORPS, OMBRE, CLAIR, 3)
    for y in range(44, 55, 5):
        for x in range(20 + y % 2 * 3, 44, 7): t.g[rect(x, y, 5, 3)] = OMBRE
    for i, (x, h) in enumerate(((20, 8), (27, 14), (34, 11), (41, 7))): t.matiere(ovale(x + 1, 20 - (h + (i + k) % 2 * 3) / 2, 4, (h + (i + k) % 2 * 3) / 2 + 3), ACCENT, None, ACCENT2)
    ecran(t, bloc(21, 28, 23, 11, 3)); oeil_mechant(t, 24, 31); oeil_mechant(t, 36, 31); return t.g

E = {'taureau': (('#a8343a', '#2a1016', '#ffe36b', '#ffb02e'), [(80, taureau(k)) for k in range(4)]), 'aspirateur': (('#e8e2d0', '#2b1f38', '#ff6a5a', '#3fa0b8'), [(160, aspirateur(k)) for k in (0, 1)]),
     'foreuse': (('#f2a13c', '#1c2340', '#ff5b6e', '#ffffff'), [(70, foreuse(k)) for k in (0, 1)]), 'chauve': (('#1a1016', '#000000', '#ffdf6b', '#1a1016'), [(110, chauve(k)) for k in (0, 1)]),
     'meduse': (('#ff8fb8', '#5a1f4a', '#4a1038', '#ffd27a'), [(380, meduse(k)) for k in (0, 1)]), 'bug': (('#5a8f3a', '#1d3314', '#e8ffb0', '#2f5a24'), [(180, bug(k)) for k in (0, 1)]),
     'garde': (('#a9402f', '#1c0d10', '#ffd24a', '#ff8a2a'), [(170, garde(k)) for k in (0, 1)])}
if __name__ == '__main__':
    with open(f'{ICI}/ennemis-donnees.js', 'w', encoding='utf-8') as f: f.write('const ENNEMIS = ' + json.dumps({n: {'couleurs': c, 'anims': {'va': {'boucle': True, 'images': [{'ms': ms, 'g': ''.join('%x' % v for v in g.flat)} for ms, g in im]}}} for n, (c, im) in E.items()}) + ';\n')
    if len(sys.argv) > 1:
        P = Image.new('RGB', (260 * 4, 260 * 4), '#6d8fa0'); i = 0
        for n, (c, im) in E.items():
            pal = palette(*c); q = np.array([[0, 0, 0, 0]] + [[int(h[j:j + 2], 16) for j in (1, 3, 5)] + [255] for h in pal[1:]], dtype=np.uint8)
            for _, g in im[:4 if n == 'taureau' else 2]: v = Image.fromarray(q[g], 'RGBA').resize((256, 256), 0); P.paste(v, (i % 4 * 260, i // 4 * 260), v); i += 1
        P.save(sys.argv[1])
