"""La fête des robots, jouée par-dessus le vrai bureau. Le scénario est dans mouvements.py (FETE).
La fenêtre est transparente et laisse passer tous les clics."""
import json, math, os, random, time
import cairo, gi, numpy as np
gi.require_version("Gtk", "3.0"); gi.require_version("GtkLayerShell", "0.1")
from gi.repository import Gtk, GLib, GtkLayerShell as LS
from dessiner_octet import palette

ICI = os.path.dirname(os.path.realpath(__file__))
AMIS, FETE = (json.loads(li[li.index("{"):li.rindex("}") + 1]) for li in open(os.path.join(ICI, "mouvements-donnees.js"), encoding="utf-8").read().strip().split("\n"))
Z, H = 2, 400             # taille d'un pixel, hauteur de la scène
COUL = [(1, .37, .64), (.37, 1, .93), (1, .81, .24), (.56, .82, .31), (.95, .44, .25)]
ORDRE = ["cassette", "bip", "octet", "pixel", "disko"]

def surface(g, pal, miroir=False, z=Z):
    """Transforme une grille de rôles en image."""
    v = np.array([int(c, 16) for c in g]).reshape(64, 64); v = v[:, ::-1] if miroir else v
    t = np.array([0] + [0xff000000 | int(c[1:], 16) for c in pal[1:]], dtype=np.uint32)
    p = np.ascontiguousarray(t[v].repeat(z, 0).repeat(z, 1)); return cairo.ImageSurface.create_for_data(memoryview(p).cast("B"), cairo.FORMAT_ARGB32, 64 * z, 64 * z)
def moment(a, ms):
    n = sum(m["ms"] for m in a["images"]); t = ms % n if a["boucle"] else min(ms, n - 1)
    for i, m in enumerate(a["images"]):
        if t < m["ms"]: return i
        t -= m["ms"]
    return 0

class Fete:
    def __init__(s, anims, pal, largeur, gauche, fin, image_3d=None):
        """image_3d : si donnée, Octet est dessiné avec ses images 3D (les amis restent en pixels)."""
        s.image_3d = image_3d
        """gauche : où commence la scène à l'écran ; fin : fonction appelée quand c'est terminé."""
        s.anims = {q: a["anims"] for q, a in AMIS.items()}; s.anims["octet"] = anims
        s.pals = {q: palette(*a["couleurs"]) for q, a in AMIS.items()}; s.pals["octet"] = pal
        s.L, s.g, s.fin, s.images, s.t0 = largeur, gauche, fin, {}, time.monotonic()
        w = s.w = Gtk.Window(); w.set_app_paintable(True); w.set_visual(w.get_screen().get_rgba_visual()); w.set_size_request(-1, H)
        LS.init_for_window(w); LS.set_namespace(w, "octet-fete"); LS.set_layer(w, LS.Layer.TOP); LS.set_exclusive_zone(w, -1)
        for b in (LS.Edge.LEFT, LS.Edge.RIGHT, LS.Edge.BOTTOM): LS.set_anchor(w, b, True)
        z = Gtk.DrawingArea(); z.connect("draw", s.dessiner); w.add(z); w.show_all(); w.input_shape_combine_region(cairo.Region())
        s.zone = z; s.horloge = GLib.timeout_add(40, s.battre)
    @property
    def t(s): return time.monotonic() - s.t0
    def battre(s):
        if s.t >= FETE["duree"]: s.horloge = 0; s.arreter(); return False
        s.zone.queue_draw(); return True
    def arreter(s):
        if s.horloge: GLib.source_remove(s.horloge); s.horloge = 0
        if s.w: s.w.destroy(); s.w = None; s.fin()
    def ecran(s, x): return -70 if x < -30 else s.L + 70 if x > 440 else s.g + x * Z       # hors scène = hors écran
    def place(s, q, t):
        l = FETE["acteurs"][q]; i = max(k for k, e in enumerate(l) if e[0] <= t); a = l[i]; b = l[i + 1] if i + 1 < len(l) else a
        f = 0 if b is a else (t - a[0]) / (b[0] - a[0]); xa, xb = s.ecran(a[1]), s.ecran(b[1]); v = 0 if b is a else abs(xb - xa) / (b[0] - a[0])
        return xa + (xb - xa) * f, a[2] + (b[2] - a[2]) * f * (f if b[2] < a[2] else 1), a[3], (t - a[0]) * 1000 * (min(2.2, max(1, v / 90)) if a[3] == "marche" else 1), xb - xa
    def image(s, q, nom, i, m):
        k = (q, nom, i, m)
        if k not in s.images: s.images[k] = (q == "octet" and s.image_3d and s.image_3d(nom, i, m)) or surface(s.anims[q][nom]["images"][i]["g"], s.pals[q], m)
        return s.images[k]
    def dessiner(s, _, c):
        t = s.t; c.set_operator(cairo.OPERATOR_SOURCE); c.set_source_rgba(0, 0, 0, 0); c.paint(); c.set_operator(cairo.OPERATOR_OVER); c.set_antialias(cairo.ANTIALIAS_NONE)
        b0, b1, b2, b3 = FETE["boule"]; f = max(0, min(1, (t - b0) / (b1 - b0) if t < b2 else 1 - (t - b2) / (b3 - b2))); mx, by = s.g + 210 * Z, round((-20 + (1 - (1 - f) ** 3) * 64) * Z); danse = any(a < t < b for a, b in FETE["danse"])
        if danse:
            for i in range(5):
                x = mx + math.sin(t * 1.1 + i * 1.256) * 230 * Z; c.set_source_rgba(*COUL[i], .2); c.move_to(mx, by); c.line_to(x - 52, H); c.line_to(x + 52, H); c.fill(); c.set_source_rgba(*COUL[i], .6); c.rectangle(x - 48, H - 6, 96, 4); c.fill()
        if f > 0: s.boule(c, mx, by, t, danse)
        for q in ("cassette", "disko", "pixel", "bip", "octet"):
            x, y, nom, ms, vers = s.place(q, t); o0, o1 = FETE["ola"]
            if o0 < t < o1:
                o = (t - o0) / (o1 - o0) * 2 % 1 * 1.6 - ORDRE.index(q) * .2; haut = 0 < o < .6; nom = "salut" if q == "octet" else "saute" if haut else "repos"
                if haut: y = math.sin(o / .6 * math.pi) * 30
            c.set_source_surface(s.image(q, nom, moment(s.anims[q][nom], ms), nom == "marche" and vers > 0), round(x) - 64, H - 128 - round(y * Z)); c.paint()
        if danse:
            r = random.Random(77)
            for i in range(70):
                x, v, y = r.random() * 460 * Z - 40, 44 + r.random() * 52, r.random() * H; k = math.sin(t * 6 + i); y = (y + t * v) % H
                c.set_source_rgba(*COUL[i % 5], min(1, y / 60)); c.rectangle(round(s.g + x + k * 8), round(y), 6 if k > 0 else 4, 4 if k > 0 else 6); c.fill()
        for a, b, q, txt in FETE["paroles"]:
            if a <= t < b: s.parole(c, s.place(q, t)[0], txt)
        return True
    def boule(s, c, x, y, t, allumee):
        if y > 34:
            d = cairo.LinearGradient(0, 0, 0, y - 30); d.add_color_stop_rgba(0, .87, .9, .92, 0); d.add_color_stop_rgba(1, .87, .9, .92, 1); c.set_source(d); c.rectangle(x - 1, 0, 2, y - 30); c.fill()     # le fil s'efface vers le haut
        for j in range(-14, 15, 4):
            for i in range(-14, 15, 4):
                if i * i + j * j < 210:
                    k = abs(math.sin(i * 3.1 + j * 7.7 + math.floor(t * 8) * 1.3)); g = .42 + k * .3
                    c.set_source_rgb(*((g, g + .06, g + .1) if not allumee or k <= .6 else (1, 1, 1) if k > .86 else COUL[(i + j + 28 >> 2) % 5])); c.rectangle(x + (i - 1) * Z, y + j * Z, 3 * Z, 3 * Z); c.fill()
        c.set_source_rgb(.87, .9, .92); c.rectangle(x - 9, y - 34, 18, 6); c.fill()
    def parole(s, c, x, txt):
        c.set_antialias(cairo.ANTIALIAS_DEFAULT); c.select_font_face("sans-serif", 0, 1); c.set_font_size(16); e = c.text_extents(txt); l, h = e.x_advance + 28, 34; g, y = max(8, min(s.L - l - 8, x - l / 2)), H - 190; c.set_source_rgb(.96, .89, .74); c.new_sub_path()
        for a, b, k in ((g + l - 10, y + 10, -.5), (g + l - 10, y + h - 10, 0), (g + 10, y + h - 10, .5), (g + 10, y + 10, 1)): c.arc(a, b, 10, k * math.pi, (k + .5) * math.pi)
        c.close_path(); c.fill(); c.move_to(x - 9, y + h - 1); c.line_to(x + 9, y + h - 1); c.line_to(x, y + h + 11); c.fill()
        c.set_source_rgb(.05, .17, .21); c.move_to(g + 14, y + 22.5); c.show_text(txt); c.set_antialias(cairo.ANTIALIAS_NONE)
