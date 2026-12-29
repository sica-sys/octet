#!/usr/bin/env python3
"""Les nouveaux mouvements d'Octet, ses quatre collègues et le scénario de la fête.
Même principe que dessiner_octet.py : chaque pixel porte un rôle, la palette fait la couleur.
Écrit mouvements-donnees.js (images + scénario)."""
import json, os
import numpy as np
from dessiner_octet import *
from dessiner_octet import N, X, Y, ICI

def bloc(x, y, w, h, r=4):
    """Rectangle aux coins arrondis."""
    dx = np.maximum(np.maximum(x + r - X, X - (x + w - 1 - r)), 0); dy = np.maximum(np.maximum(y + r - Y, Y - (y + h - 1 - r)), 0)
    return rect(x, y, w, h) & (dx * dx + dy * dy <= r * r + 1)
def ecran(t, m): t.g[gonfle(m)] = OMBRE; t.g[m] = ECRAN; t.g[m & ~decale(m, 0, 2)] = ECRAN2

def ami(qui, dy=0, saut=0, pieds=(0, 0, 0, 0), bras=(0, 0), yeux='normal', bouche='sourire', regard=0, tour=0, lampe=True, extra=None):
    t = Toile(); cx, b = 31, -saut
    L, H = {'disko': (42, 41), 'cassette': (48, 31), 'bip': (36, 27), 'pixel': (31, 44)}[qui]; H -= dy; x, y = cx - L // 2, 57 - H + b
    e = 8 if qui in ('bip', 'pixel') else 10
    for i, s in enumerate((-e, e)): t.matiere(ovale(cx + s + pieds[i * 2], 59.5 - pieds[i * 2 + 1] + b, 5, 3.2, 2.4), ACCENT, ACCENT2, None, 1)
    if qui == 'cassette':            # casque audio du DJ
        t.matiere(trait([(x + 1, y + 10), (x + 2, y - 2), (x + 10, y - 7), (x + L - 11, y - 7), (x + L - 3, y - 2), (x + L - 2, y + 10)], 2), ACCENT, ACCENT2, None, 1)
    if qui == 'bip':                 # petite lampe d'appel
        t.matiere(bloc(cx + 8, y - 5, 6, 6, 2), ACCENT if lampe else METAL2)
    corps = bloc(x, y, L, H, 4 if qui != 'pixel' else 5)
    if qui == 'disko': corps &= ~((X - (x + L - 1)) - (Y - y) > -5)     # coin coupé de la disquette
    t.matiere(corps, CORPS, OMBRE, CLAIR, 3, 1)
    if qui == 'disko':
        t.matiere(rect(cx - 11, y + 1, 21, 10), METAL, METAL2, BLANC, 1); t.g[rect(cx + 2, y + 3, 5, 6)] = CONTOUR
        ecran(t, bloc(cx - 17, y + 15, 35, H - 18, 3)); visage(t, cx, y + 15 + (H - 18) // 2 - 1, yeux, bouche, regard)
    elif qui == 'cassette':
        t.g[rect(x + 5, y + 3, L - 10, 2)] = ACCENT; v = bloc(x + 6, y + 7, L - 12, 13, 5); ecran(t, v)
        for s in (-10, 10):
            if yeux in ('joie', 'croix', 'ferme'): t.motif(cx + s - 2, y + 11, REGARDS[yeux] if yeux != 'ferme' else FERME[3:], YEUX)
            else:                    # les bobines sont ses yeux : elles tournent avec la musique
                r = ovale(cx + s, y + 13, 5, 5); t.g[r] = YEUX; t.g[ovale(cx + s, y + 13, 1.6, 1.6)] = ECRAN
                for ax, ay in (((0, -4), (4, 2), (-4, 2)), ((0, 4), (4, -2), (-4, -2)))[tour % 2]: t.g[y + 13 + ay, cx + s + ax] = ECRAN
        bo = BOUCHES[bouche]; t.motif(cx - len(bo[0]) // 2, y + 15 - (len(bo) > 2), bo, YEUX)
        m = bloc(cx - 13, y + H - 7, 27, 6, 2); t.g[m] = OMBRE
        for s in (-8, 0, 8): t.g[rect(cx + s - 1, y + H - 5, 2, 2)] = CONTOUR
        for s in (x - 2, x + L - 3): t.matiere(bloc(s, y + 7, 5, 11, 2), ACCENT, ACCENT2)
    elif qui == 'bip':
        ecran(t, bloc(x + 3, y + 3, L - 6, 15, 3)); visage(t, cx, y + 10, yeux, bouche, regard, (-9, 4))
        for s in (-9, -1, 7): t.matiere(rect(cx + s, y + H - 5, 4, 2), ACCENT if s < 0 else YEUX)
    else:
        ecran(t, bloc(x + 3, y + 4, L - 6, 19, 3)); visage(t, cx, y + 13, yeux, bouche, regard, (-9, 4))
        t.g[rect(x + 5, y + 31, 8, 3)] = CONTOUR; t.g[rect(x + 7, y + 29, 3, 7)] = CONTOUR         # croix
        for a, c in ((x + L - 9, y + 32), (x + L - 5, y + 29)): t.g[ovale(a, c, 2, 2)] = ACCENT
    for i, s in enumerate((-1, 1)):
        ep = cx + s * (L // 2 + 1); t.matiere(ovale(ep, y + H - 9 - bras[i], 3.4, 4), CORPS, OMBRE, CLAIR, 1)
    if extra: extra(t, cx, y)
    return t.g

# ── Transformations d'une image entière ──
def pencher(g, p):
    """Penche vers la droite (p > 0) en gardant les pieds au sol."""
    r = np.zeros_like(g)
    for y in range(N):
        d = round((58 - y) * p / 40) if y < 58 else 0; r[y, max(0, d):N + min(0, d)] = g[y, max(0, -d):N - max(0, d)]
    return r
def tourner(g, degres, sol=True):
    a = math.radians(degres); dx, dy = X - 31.5, Y - 37.5
    sx = np.rint(1e-6 + 31.5 + dx * math.cos(a) + dy * math.sin(a)).astype(int); sy = np.rint(1e-6 + 37.5 - dx * math.sin(a) + dy * math.cos(a)).astype(int)
    ok = (sx >= 0) & (sx < N) & (sy >= 0) & (sy < N); r = np.zeros_like(g); r[ok] = g[sy[ok], sx[ok]]
    if sol: r = np.roll(r, 62 - np.nonzero(r.any(1))[0].max(), 0)
    return r

NOTE = [" ####", " #  #", " #  #", "## ##", "## ##"]
def notes(k):
    def f(t, cx, cy): t.motif(1 + k % 2 * 2, 16 - k * 4, NOTE, YEUX); k > 0 and t.motif(8 - k % 2, 26 - k * 4, NOTE, YEUX)
    return f
def etoiles(g, k, x=12):
    t = Toile(); t.g = g
    for i in range(3): a = k * .9 + i * 2.1; t.motif(round(x + 10 * math.cos(a)), round(20 + 5 * math.sin(a)), [" # ", "###", " # "], BLANC)
    return g
def goutte(k):
    def f(t, cx, cy): t.motif(6 - k, 14 + k * 2, [" #", "##", "##"], YEUX); t.motif(54 + k, 10 + k * 2, ["# ", "##", "##"], YEUX)
    return f
BULLE = [None, (7, 25, 2.5), (7, 24, 4), (8, 23, 5.5), (9, 22, 7), (13, 17, 7.5), (19, 12, 7.5), (25, 9, 7.5), (31, 9, 7.5), (31, 10, 7.5)]
def savon(k):
    """Une seule grosse bulle : elle grossit, s'envole, puis éclate sur l'antenne."""
    def f(t, cx, cy):
        t.matiere(trait([(11, 42), (8, 34)], 1), ACCENT); r = ovale(7, 30, 4, 4); t.g[r & ~ovale(7, 30, 2.6, 2.6)] = ACCENT
        if k < 10 and BULLE[k]:
            x, y, R = BULLE[k]; R2 = R + (k % 2) * .6; m = ovale(x, y, R2, R); t.g[m & ~ovale(x, y, R2 - 1.3, R - 1.3)] = YEUX
            if R > 4: t.motif(round(x - R * .5), round(y - R * .5), ["##", "# "], BLANC)
        if k == 10:
            for i in range(8): a = i * math.pi / 4; t.motif(round(31 + 9 * math.cos(a)), max(0, round(9 + 8 * math.sin(a))), ["##", "##"], YEUX if i % 2 else BLANC)
    return f
def bulles():
    def o(k, **p): return O(**{'dy': 3, 'large': 1, 'bras': (6, 0), 'extra': savon(k), **p})
    souffle = [(300, o(0, yeux='ferme', bouche='petit', large=2))] + [(190, o(k, bouche='rond', regard=-2, dy=3 + k % 2)) for k in range(1, 5)]
    vole = [(190, o(k, yeux='haut', bouche='sourire', regard=r)) for k, r in ((5, -3), (6, -2), (7, -1), (8, 0))] + [(260, o(9, yeux='haut', bouche='grand'))]
    return souffle + vole + [(130, o(10, bouche='rond', ant=1)), (420, o(11, bouche='rond', bras=(9, 7))), *[(130, o(11, yeux='joie', bouche='grand', dy=2 + i % 2)) for i in range(6)]]

def combine(k, parle=True):
    """Vieux combiné de téléphone, tenu contre la tête ; il tremble quand ça sonne."""
    def f(t, cx, cy):
        d = 0 if parle else k % 2 * 2 - 1
        t.matiere(bloc(5 + d, cy - 13, 5, 25, 2), ACCENT, ACCENT2)
        for y in (cy - 14, cy + 7): t.matiere(bloc(5 + d, y, 9, 7, 2), ACCENT, ACCENT2)
        t.matiere(ovale(6 + d, cy, 3.6, 4), CORPS, OMBRE, CLAIR, 1)
        if not parle:
            for x, y in ((1, 12), (9, 7), (17, 11))[k % 2::2]: t.motif(x, y, [" #", "##", "# "], BLANC)
    return f
def bureau(k):
    def f(t, cx, cy):
        t.matiere(rect(4, 47, 54, 4), ACCENT, ACCENT2, None, 1); t.matiere(rect(7, 52, 4, 10), ACCENT2); t.matiere(rect(51, 52, 4, 10), ACCENT2)
        t.matiere(bloc(19, 31, 25, 16, 3), CORPS, OMBRE, CLAIR, 2); t.g[rect(24, 36, 3, 3)] = OMBRE; t.g[rect(29, 36, 10, 1)] = OMBRE; t.g[rect(29, 38, 10, 1)] = OMBRE   # dos du Minitel
        for i, x in enumerate((12, 51)): t.matiere(ovale(x, 45 - 3 * ((k + i) % 2), 3.6, 3.4), CORPS, OMBRE, CLAIR, 1)
        if k % 4 == 1: t.motif(6, 30, [" #", "##", "# "], YEUX)
        if k % 4 == 3: t.motif(54, 26, ["# ", "##", " #"], YEUX)
    return f

def O(**p): return octet(**p)
vide = ([" "], YEUX)
def chute():
    sonne = dict(yeux='croix', bouche='rond', lampe=False)
    return [(120, pencher(O(yeux='normal', bouche='rond', bras=(8, 8), regard=-2), -12)), (90, tourner(O(yeux='normal', bouche='rond', bras=(10, 10)), -48)), (70, tourner(O(**sonne, dy=-1), -90)),
            (90, np.roll(tourner(O(**sonne), -90), -4, 0)), *[(190, etoiles(tourner(O(**sonne), -90), k)) for k in range(7)],
            (260, tourner(O(yeux='ferme', bouche='petit', lampe=False), -90)), (260, tourner(O(yeux='haut', bouche='petit', bras=(0, 5)), -90)), (160, tourner(O(yeux='haut', bouche='petit', bras=(6, 6)), -50)),
            (140, pencher(O(yeux='ferme', bouche='petit', dy=3, large=1), -8)), (130, pencher(O(yeux='ferme', bouche='petit'), 8)), (130, pencher(O(yeux='ferme', bouche='petit'), -6)), (300, O(yeux='normal', bouche='petit')), (500, O(yeux='joie', bouche='grand', dy=1))]
# ── Octet plus utile (maquette validée le 22/12) : l'antenne, le café, « à bout » ──
def sans_antenne(g, saut=0, dy=0):
    """Efface l'antenne posée sur la tête (tout ce qui dépasse au-dessus du corps, au milieu)."""
    haut = 58 - (16 - dy) * 2 - 2 - saut + 1
    g = g.copy(); g[:haut, 22:42] = VIDE; return g

def antenne_main(x, y, lampe=True, penche=0):
    """L'antenne tenue dans la main : tige + boule lumineuse."""
    def f(t, cx, cy):
        t.matiere(trait([(x, y), (x + penche, y - 11)], 1), METAL, None, None)
        bx, by = x + penche, y - 14; t.matiere(ovale(bx, by, 3.4, 3.4), YEUX if lampe else METAL2, None, None); t.g[by - 2:by, bx - 2:bx] = BLANC if lampe else METAL
    return f
def ondes(k):
    def f(t, cx, cy):
        for r in (5, 8, 11)[: k % 3 + 1]:
            m = ovale(56, 14, r, r) & ~ovale(56, 14, r - 1, r - 1) & (Y < 14) ; t.g[m] = BLANC
    return f
def neige(k):
    rng = np.random.default_rng(k)
    lignes = ["".join('#' if rng.random() < .45 else ' ' for _ in range(24)) for _ in range(13)]
    return (lignes, BLANC)
def barres(n): return (["         " + "".join(("##  " if j < n and 6 - j * 2 <= i else "    ") for j in range(4)) for i in range(8)], YEUX)
def deux(*fs):
    def f(t, cx, cy):
        for g in fs:
            if g: g(t, cx, cy)
    return f

def reseau():
    """Il cherche le réseau : il prend son antenne sur sa tête, la lève, la tourne… l'écran fait la neige, puis le signal arrive."""
    im = [(500, O(yeux='haut', regard=1, bouche='petit')), (300, O(yeux='haut', regard=2, bras=(0, 15), bouche='rond'))]
    for k in range(6):   # antenne dans la main, il la balance ; la télé grésille à la place des yeux
        p = (-3, 0, 3, 0)[k % 4]; g = O(bras=(0, 15 + k % 2), ecran=neige(k), extra=antenne_main(50, 28 - k % 2, k % 2 == 0, p))
        im.append((160, pencher(sans_antenne(g), -p)))
    for n in (1, 2, 3, 4):
        im.append((260 if n < 4 else 500, sans_antenne(O(bras=(0, 17), ecran=barres(n), extra=deux(antenne_main(50, 26, True, 1), ondes(n) if n == 4 else None)))))
    im += [(260, O(yeux='joie', bouche='grand', bras=(0, 9))), (600, O(yeux='joie', bouche='grand', dy=1))]
    return im

def tasse(x, y, fumee):
    def f(t, cx, cy):
        t.matiere(bloc(x, y, 7, 8, 2), CLAIR, OMBRE, None, 1); t.g[rect(x + 1, y + 1, 5, 1)] = ACCENT2   # le café
        anse = ovale(x - 1, y + 4, 2.4, 2.6) & ~ovale(x - 1, y + 4, 1.1, 1.3) & (X < x); t.g[anse] = CONTOUR
        if fumee is not None:
            for i, (dx, dy) in enumerate(((1, 0), (3, -3), (2, -6))[: fumee % 3 + 1]): t.g[y - 3 + dy, x + 1 + dx + (fumee + i) % 2] = BLANC
    return f

def travaille():
    """Il travaille sur son Minitel, son café fume à côté."""
    return [(140, O(dy=k % 2, regard=(-1, -1, 1, 1)[k % 4], yeux='joie' if k > 5 else 'normal', bouche='grand' if k > 5 else 'petit', saut=8, extra=deux(bureau(k), tasse(1, 39, k)))) for k in range(8)]

def verre_vole(k):
    """Le verre qui vole (parabole) puis se casse en morceaux."""
    P = [(50, 12), (55, 6), (59, 5), (62, 9)]
    def f(t, cx, cy):
        if k < len(P): x, y = P[k]; t.matiere(bloc(x - 2, y - 3, 5, 6, 1), CLAIR, OMBRE, None, 1)
        else:
            for i, (dx, dy) in enumerate(((-6, -2), (-2, -6), (2, -3), (-4, 2), (1, 1))): t.motif(58 + dx + (k - 4) * (dx // 3), 50 + dy + (k - 4), ["#"], BLANC if i % 2 else CLAIR)
    return f

def a_bout():
    """Ça ne marche pas : il s'effondre sur le bureau, se relève énervé, jette son verre, souffle, puis se remet debout."""
    tasse_bureau = tasse(1, 39, None)
    im = [(400, O(yeux='croix', bouche='triste', saut=8, extra=deux(bureau(0), tasse_bureau, goutte(0)))),
          (300, pencher(O(yeux='ferme', bouche='triste', saut=4, dy=4, large=2, extra=deux(bureau(0), tasse_bureau)), -6)),
          (700, pencher(O(yeux='ferme', bouche='petit', saut=3, dy=5, large=3, lampe=False, ant=3, extra=deux(bureau(0), tasse_bureau, goutte(1))), -8)),
          (200, O(yeux='fonce', bouche='rond', saut=10, extra=deux(bureau(0), tasse_bureau))),
          (260, O(yeux='fonce', bouche='grand', saut=14, bras=(2, 18), ant=2, extra=deux(bureau(0), tasse(47, 8, None))))]
    im += [(110, O(yeux='fonce', bouche='grand', saut=14, bras=(2, 10 - k * 3), ant=1, extra=deux(bureau(0), verre_vole(k)))) for k in range(4)]
    im += [(160, O(yeux='croix', bouche='rond', saut=12, extra=deux(bureau(0), verre_vole(4 + k)))) for k in range(3)]
    im += [(600, O(yeux='ferme', bouche='petit', saut=8, dy=2, large=1, extra=bureau(0))), (400, O(yeux='haut', bouche='petit', saut=8, extra=bureau(0))),
           (300, O(yeux='normal', bouche='sourire', saut=9, bras=(3, 3), extra=bureau(0))), (800, O(yeux='joie', bouche='sourire', saut=8, extra=deux(bureau(1), tasse(1, 39, 0))))]
    return im

def souffle(k):
    """Un soupir : un petit nuage qui sort à droite et s'en va."""
    def f(t, cx, cy):
        for i in range(min(k, 3)): x, y, r = 46 + i * 4 + k, 34 - i * 3 - k, 1.6 + i * .6; t.matiere(ovale(x, y, r + .4, r), BLANC, None, None)
    return f
def verre_main(x, y, fumee=None):
    """Le verre tenu dans la main gauche (la main dessinée par-dessus)."""
    def f(t, cx, cy):
        tasse(x, y, fumee)(t, cx, cy); t.matiere(ovale(x + 1, y + 6, 3.4, 3.2), CORPS, OMBRE, CLAIR, 1)
    return f
def pause_cafe():
    """Après un long travail : il se redresse, souffle (fatigué), prend son verre, boit son café, « ah ! », le repose et se remet au travail."""
    sur_table = tasse(1, 39, None); B = lambda k=0: bureau(k)
    im = [(400, O(yeux='ferme', bouche='petit', saut=11, ant=2, extra=deux(B(), sur_table)))]
    im += [(260, pencher(O(yeux='ferme', bouche='rond', saut=12, ant=3, bras=(2, 2), extra=deux(B(), sur_table, souffle(k))), 3)) for k in range(1, 5)]
    im += [(300, O(yeux='ferme', bouche='petit', saut=10, dy=2, large=1, ant=2, extra=deux(B(), sur_table))),
           (400, O(yeux='normal', regard=-3, bouche='petit', saut=11, extra=deux(B(), tasse(1, 39, 1)))),
           (240, O(yeux='normal', regard=-3, bouche='petit', saut=12, bras=(6, 0), extra=deux(B(), verre_main(3, 33, 2)))),
           (240, O(yeux='normal', regard=-2, bouche='rond', saut=13, bras=(11, 0), extra=deux(B(), verre_main(9, 27, 0))))]
    im += [(300, O(yeux='ferme', bouche='rond', saut=13, bras=(16, 0), extra=deux(B(), verre_main(16, 21 + k % 2)))) for k in range(4)]
    im += [(700, O(yeux='joie', bouche='grand', saut=14, bras=(9, 4), ant=-1, extra=deux(B(), verre_main(8, 29, 1)))),
           (240, O(yeux='normal', regard=-3, bouche='sourire', saut=11, bras=(5, 0), extra=deux(B(), verre_main(3, 34)))),
           (600, O(yeux='joie', bouche='sourire', saut=8, extra=deux(B(1), tasse(1, 39, 0))))]
    return im

# ── Le pop-up d'adoption (maquette validée le 22/12) : yeux doux, il réfléchit, il appuie, hourra, triste ──
# de très grands yeux brillants (plusieurs reflets) et une petite bouche « w »
GRAND = ["  #####  ", " ####### ", "#oo######", "#oo######", "#########", "#########", "######o##", "#####oo##", " ####### ", "  #####  "]
def doux(regard=0, bouche=("#   #", "# # #", " # # ")):
    l = [("".join(GRAND[j]) + "   " + "".join(GRAND[j])) if j < len(GRAND) else "" for j in range(len(GRAND))]
    l = [li.center(21) for li in l] + [" " * 21] + [b.center(21) for b in bouche]
    if regard: l = [li[-regard:] + li[:-regard] if regard > 0 else li[-regard:] + li[:-regard] for li in l]
    return (l, YEUX)
def joues(k=0):
    def f(t, cx, cy):
        for x in (cx - 13, cx + 13): t.g[ovale(x, cy + 3, 3, 1.6) & (t.g == ECRAN)] = JOUE
        if k: t.motif(52 + k % 2, 8 - k, [" ## ## ", "#######", " ##### ", "  ###  ", "   #   "], JOUE)   # un petit cœur qui monte
    return f
def yeux_doux():
    im = []
    for k in range(8):
        p = (-5, -6, -5, -3, 5, 6, 5, 3)[k]; im.append((180, pencher(O(ecran=doux(), dy=k % 2, large=k % 2, bras=(3, 3), ant=-p // 3, extra=joues(k % 4)), p)))
    im += [(200, pencher(O(ecran=doux(), dy=2, large=1, bras=(5, 5), extra=joues(0)), -4)), (900, pencher(O(ecran=doux(), dy=1, bras=(4, 4), extra=joues(2)), -5))]
    return im

QUESTION = [" ### ", "#   #", "   # ", "  #  ", "  #  ", "     ", "  #  "]
def bulle_pensee(k, idee=False):
    """Bulle de pensée en haut à gauche : deux petits ronds, puis une grosse bulle avec « ? » (ou une ampoule allumée)."""
    def f(t, cx, cy):
        for x, y, r in ((13, 27, 1.5), (9, 22, 2.3))[: k + 1]: t.matiere(ovale(x, y, r, r), BLANC, None, None)
        if k >= 2:
            t.matiere(ovale(11, 10, 9.5, 8.5), BLANC, None, None)
            if idee:
                t.g[ovale(11, 8, 3.6, 3.6)] = YEUX; t.g[rect(10, 12, 3, 3)] = METAL2; t.g[rect(10, 5, 1, 2)] = BLANC
                for x, y in ((5, 4), (16, 4), (4, 9), (17, 9)): t.g[y, x] = YEUX
            else: t.motif(9, 6, QUESTION, CONTOUR)
    return f
def reflechit():
    im = [(260, O(yeux='haut', regard=-2, bras=(0, 6), bouche='petit', extra=bulle_pensee(0)))]
    for k in range(1, 3): im.append((260, O(yeux='haut', regard=-3, bras=(0, 6 + k % 2), bouche='petit', ant=-1, extra=bulle_pensee(k))))
    im += [(400, O(yeux='haut', regard=-3, bras=(0, 7), bouche='rond', ant=1, extra=bulle_pensee(2))), (400, O(yeux='haut', regard=-2, bras=(0, 6), bouche='petit', extra=bulle_pensee(2))),
           (700, O(yeux='joie', bouche='grand', bras=(0, 12), saut=2, extra=bulle_pensee(2, True)))]
    return im
def main_tendue(d):
    """Le bras droit tendu vers la droite (vers le bouton) ; d = jusqu'où."""
    def f(t, cx, cy):
        t.matiere(trait([(cx + 19, cy + 6), (cx + 23 + d, cy + 3)], 3), CORPS, OMBRE, None, 1); t.matiere(ovale(cx + 25 + d, cy + 3, 3.4, 3.2), CORPS, OMBRE, CLAIR, 1)
    return f
def appuie():
    """Il regarde le bouton, tend le bras, appuie deux fois (il s'écrase un peu), puis il est fier."""
    return [(240, O(regard=3, bouche='petit', extra=main_tendue(0))), (180, pencher(O(regard=3, bouche='rond', extra=main_tendue(3)), 5)),
            (150, pencher(O(yeux='ferme', regard=3, bouche='grand', dy=2, large=1, extra=main_tendue(6)), 8)), (150, pencher(O(regard=3, bouche='rond', extra=main_tendue(3)), 5)),
            (150, pencher(O(yeux='ferme', regard=3, bouche='grand', dy=2, large=1, extra=main_tendue(6)), 8)), (400, O(yeux='joie', bouche='grand', bras=(0, 6)))]
def hourra():
    return [(140, etoiles(O(yeux='joie', bouche='grand', bras=(2, 15 + k % 2 * 3), saut=(0, 4, 7, 4)[k % 4], queue=k % 3, ant=(k % 2) * 2 - 1), k, 50)) for k in range(8)]
def triste():
    return [(600, O(ecran=doux(bouche=(" ### ", "#   #")), dy=2, large=1, ant=2, lampe=False, extra=joues())), (600, O(ecran=doux(bouche=(" ### ", "#   #")), dy=3, large=1, ant=3, lampe=False, extra=joues()))]

DANSE = [(-9, 1, (2, 13), (0, 0, 1, 3)), (-5, 0, (5, 9), (0, 0, 0, 1)), (0, 3, (4, 4), (0, 0, 0, 0)), (5, 0, (9, 5), (0, 1, 0, 0)),
         (9, 1, (13, 2), (-1, 3, 0, 0)), (5, 0, (9, 5), (0, 1, 0, 0)), (0, 3, (4, 4), (0, 0, 0, 0)), (-5, 0, (5, 9), (0, 0, 0, 1))]
MARCHE = [(3, 0, -3, 2), (1, 0, 0, 3), (-3, 2, 3, 0), (0, 3, 1, 0)]

OCTET_M = {
    'danse': (True, [(125, pencher(O(yeux='joie', bouche='grand', dy=d, bras=b, pieds=p, queue=q, ant=round(-a / 4)), a)) for (a, d, b, p), q in zip(DANSE, (4, 2, 0, 2, 5, 2, 0, 2))]),
    'tourne': (True, [(110, O(yeux='joie', bouche='grand', bras=(10, 10))), (80, O(large=-5, ecran=vide, bras=(10, 10), queue=3)), (70, O(large=-9, dos=True, bras=(10, 10), queue=5)), (80, O(large=-4, dos=True, bras=(11, 11), queue=6)),
                      (110, O(dos=True, bras=(12, 12), queue=6, saut=2)), (80, O(large=-4, dos=True, bras=(11, 11), queue=5)), (70, O(large=-9, ecran=vide, bras=(10, 10), queue=3)), (80, O(large=-5, ecran=vide, bras=(10, 10), queue=1))]),
    'siffle': (True, [(170, O(yeux='ferme', bouche='rond', dy=k % 2, ant=k % 2, extra=notes(k))) for k in range(4)]),
    'surpris': (True, [(120, O(bouche='rond', saut=3, bras=(9, 9), ant=-1)), (500, O(bouche='rond', bras=(7, 7), ant=1))]),
    'salut': (True, [(150, O(yeux='joie', bouche='grand', bras=(13, 0))), (150, O(yeux='joie', bouche='grand', bras=(17, 0), ant=1))]),
    'sonne': (True, [(80, O(bouche='rond', regard=-2, ant=k % 2 * 2 - 1, extra=combine(k, False))) for k in range(4)]),
    'telephone': (True, [(200, O(yeux='normal', bouche=b, regard=-1, dy=d, extra=combine(0))) for b, d in (('rond', 0), ('petit', 1), ('grand', 0), ('petit', 0), ('rond', 1), ('petit', 0))]),
    'grimpe': (True, [(170, pencher(O(yeux='haut', regard=-2, bras=b, pieds=p, saut=s, queue=q), -4)) for b, p, s, q in (((14, 3), (-5, 1, -4, 6), 0, 2), ((9, 8), (-5, 3, -4, 4), 1, 4), ((4, 13), (-5, 6, -4, 1), 2, 6), ((9, 8), (-5, 4, -4, 3), 1, 4))]),
    'guette': (True, [(900, pencher(O(regard=2, bras=(0, 9)), 10)), (130, pencher(O(yeux='ferme', regard=2, bras=(0, 9)), 10)), (700, pencher(O(regard=3, bras=(0, 10), bouche='petit'), 12)), (500, pencher(O(yeux='joie', bouche='grand', regard=2, bras=(0, 13)), 10)), (400, pencher(O(yeux='joie', bouche='grand', regard=2, bras=(0, 9)), 10))]),
    'chute': (True, chute()),
    'debat': (True, [(100, tourner(O(yeux='fonce', bouche='rond', bras=b, pieds=p, queue=q, extra=goutte(k)), a, False)) for k, (a, b, p, q) in enumerate(((-13, (12, 2), (-3, 0, 3, 5), 5), (-5, (6, 7), (0, 4, 0, 1), 2), (8, (1, 12), (3, 5, -2, 0), 0), (13, (7, 6), (-2, 1, 2, 4), 3)))]),
    'bulles': (True, bulles()),
    'yeux_doux': (True, yeux_doux()),
    'reflechit': (False, reflechit()),
    'appuie': (False, appuie()),
    'hourra': (True, hourra()),
    'triste': (True, triste()),
    'reseau': (False, reseau()),
    'travaille': (True, travaille()),
    'pause_cafe': (False, pause_cafe()),
    'a_bout': (False, a_bout()),
    'ordi': (True, [(140, O(dy=k % 2, regard=(-1, -1, 1, 1)[k % 4], yeux='joie' if k > 5 else 'normal', bouche='grand' if k > 5 else 'petit', saut=8, extra=bureau(k))) for k in range(8)]),
}
def jeu_ami(q):
    d = {'repos': (True, [(700, ami(q)), (400, ami(q, dy=1))]), 'marche': (True, [(110, ami(q, pieds=p, saut=k % 2, tour=k)) for k, p in enumerate(MARCHE)]),
         'salut': (True, [(150, ami(q, yeux='joie', bouche='grand', bras=(12, 0))), (150, ami(q, yeux='joie', bouche='grand', bras=(16, 0)))]),
         'triste': (True, [(500, ami(q, bouche='triste', dy=1)), (500, ami(q, bouche='triste', dy=2))]),
         'saute': (True, [(200, ami(q, yeux='joie', bouche='grand', bras=(14, 14), pieds=(2, 2, -2, 0)))]),
         'surpris': (True, [(120, ami(q, bouche='rond', saut=3, bras=(9, 9))), (500, ami(q, bouche='rond', bras=(7, 7)))]), 'rit': (True, [(110, ami(q, yeux='joie', bouche='grand', dy=2)), (110, ami(q, yeux='joie', bouche='grand', saut=1))])}
    f = .6 if q == 'cassette' else 1; sens = -1 if q in ('bip', 'pixel') else 1
    yx = 'normal' if q == 'cassette' else 'joie'
    d['danse'] = (True, [(125, pencher(ami(q, yeux=yx, bouche='grand', dy=e, bras=b if sens > 0 else b[::-1], pieds=p, tour=k, lampe=k % 4 < 2), a * f * sens)) for k, (a, e, b, p) in enumerate(DANSE)])
    if q == 'bip':
        k = dict(yeux='croix', bouche='rond', lampe=False); d['danse'] = (True, [(62, ami(q, yeux='joie', bouche='grand', bras=(10, 4) if i % 8 < 4 else (4, 10), saut=i % 2, pieds=(i % 2 * 2 - 1, 0, 1 - i % 2 * 2, 0), lampe=i % 4 < 2)) for i in range(16)])
        d['chute'] = (False, [(110, pencher(ami(q, bouche='rond', bras=(9, 9)), 12)), (90, tourner(ami(q, bouche='rond', bras=(9, 9)), 50)), *[(190, etoiles(tourner(ami(q, **k), 90), i, 46)) for i in range(8)],
                              (200, tourner(ami(q, yeux='haut', bouche='petit', bras=(5, 5)), 50)), (140, pencher(ami(q, yeux='ferme', bouche='petit', dy=2), 8)), (5000, ami(q, yeux='joie', bouche='grand', dy=1))])
    if q == 'disko': d['danse'] = (True, [(125, pencher(ami(q, yeux='joie', bouche='grand', dy=e * 2 - 1 if e > 1 else 0, bras=b, pieds=p), a * .75)) for a, e, b, p in DANSE])
    if q == 'pixel': d['danse'] = (True, [(125, ami(q, yeux='joie', bouche='grand', **p)) for p in (dict(dy=4), dict(saut=5, bras=(8, 8)), dict(saut=10, bras=(14, 14), pieds=(-2, 2, 2, 0)), dict(saut=5, bras=(10, 10)), dict(dy=4), dict(saut=5, bras=(8, 8)), dict(saut=10, bras=(14, 14), pieds=(2, 0, -2, 2)), dict(saut=5, bras=(10, 10)))])
    return d

COULEURS = {'octet': PALETTES['Minitel'], 'disko': ('#b25ad9', '#fff3dc', '#3a1450', '#ffce3d'), 'cassette': ('#ff6f61', '#3b1520', '#ffe08a', '#3fb6c9'),
            'bip': ('#5c7a86', '#b9e36a', '#1f3a12', '#ff5454'), 'pixel': ('#8fd14f', '#17331a', '#e9ffc9', '#ff4f9a')}

# ── Le scénario : [seconde, x, hauteur, mouvement]. x et hauteur glissent jusqu'à l'étape suivante. ──
FETE = {
    'largeur': 420, 'duree': 38,
    'etapes': [[0, 'Octet s\'ennuie'], [2.2, 'Il siffle'], [4.6, 'Ils arrivent'], [9, 'La boule descend'], [10.5, 'Ça danse'], [19, 'Bip tombe'], [25.5, 'Le travail appelle'], [30.2, 'On se quitte'], [33.6, 'Au boulot']],
    'boule': [8.6, 10.4, 25.6, 27], 'danse': [[10.5, 19], [23, 25.5]],
    'acteurs': {
        'octet': [[0, 210, 0, 'repos'], [1.2, 210, 0, 'regarde'], [2.2, 210, 0, 'siffle'], [4.2, 210, 0, 'surpris'], [5.4, 210, 0, 'content'], [7.6, 210, 0, 'salut'], [9, 210, 0, 'surpris'], [10.5, 210, 0, 'danse'], [14.5, 210, 0, 'content'],
                  [16, 210, 0, 'tourne'], [19, 210, 0, 'surpris'], [21.6, 210, 0, 'content'], [23, 210, 0, 'danse'], [25.5, 210, 0, 'sonne'], [27.4, 210, 0, 'telephone'], [30.2, 210, 0, 'salut'], [33.6, 210, 0, 'ordi'], [38, 210, 0, 'ordi']],
        'cassette': [[0, -40, 0, 'marche'], [4.6, -40, 0, 'marche'], [7.4, 58, 0, 'salut'], [9, 58, 0, 'surpris'], [10.5, 58, 0, 'danse'], [19, 58, 0, 'surpris'], [21.6, 58, 0, 'rit'], [23, 58, 0, 'danse'], [25.5, 58, 0, 'surpris'], [27.8, 58, 0, 'triste'], [31, 58, 0, 'salut'], [32, 58, 0, 'marche'], [34.4, -40, 0, 'marche']],
        'bip': [[0, -40, 0, 'marche'], [5.6, -40, 0, 'marche'], [7, 160, 0, 'surpris'], [7.4, 160, 0, 'marche'], [7.8, 134, 0, 'salut'], [9, 134, 0, 'surpris'], [10.5, 134, 0, 'danse'], [19, 134, 0, 'chute'], [23, 134, 0, 'danse'], [25.5, 134, 0, 'surpris'], [27.8, 134, 0, 'triste'], [31, 134, 0, 'salut'], [32.1, 134, 0, 'marche'], [34, -40, 0, 'marche']],
        'pixel': [[0, 286, 260, 'saute'], [6.4, 286, 260, 'saute'], [7.1, 286, 0, 'rit'], [7.8, 286, 0, 'salut'], [9, 286, 0, 'surpris'], [10.5, 286, 0, 'danse'], [19, 286, 0, 'surpris'], [21.6, 286, 0, 'rit'], [23, 286, 0, 'danse'], [25.5, 286, 0, 'surpris'], [27.8, 286, 0, 'triste'], [31, 286, 0, 'salut'], [32.2, 286, 0, 'marche'], [34.4, 470, 0, 'marche']],
        'disko': [[0, 470, 0, 'marche'], [4.9, 470, 0, 'marche'], [7.6, 360, 0, 'salut'], [9, 360, 0, 'surpris'], [10.5, 360, 0, 'danse'], [19, 360, 0, 'surpris'], [21.6, 360, 0, 'rit'], [23, 360, 0, 'danse'], [25.5, 360, 0, 'surpris'], [27.8, 360, 0, 'triste'], [31, 360, 0, 'salut'], [31.9, 360, 0, 'marche'], [33.8, 470, 0, 'marche']],
    },
    'ola': [14.5, 16],       # chacun saute l'un après l'autre
    'paroles': [[.3, 2, 'octet', 'C\'est trop calme ici…'], [2.4, 4.1, 'octet', 'Fiiiit !'], [7.6, 8.8, 'octet', 'Les collègues !'], [9, 10.3, 'cassette', 'Musique !'], [19.3, 21, 'bip', 'Bip… aïe.'], [21.7, 22.9, 'disko', 'Ha ha ! Ça va ?'],
                [25.6, 27.2, 'octet', 'Driiing !'], [27.5, 28.4, 'octet', 'Allô ? Le travail ?'], [28.5, 29.4, 'pixel', 'Oh non…'], [29.4, 30.2, 'octet', 'Oui chef, j\'arrive !'], [30.3, 31.3, 'octet', 'Désolé, je dois filer !'], [31.4, 32.4, 'cassette', 'Bon courage !'], [35, 37, 'octet', 'Allez, au boulot…']],
}

if __name__ == '__main__':
    tout = {'octet': OCTET_M, **{q: jeu_ami(q) for q in ('cassette', 'bip', 'pixel', 'disko')}}
    sortie = {q: {'couleurs': COULEURS[q], 'anims': {n: {'boucle': b, 'images': [{'ms': ms, 'g': ''.join('%x' % v for v in g.flat)} for ms, g in im]} for n, (b, im) in d.items()}} for q, d in tout.items()}
    with open(f'{ICI}/mouvements-donnees.js', 'w', encoding='utf-8') as f: f.write('const AMIS = ' + json.dumps(sortie, ensure_ascii=False) + ';\nconst FETE = ' + json.dumps(FETE, ensure_ascii=False) + ';\n')
    print(sum(len(a['images']) for q in sortie.values() for a in q['anims'].values()), 'images')
    if len(os.sys.argv) > 1:         # planche de contrôle
        lignes = [(q, n, im) for q, d in tout.items() for n, (_, im) in d.items() if q == 'octet' or n in ('repos', 'danse', 'chute', 'salut', 'marche')]
        P = Image.new('RGB', (130 * 12, 130 * len(lignes)), '#24313a')
        for r, (q, n, im) in enumerate(lignes):
            pal = palette(*COULEURS[q]); rgba = np.array([[0, 0, 0, 0]] + [[int(c[i:i + 2], 16) for i in (1, 3, 5)] + [255] for c in pal[1:]], dtype=np.uint8)
            for k, (_, g) in enumerate(im[:12]): v = Image.fromarray(rgba[g], 'RGBA').resize((128, 128), 0); P.paste(v, (k * 130, r * 130), v)
        P.save(os.sys.argv[1])
