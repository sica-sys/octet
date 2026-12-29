#!/usr/bin/env python3
"""Octet, le compagnon de bureau. Programme séparé du jeu : il peut rester ouvert tout le temps.
   Clic : bulle (infos, jouer, truc drôle, discuter, mes outils, mode concentration, réglages). Glisser : le déplacer. Relancer « octet » : le ranger.
   Mes outils (outils.py) : notes et rappels, calculatrice, examiner un fichier (aussi glissé sur Octet), dossiers, traduire, connexion, examiner le PC.
   La discussion passe par Ollama sur CE PC (localhost) ; elle n'est ni envoyée ni enregistrée.
   Octet.py --test DOSSIER : ouvre chaque page et fait des captures."""
import fcntl, json, math, os, random, re, signal, subprocess, sys, threading, time, urllib.request
from datetime import date
import gi
gi.require_version("Gtk", "3.0"); gi.require_version("GtkLayerShell", "0.1")
from gi.repository import Gtk, Gdk, GLib, GtkLayerShell as LS
import cairo
import numpy as np
ICI = os.path.dirname(os.path.realpath(__file__)); sys.path.insert(0, ICI)
import examen, outils
from fete import AMIS, Fete, surface
from dessiner_octet import PALETTES, palette, teinte

PAGE = "file://" + os.path.join(os.path.dirname(ICI), "index.html")
JEUX = [("📟  L'Aventure (8 chapitres)", "file://" + os.path.join(os.path.dirname(ICI), "jeux", "aventure.html")), ("🧩  L'Atelier (10 jeux)", "file://" + os.path.join(os.path.dirname(ICI), "jeux", "atelier.html")),
        ("Chapitre 1 · La Prise", PAGE)]
REGLAGES = {"sante": True, "batterie": True, "commande": False, "musique": False, "trois_d": True}     # les bascules de ⚙️ Réglages
SAUVE = os.path.expanduser("~/.local/share/octet/sauvegarde.json")
MODELE, OLLAMA = "gemma3:4b", "http://127.0.0.1:11434/api/chat"
T, LB = 128, 380          # taille d'Octet, largeur de la bulle
CONSIGNE = ("Tu es Octet, une petite créature numérique née dans un Minitel en 1984, qui vit maintenant sur le bureau d'un ordinateur Linux. "
            "Tu es gentil, curieux et drôle. Réponds en français simple, en 1 à 3 phrases courtes, sans liste ni mise en forme. "
            "Si tu ne sais pas, dis-le. N'invente jamais l'état de l'ordinateur : pour ça, conseille le bouton « Examiner mon PC ».")

# 🧊 (25/12) Octet en 3D : images rendues par Blender (3d/compagnon-rendu.py) dans images-3d/.
# Chaque image a un masque des zones (rouge corps, vert écran, bleu yeux, jaune accent) : on recolore avec la palette
# choisie en gardant la lumière du rendu (blanc dans le masque = décoration en pixels, gardée telle quelle).
# Une animation sans image 3D reste en pixels.
DOSSIER_3D = os.path.join(ICI, "images-3d")
MINITEL = [(0xec, 0xd3, 0xa4), (0x10, 0x30, 0x3d), (0x5f, 0xfb, 0xee), (0xf2, 0x70, 0x3f)]
def image_3d(nom, i, miroir, quatre):
    f = os.path.join(DOSSIER_3D, f"{nom}_{i + 1:02d}.png")
    if not os.path.exists(f): return None
    from PIL import Image
    a = np.array(Image.open(f).convert("RGBA")).astype(float)
    cible = [tuple(int(h[j:j + 2], 16) for j in (1, 3, 5)) for h in quatre]
    if cible != MINITEL:
        m = np.array(Image.open(f[:-4] + "_m.png").convert("RGB")).astype(float) / 255
        r, g, b = m[..., 0], m[..., 1], m[..., 2]
        fixe = (r > .5) & (g > .5) & (b > .5)                  # blanc : une décoration en pixels (♪, cœur…), on n'y touche pas
        zone = np.select([(r > .5) & (g > .5), r > .5, g > .5, b > .5], [3, 0, 1, 2], 0)
        lum = lambda c: .3 * c[..., 0] + .59 * c[..., 1] + .11 * c[..., 2]
        base, coul = np.array(MINITEL, float)[zone], np.array(cible, float)[zone]
        neuf = np.clip(coul * (lum(a[..., :3]) / np.maximum(lum(base), 1))[..., None], 0, 255)
        a[..., :3] = np.where(fixe[..., None], a[..., :3], neuf)
    if miroir: a = a[:, ::-1]
    al = a[..., 3:] / 255; bgra = np.concatenate([a[..., 2::-1] * al, a[..., 3:]], 2)      # cairo veut du BGRA prémultiplié
    p = np.ascontiguousarray(bgra.round().astype(np.uint8)); h, w = p.shape[:2]
    return cairo.ImageSurface.create_for_data(memoryview(p).cast("B"), cairo.FORMAT_ARGB32, w, h)

def couleurs_cava():
    try: c = re.findall(r"^gradient_color_\d\s*=\s*'(#[0-9a-fA-F]{6})'", open(os.path.expanduser("~/.config/cava/config")).read(), re.M)
    except OSError: c = []
    return (c[-2], teinte(c[0], -.45), "#ffffff", c[len(c) // 2]) if len(c) >= 4 else PALETTES["Turquoise"]

class Octet:
    def __init__(s):
        s.etat = {"palette": "Minitel", "x": 200, "notes": []}
        try: s.etat.update(json.load(open(SAUVE, encoding="utf-8")))
        except (OSError, ValueError): pass
        s.etat["notes"] = [n if n.get("h") else outils.nouvelle_note(n["t"]) | {k: v for k, v in n.items() if k != "t"} for n in s.etat["notes"]]   # relire l'heure des anciennes notes (« à 15:43 »)
        d = open(os.path.join(ICI, "octet-donnees.js"), encoding="utf-8").read(); s.anims = {**json.loads(d[d.index("{"):d.rindex("}") + 1])["anims"], **AMIS["octet"]["anims"]}
        s.ecran = Gdk.Display.get_default().get_monitor(0).get_geometry()
        s.x, s.y, s.sens = float(min(s.etat["x"], s.ecran.width - T)), 0.0, 1
        s.nom, s.i, s.suite, s.horloge, s.acte, s.miroir, s.prise, s.bulle, s.fete = "repos", 0, "repos", 0, 0, False, None, None, None
        s.rapport, s.fil, s.tour = None, [], 0
        s.reglages = {**REGLAGES, **s.etat.get("reglages", {})}; s.etat["reglages"] = s.reglages
        s.reveil, s.pause, s.concentre = time.time(), time.time(), None
        w = s.w = Gtk.Window(); w.set_app_paintable(True); w.set_visual(w.get_screen().get_rgba_visual()); w.set_size_request(T, T)
        LS.init_for_window(w); LS.set_namespace(w, "octet"); LS.set_layer(w, LS.Layer.TOP); LS.set_exclusive_zone(w, -1)
        LS.set_anchor(w, LS.Edge.LEFT, True); LS.set_anchor(w, LS.Edge.BOTTOM, True); s.placer()
        s.zone = Gtk.DrawingArea(); s.zone.connect("draw", s.dessiner); w.add(s.zone)
        w.add_events(Gdk.EventMask.BUTTON_PRESS_MASK | Gdk.EventMask.BUTTON_RELEASE_MASK | Gdk.EventMask.BUTTON1_MOTION_MASK)
        w.connect("button-press-event", s.appui); w.connect("motion-notify-event", s.glisse); w.connect("button-release-event", s.lache)
        s.css = Gtk.CssProvider(); Gtk.StyleContext.add_provider_for_screen(w.get_screen(), s.css, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION + 1)
        s.colorer(); w.show_all()
        w.input_shape_combine_region(cairo.Region(cairo.RectangleInt(14, 18, 108, 110)))     # le vide autour de lui laisse passer les clics
        s.jouer("content"); GLib.timeout_add(1500, s.calme); s.prevoir(); GLib.timeout_add_seconds(15, s.surveiller)
        # 📂 un fichier glissé sur Octet : il l'examine
        w.drag_dest_set(Gtk.DestDefaults.ALL, [Gtk.TargetEntry.new("text/uri-list", 0, 0)], Gdk.DragAction.COPY)
        w.connect("drag-motion", lambda *_: (s.nom not in ("regarde", "travaille") and s.jouer("regarde"), False)[1])
        w.connect("drag-data-received", s.depose)

    # ── Image ──
    def colorer(s):
        n = s.etat["palette"]; s.quatre = couleurs_cava() if n == "Cava" else PALETTES.get(n, PALETTES["Minitel"]); s.pal = palette(*s.quatre); s.images = {}
        corps, ecran, yeux, accent = s.quatre; clair = teinte(ecran, .12)
        s.css.load_from_data(f"""
          .bulle {{ background: {ecran}; border: 3px solid {corps}; border-radius: 16px; padding: 12px; }}
          .bulle label {{ color: #f4fbfb; font-size: 14px; }}  .bulle .titre {{ font-size: 16px; font-weight: bold; color: {yeux}; }}
          .bulle button {{ background: {clair}; background-image: none; border: 1px solid {teinte(ecran, .28)}; border-radius: 10px; padding: 8px 12px; box-shadow: none; text-shadow: none; }}
          .bulle button:hover, .bulle button:focus {{ border-color: {corps}; background: {teinte(ecran, .22)}; }}
          .bulle button.choisi {{ border: 2px solid {yeux}; }}
          .bulle entry {{ background: {clair}; color: #ffffff; caret-color: {yeux}; border: 1px solid {teinte(ecran, .28)}; border-radius: 10px; padding: 8px 10px; box-shadow: none; }}
          .bulle entry:focus {{ border-color: {corps}; }}
          .bulle .moi {{ background: {teinte(ecran, .24)}; border-radius: 10px; padding: 7px 10px; }}
          .bulle .alerte {{ color: #ff9db3; }}  .bulle .bien {{ color: {yeux}; }}
          .bulle .info {{ background: {teinte(ecran, -.25)}; border: 1px solid {teinte(ecran, .2)}; border-radius: 10px; padding: 8px 10px; font-size: 13px; }}
          .bulle .ligne {{ background: {teinte(ecran, .16)}; border-radius: 10px; padding: 4px 4px 4px 10px; }}  .bulle .ligne button {{ padding: 2px 8px; }}
          .bulle .gris {{ color: #a9c4cb; font-size: 12px; }}  .bulle .res {{ color: {yeux}; font-size: 22px; font-weight: bold; }}
          .bulle .grand {{ color: {yeux}; font-size: 40px; font-weight: bold; }}
          .bulle switch {{ border-radius: 99px; }}  .bulle switch:checked {{ background: {yeux}; }}  .bulle switch slider {{ border-radius: 99px; }}
          .bulle scrolledwindow, .bulle viewport {{ background: transparent; border: none; }}""".encode())
        if hasattr(s, "zone"): s.zone.queue_draw()
    def image(s):
        m = s.miroir or s.nom == "marche" and s.sens > 0; k = (s.nom, s.i, m)
        if k not in s.images: s.images[k] = (s.reglages["trois_d"] and image_3d(s.nom, s.i, m, s.quatre)) or surface(s.anims[s.nom]["images"][s.i]["g"], s.pal, m)
        return s.images[k]
    def dessiner(s, _, c):
        c.set_operator(cairo.OPERATOR_SOURCE)
        if s.fete: c.set_source_rgba(0, 0, 0, 0)          # pendant la fête, c'est la scène qui le dessine
        else: c.set_source_surface(s.image(), 0, 0)
        c.paint(); return True

    # ── Animation : on ne se réveille qu'au changement d'image ──
    def jouer(s, nom, suite="repos"):
        s.nom, s.i, s.suite = nom, 0, suite; s.zone.queue_draw(); s.minuter()
    def minuter(s):
        if s.horloge: GLib.source_remove(s.horloge)
        s.horloge = GLib.timeout_add(s.anims[s.nom]["images"][s.i]["ms"], s.suivante)
    def suivante(s):
        s.horloge = 0; a = s.anims[s.nom]; s.i += 1
        if s.i >= len(a["images"]):
            if not a["boucle"]: s.jouer(s.suite); return False
            s.i = 0
            if s.nom == "repos" and random.random() < .35: s.jouer("cligne"); return False
        s.zone.queue_draw(); s.minuter(); return False
    def calme(s):
        # on ne coupe pas une animation qui raconte quelque chose (antenne, verre jeté), ni le travail en mode concentration
        if s.concentre: s.nom not in ("travaille", "pause_cafe") and s.jouer("travaille")       # 🎯 il continue son travail sur l'ordi
        elif not s.acte and s.nom not in ("a_bout", "reseau"): s.jouer("repos")
        return False

    # ── Petits numéros : chacun est une suite d'étapes, « yield » = attendre n millisecondes ──
    def lancer(s, etapes):
        s.stopper(); s.suite_acte = etapes; s.acte = GLib.timeout_add(1, s.etape)
    def etape(s):
        try: s.acte = GLib.timeout_add(int(next(s.suite_acte)), s.etape)
        except StopIteration: s.acte = 0; s.miroir = False; s.rentrer(); s.calme(); s.garder()
        return False
    def stopper(s):
        if s.acte: GLib.source_remove(s.acte); s.acte = 0
        s.miroir = False
    def rentrer(s): s.x = max(0, min(s.ecran.width - T, s.x)); s.placer()
    def duree(s, nom): return sum(m["ms"] for m in s.anims[nom]["images"])
    def aller(s, but, v=2.2):
        if abs(but - s.x) <= v: return
        s.miroir = False; s.sens = 1 if but > s.x else -1; s.jouer("marche")
        while abs(but - s.x) > v: s.x += s.sens * v; s.placer(); yield 33
        s.x = but; s.placer()
    def descendre(s):
        vy = 0
        while s.y > 0: vy += 1.6; s.y = max(0, s.y - vy); s.placer(); yield 16
    def numero(s, nom):
        gauche = s.x + T / 2 < s.ecran.width / 2; bord = s.ecran.width - T
        if nom == "danse": s.jouer("danse"); yield 6000
        elif nom == "tourne": s.jouer("tourne"); yield 3 * s.duree("tourne")
        elif nom == "ordi": s.jouer("ordi"); yield 9000
        elif nom == "bulles": s.jouer("bulles"); yield 2 * s.duree("bulles") - 20
        elif nom == "chute": s.jouer("chute"); yield s.duree("chute") - 20
        elif nom == "guette":
            yield from s.aller(-100 if gauche else bord + 100, 4); s.jouer("guette"); s.miroir = not gauche; yield 700
            for k in range(8): s.x += 7 if gauche else -7; s.placer(); yield 33
            yield 3 * s.duree("guette"); yield from s.aller(60 if gauche else bord - 60, 4)
        elif nom == "grimpe":
            yield from s.aller(-18 if gauche else bord + 18, 4); s.jouer("grimpe"); s.miroir = not gauche; haut = random.randint(220, max(240, int(s.ecran.height * .55)))
            while s.y < haut: s.y += 1.8; s.placer(); yield 33
            yield 900; s.jouer("tombe"); yield from s.descendre(); s.miroir = False; s.rentrer(); yield from s.numero("chute")
    def prevoir(s): GLib.timeout_add_seconds(random.randint(18, 50), s.vivre)
    def vivre(s):
        b = s.reglages["batterie"] and outils.batterie(); fatigue = bool(b and b[0] < 15 and not b[1])
        if s.concentre: pass                                                 # 🎯 concentration : il reste à son bureau
        elif fatigue and not s.bulle and not s.acte and random.random() < .7: s.jouer("dort")      # 🔋 batterie basse : il est fatigué
        elif s.reglages["musique"] and not s.bulle and not s.acte and not s.fete and random.random() < .4 and outils.musique(): s.lancer(s.numero("danse"))   # 🎵
        elif not s.bulle and not s.prise and not s.fete and not s.acte and s.nom in ("repos", "cligne", "dort"):
            n = random.choices(["marche", "regarde", "dort", "repos", "danse", "tourne", "ordi", "bulles", "guette", "grimpe"], [40, 18, 18, 18, 5, 5, 8, 8, 5, 4])[0]
            if n == "marche": s.lancer(s.aller(max(0, min(s.ecran.width - T, s.x + random.choice((-1, 1)) * random.randint(120, 500)))))
            elif n in ("regarde", "dort", "repos"): s.jouer(n)
            else: s.lancer(s.numero(n))
        s.prevoir(); return False

    # ── La fête : Octet rejoint sa place, puis la scène le dessine avec ses collègues ──
    def feter(s):
        def venir():
            g = max(0, min(s.ecran.width - 840, s.x + T / 2 - 420)); yield from s.aller(g + 420 - T / 2, 5)
            s.fete = Fete(s.anims, s.pal, s.ecran.width, g, s.fin_fete, s.reglages["trois_d"] and (lambda n, i, m: image_3d(n, i, m, s.quatre))); s.zone.queue_draw()
        s.fermer(); s.lancer(venir())
    def fin_fete(s): s.fete = None; s.lancer(s.numero("ordi"))      # les amis sont partis, il travaille encore un peu
    def placer(s): LS.set_margin(s.w, LS.Edge.LEFT, round(s.x)); LS.set_margin(s.w, LS.Edge.BOTTOM, round(s.y))

    # ── Souris ──
    def appui(s, _, e):
        if s.fete: s.fete.arreter(); s.stopper(); s.jouer("repos")      # un clic sur Octet arrête la fête
        elif e.type == Gdk.EventType.BUTTON_PRESS: s.prise = [e.x, e.y, False]
        return True
    def glisse(s, _, e):
        if not s.prise: return True
        dx, dy = e.x - s.prise[0], e.y - s.prise[1]
        if not s.prise[2] and math.hypot(dx, dy) < 8: return True
        if not s.prise[2]: s.prise[2] = True; s.stopper(); s.fermer(); s.jouer("debat")
        s.x = max(0, min(s.ecran.width - T, s.x + dx)); s.y = max(0, min(s.ecran.height - T, s.y - dy)); s.placer(); return True
    def lache(s, *_):
        p, s.prise = s.prise, None
        if p and (p[2] or s.y > 0):       # lâché en l'air : il tombe ; de haut, il se fait mal
            def retomber():
                haut = s.y; s.jouer("tombe"); yield from s.descendre(); s.rentrer()
                if haut > 260: yield from s.numero("chute")
                else: s.jouer("content"); yield 900
            s.lancer(retomber())
        elif p and s.concentre: s.fermer() if s.bulle else s.fin_concentration(False)   # 🎯 1er clic : je range le chrono · 2e clic : on arrête
        elif p: s.fermer() if s.bulle else s.ouvrir()
        return True

    # ── Bulle ──
    def ouvrir(s, page=None):
        s.stopper(); s.rentrer()
        b = s.bulle = Gtk.Window(); b.set_app_paintable(True); b.set_visual(b.get_screen().get_rgba_visual()); b.set_size_request(LB, -1)
        LS.init_for_window(b); LS.set_namespace(b, "octet-bulle"); LS.set_layer(b, LS.Layer.TOP); LS.set_exclusive_zone(b, -1); LS.set_keyboard_mode(b, LS.KeyboardMode.ON_DEMAND)
        LS.set_anchor(b, LS.Edge.LEFT, True); LS.set_anchor(b, LS.Edge.BOTTOM, True)
        g = max(8, min(s.ecran.width - LB - 8, s.x + T / 2 - LB / 2)); LS.set_margin(b, LS.Edge.LEFT, round(g)); LS.set_margin(b, LS.Edge.BOTTOM, round(s.y) + T - 4)
        v = Gtk.Box(orientation=Gtk.Orientation.VERTICAL); s.boite = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=8); s.boite.get_style_context().add_class("bulle")
        p = Gtk.DrawingArea(); p.set_size_request(-1, 14); px = s.x + T / 2 - g
        def pointe(_, c):
            for coul, e in ((s.quatre[0], 0), (s.quatre[1], 4)):
                c.set_source_rgb(*(int(coul[q:q + 2], 16) / 255 for q in (1, 3, 5))); c.move_to(px - 12 + e, -1 if e else 0); c.line_to(px + 12 - e, -1 if e else 0); c.line_to(px, 13 - e * 1.3); c.fill()
        p.connect("draw", pointe); v.pack_start(s.boite, True, True, 0); v.pack_start(p, False, False, 0); b.add(v)
        b.connect("key-press-event", lambda _, e: e.keyval == Gdk.KEY_Escape and (s.fermer() or True)); (page or s.accueil)(); s.calme()
    def fermer(s):
        if s.bulle: s.bulle.destroy(); s.bulle = None; s.tour += 1; s.calme()
    def page(s, titre, retour=True):
        for e in s.boite.get_children(): e.destroy()
        h = Gtk.Box(spacing=8); l = s.texte(titre, "titre"); h.pack_start(l, True, True, 0)
        if retour: h.pack_end(s.bouton("Retour", retour if callable(retour) else s.accueil), False, False, 0)
        s.boite.pack_start(h, False, False, 0); s.montrer()
    def montrer(s):
        if s.bulle: s.bulle.show_all(); s.bulle.resize(LB, 1)
    def texte(s, t, *classes):
        l = Gtk.Label(label=t, xalign=0, wrap=True, max_width_chars=40, selectable=False)
        for k in classes: l.get_style_context().add_class(k)
        return l
    def bouton(s, t, f):
        b = Gtk.Button(); l = Gtk.Label(label=t, xalign=0); b.add(l); b.connect("clicked", lambda *_: f()); return b
    def ajouter(s, e): s.boite.pack_start(e, False, False, 0); return e

    # ── L'accueil : système, réveillé depuis, prochain rappel (maquette « Octet plus utile » validée le 22/12) ──
    def infos(s):
        r = outils.prochain_rappel(s.etat["notes"]); l = [f"🐧 {outils.systeme()}", f"⏰ Réveillé depuis {outils.duree(time.time() - s.reveil)}",
                                                          "📌 Prochain rappel : " + (f"{r['h']} · {r['t']}" if r else "aucun")]
        if s.reglages["commande"]: c, d = outils.commande_du_jour(); l.append(f"📚 Commande du jour : {c} ({d})")
        return s.texte("\n".join(l), "info")
    def accueil(s):
        if s.concentre: return s.chrono()
        s.tour += 1; s.page("Coucou ! On fait quoi ?", False); s.calme(); s.ajouter(s.infos())
        for t, f in (("🎮  Jouer", s.jeux), ("🎬  Fais un truc drôle", s.scenes), ("💬  Discuter", s.discuter), ("🧰  Mes outils  ›", s.outils),
                     ("🎯  Mode concentration", s.concentration), ("⚙️  Réglages  ›", s.reglages_page)): s.ajouter(s.bouton(t, f))
        s.montrer()
    def jeux(s):
        s.page("Choisis un jeu")
        for t, f in JEUX: s.ajouter(s.bouton("▶  " + t if not t[0] in "📟🧩" else t, lambda f=f: (subprocess.Popen(["xdg-open", f], start_new_session=True), s.fermer())))
        s.montrer()

    def scenes(s):
        s.page("On rigole ?"); s.ajouter(s.bouton("🎉  La fête des robots", s.feter))
        for t, n in (("🧗  Grimper", "grimpe"), ("🫣  Se cacher", "guette"), ("💃  Danser", "danse"), ("🌀  Tourner", "tourne"), ("💥  Tomber", "chute"), ("🫧  Faire des bulles", "bulles"), ("💻  Jouer à l'ordinateur", "ordi")): s.ajouter(s.bouton(t, lambda n=n: (s.fermer(), s.lancer(s.numero(n)))))
        s.montrer()

    def outils(s):
        s.page("Mes outils")
        for t, f in (("📝  Mes notes", s.notes), ("🧮  Calculatrice", s.calculatrice), ("📂  Examiner un fichier", s.fichier), ("📁  Mes dossiers", s.dossiers),
                     ("🇬🇧  Traduire", s.traduire), ("📶  Ma connexion", s.connexion), ("🔍  Examiner mon PC", s.examiner)): s.ajouter(s.bouton(t, f))
        s.montrer()
    def champ_(s, aide, entree=None, change=None):
        e = Gtk.Entry(placeholder_text=aide)
        if entree: e.connect("activate", lambda e: entree(e.get_text()))
        if change: e.connect("changed", lambda e: change(e.get_text()))
        return e
    def ligne(s, t, *boutons):
        h = Gtk.Box(spacing=8); h.get_style_context().add_class("ligne"); h.pack_start(s.texte(t), True, True, 0)
        for b in boutons: h.pack_end(b, False, False, 0)
        return h

    # 📝 les notes
    def notes(s):
        s.page("Mes notes", s.outils)
        def ajoute(t):
            if t.strip(): s.etat["notes"].insert(0, outils.nouvelle_note(t)); s.garder(); s.notes(); s.jouer("content"); GLib.timeout_add(1200, s.calme)
        e = s.ajouter(s.champ_("Écris une note… (18h · 18:30 · dans 10 min = un rappel)", ajoute))
        for n in list(s.etat["notes"]):
            x = s.bouton("✕", lambda n=n: (s.etat["notes"].remove(n), s.garder(), s.notes())); x.set_tooltip_text("Effacer la note")
            s.ajouter(s.ligne(n["t"] + (f"   🔔 {n['h']}" if n.get("h") else ""), x))
        if not s.etat["notes"]: s.ajouter(s.texte("Aucune note pour l'instant.", "gris"))
        s.ajouter(s.texte("À l'heure d'un rappel, je viens au milieu de l'écran te le dire.", "gris")); s.montrer(); e.grab_focus()

    # 🧮 la calculatrice
    def calculatrice(s):
        s.page("Calculatrice", s.outils); res = s.texte("= …", "res"); det = s.texte("", "gris")
        def calc(t, entree=False):
            ok, r, d, rate = outils.calculer(t)
            if not t.strip(): res.set_text("= …"); det.set_text(""); return
            res.set_text(("= " + r) if ok else r); det.set_text(d)
            for k, v in (("res", ok), ("alerte", not ok)): (res.get_style_context().add_class if v else res.get_style_context().remove_class)(k)
            if rate and entree: s.jouer("a_bout")
            elif ok and entree: s.jouer("ok"); GLib.timeout_add(1400, s.calme)
        e = s.ajouter(s.champ_("12*3+5 · 20% de 45 · 79 en binaire", lambda t: calc(t, True), calc)); s.ajouter(res); s.ajouter(det)
        s.ajouter(s.texte("Exemples : 3:4 - 10:9 (fractions) · 0b01001111 · 0xFF · 2^10 · 1,5*4", "gris")); s.montrer(); e.grab_focus()

    # 📂 examiner un fichier (choisi, ou glissé sur Octet)
    def fichier(s):
        s.page("Examiner un fichier", s.outils); s.ajouter(s.texte("Glisse un fichier sur moi, ou choisis-le ici. Je lis seulement : je ne change rien et je n'envoie rien."))
        s.ajouter(s.bouton("📂  Choisir un fichier…", s.choisir_fichier)); s.montrer()
    def choisir_fichier(s):
        s.fermer(); d = Gtk.FileChooserDialog(title="Octet · examiner un fichier", action=Gtk.FileChooserAction.OPEN)
        d.add_buttons("Annuler", Gtk.ResponseType.CANCEL, "Examiner", Gtk.ResponseType.OK); d.set_current_folder(os.path.expanduser("~/Téléchargements"))
        r, f = d.run(), d.get_filename(); d.destroy()
        if r == Gtk.ResponseType.OK and f: s.ouvrir(lambda: s.examiner_fichier(f))
    def depose(s, _w, _ctx, _x, _y, data, *_):
        u = (data.get_uris() or [None])[0]
        if not u: return
        try: chemin = GLib.filename_from_uri(u)[0]
        except GLib.Error: return
        if s.bulle: s.examiner_fichier(chemin)
        else: s.ouvrir(lambda: s.examiner_fichier(chemin))
    def examiner_fichier(s, chemin):
        s.page("Examiner un fichier", s.outils); s.ajouter(s.texte(f"Je regarde « {os.path.basename(chemin)} »…")); s.montrer(); s.jouer("travaille"); s.tour += 1; n, t0 = s.tour, time.time()
        def lire():
            try: r = outils.examiner_fichier(chemin)
            except OSError: r = None
            GLib.timeout_add(max(0, int((1.8 - (time.time() - t0)) * 1000)), lambda: (s.fichier_vu(r) if n == s.tour else None, False)[1])
        threading.Thread(target=lire, daemon=True).start()
    def fichier_vu(s, r):
        s.page("Examiner un fichier", s.outils)
        if not r: s.ajouter(s.texte("! Je n'arrive pas à le lire…", "alerte")); s.montrer(); s.jouer("a_bout"); return
        s.ajouter(s.ligne(f"📄 {r['nom']}")); s.ajouter(s.ligne(f"📏 {r['taille']} · type réel : {r['type']}"))
        s.ajouter(s.ligne(f"🔐 droits {r['droits']} ({r['octal']}) · à {r['proprio']}")); s.ajouter(s.texte(r["lecture"], "gris"))
        s.ajouter(s.ligne(f"🕒 modifié le {r['modif']}"))
        s.ajouter(s.texte(f"! L'extension dit « .{r['ext']} » mais c'est : {r['type']}. Méfiance !" if r["ment"] else "✓ Le nom et le contenu sont d'accord.", "alerte" if r["ment"] else "bien"))
        h = s.texte("Empreinte SHA-256\n" + r["sha"], "info"); h.set_selectable(True); h.set_line_wrap_mode(2); s.ajouter(h)
        s.ajouter(s.bouton("📋  Copier l'empreinte", lambda: (subprocess.run(["wl-copy", r["sha"]]), s.jouer("ok"), GLib.timeout_add(1200, s.calme))))
        s.ajouter(s.texte("Compare-la avec celle du site de téléchargement : si c'est la même, le fichier n'a pas été modifié.", "gris"))
        s.montrer(); s.jouer("alerte" if r["ment"] else "ok"); GLib.timeout_add(2500, s.calme)

    # 📁 mes dossiers (comme la commande va)
    def dossiers(s):
        s.page("Mes dossiers", s.outils); tous = outils.dossiers(); liste = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=6)
        def montre(t=""):
            for e in liste.get_children(): e.destroy()
            for d in [d for d in tous if t.lower() in outils.court(d).lower()][:8]: liste.pack_start(s.bouton("📂  " + outils.court(d), lambda d=d: s.dossier(d)), False, False, 0)
            if s.bulle: liste.show_all(); s.bulle.resize(LB, 1)
        e = s.ajouter(s.champ_("Cherche un dossier…", change=montre)); s.ajouter(liste); montre()
        s.ajouter(s.texte("Les dossiers où tu vas le plus souvent (zoxide).", "gris")); s.montrer(); e.grab_focus()
    def dossier(s, d):
        s.page(os.path.basename(d) or d, s.dossiers); s.ajouter(s.texte(outils.court(d), "gris"))
        def lancer(*a): subprocess.Popen(list(a), start_new_session=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); s.fermer()
        cherche = 'f=$(fdfind --type f --hidden --exclude .git | fzf --prompt="🔎 Fichier › " --preview="head -80 -- {}") && nvim -- "$f"'
        for t, f in (("📂  Ouvrir un terminal ici", lambda: lancer("kitty", "--directory", d)), ("📝  Ouvrir dans Neovim", lambda: lancer("kitty", "--directory", d, "nvim", ".")),
                     ("🗂  Ouvrir dans Yazi", lambda: lancer("kitty", "--directory", d, "yazi")), ("🔎  Chercher un fichier dedans", lambda: lancer("kitty", "--directory", d, "zsh", "-ic", cherche)),
                     ("📋  Copier le chemin", lambda: (subprocess.run(["wl-copy", d]), s.jouer("ok"), GLib.timeout_add(1200, s.fermer))), ("🪟  Gestionnaire de fichiers", lambda: lancer("xdg-open", d))):
            s.ajouter(s.bouton(t, f))
        s.montrer()

    # 🇬🇧 traduire (IA locale, rien ne sort du PC)
    def traduire(s):
        s.page("Traduire", s.outils); res = s.texte("Une phrase en français → l'anglais. Une phrase anglaise → le français.", "info"); res.set_selectable(True)
        def go(t):
            if not t.strip(): return
            res.set_text("Je réfléchis…"); s.jouer("travaille"); s.tour += 1; n = s.tour
            def fini(r, ok):
                if n == s.tour: res.set_text(r); s.jouer("ok" if ok else "a_bout"); ok and GLib.timeout_add(1500, s.calme)
                return False
            s.ia("Tu es un traducteur. Si le texte est en français, traduis-le en anglais simple. S'il est en anglais, traduis-le en français. Réponds seulement par la traduction.", t, fini)
        e = s.ajouter(s.champ_("Écris une phrase, puis Entrée", go)); s.ajouter(res); s.montrer(); e.grab_focus()
    def ia(s, consigne, texte, fini):
        corps = json.dumps({"model": MODELE, "stream": False, "messages": [{"role": "system", "content": consigne}, {"role": "user", "content": texte}], "options": {"num_predict": 200, "temperature": .2}}).encode()
        def parler():
            try:
                with urllib.request.urlopen(urllib.request.Request(OLLAMA, corps, {"Content-Type": "application/json"}), timeout=120) as r: t = json.load(r)["message"]["content"].strip()
                GLib.idle_add(fini, t or "Je n'ai rien trouvé.", bool(t))
            except (OSError, ValueError, KeyError): GLib.idle_add(fini, "Mon cerveau ne répond pas. Vérifie qu'Ollama est lancé.", False)
        threading.Thread(target=parler, daemon=True).start()

    # 📶 ma connexion : il lève son antenne
    def connexion(s):
        s.page("Ma connexion", s.outils); s.ajouter(s.texte("Je lève mon antenne…")); s.montrer(); s.jouer("reseau", "repos"); s.tour += 1; n, t0 = s.tour, time.time()
        def tester():
            r = outils.connexion(); attente = max(0, s.duree("reseau") / 1000 - (time.time() - t0))
            GLib.timeout_add(int(attente * 1000), lambda: (s.connexion_vue(r) if n == s.tour else None, False)[1])
        threading.Thread(target=tester, daemon=True).start()
    def connexion_vue(s, r):
        rate = not r[0][0]; s.page("Rien… même avec l'antenne levée." if rate else "Ma connexion", s.outils)
        for ok, t in r: s.ajouter(s.texte(("✓  " if ok else "!  ") + t, "bien" if ok else "alerte"))
        if rate: s.ajouter(s.texte("Vérifie le câble ou le Wi-Fi.", "gris"))
        s.ajouter(s.bouton("🔁  Recommencer", s.connexion)); s.montrer(); s.jouer("a_bout" if rate else "content"); rate or GLib.timeout_add(1500, s.calme)

    # 🔍 examiner mon PC : il travaille avec son café
    def examiner(s):
        s.page("Je regarde ton PC…", s.outils); s.ajouter(s.texte("Je lis seulement, je ne change rien.")); s.montrer(); s.jouer("travaille"); s.tour += 1; n = s.tour
        def lire():
            r = examen.tout(); GLib.timeout_add(1500, lambda: (s.resultat(r) if n == s.tour else None, False)[1])
        threading.Thread(target=lire, daemon=True).start()
    def resultat(s, r):
        s.rapport = r; pb = [x for x in r if not x[0]]; s.page("Tout va bien !" if not pb else f"{len(pb)} point{'s' * (len(pb) > 1)} à voir", s.outils)
        for ok, t, conseil in r:
            s.ajouter(s.texte(("✓  " if ok else "!  ") + t, "bien" if ok else "alerte"))
            if not ok: s.ajouter(s.texte("     " + conseil))
        s.montrer(); s.jouer("a_bout", "alerte") if pb else s.jouer("ok")

    # 🎯 le mode concentration
    def concentration(s):
        s.page("Mode concentration"); choix = {}
        for k, t, on in (("notif", "🔕  Couper les notifications", True), ("barre", "🙈  Cacher la Waybar", False), ("calme", "🤫  Octet reste à son bureau", True)):
            h = Gtk.Box(spacing=10); w = Gtk.Switch(active=on, valign=Gtk.Align.CENTER); choix[k] = w; h.pack_start(s.texte(t), True, True, 0); h.pack_end(w, False, False, 0); s.ajouter(h)
        for m, t in ((25, "▶  25 minutes"), (45, "▶  45 minutes"), (60, "▶  1 heure")): s.ajouter(s.bouton(t, lambda m=m: s.concentrer(m, {k: w.get_active() for k, w in choix.items()})))
        s.montrer()
    def concentrer(s, minutes, choix):
        c = s.concentre = {"fin": time.time() + minutes * 60, "minutes": minutes, "calme": choix["calme"], "notif": False, "barre": False, "cafe": time.time() + 600}
        if choix["notif"] and outils.cmd("swaync-client", "-D") == "false": subprocess.run(["swaync-client", "-dn"], capture_output=True); c["notif"] = True
        if choix["barre"]: subprocess.run(["pkill", "-USR1", "-x", "waybar"]); c["barre"] = True
        s.stopper(); s.jouer("travaille"); s.chrono(); GLib.timeout_add(1000, s.tic)
    def chrono(s):
        c = s.concentre; s.page("Concentration", False); s.horloge_c = s.texte("", "grand"); s.ajouter(s.horloge_c); s.tic(False)
        s.ajouter(s.texte(("Notifications coupées. " if c["notif"] else "") + "Je travaille avec toi, sans bruit.", "gris"))
        s.ajouter(s.texte("Clic sur moi : je range le chrono et je continue.\n2ᵉ clic sur moi : on arrête.", "gris"))
        s.ajouter(s.bouton("🙈  Ranger le chrono", s.fermer))
        s.ajouter(s.bouton("■  Arrêter", lambda: s.fin_concentration(False))); s.montrer()
    def tic(s, encore=True):
        c = s.concentre
        if not c: return False
        r = max(0, c["fin"] - time.time())
        if s.bulle and getattr(s, "horloge_c", None):
            try: s.horloge_c.set_text(f"{int(r // 60)}:{int(r % 60):02d}")
            except Exception: pass
        if r <= 0 and encore: s.fin_concentration(True); return False
        if encore and time.time() > c["cafe"] and s.nom == "travaille":      # ☕ 10 min de travail : il souffle et boit son café
            c["cafe"] = time.time() + 600; s.jouer("pause_cafe", "travaille")
        return encore
    def fin_concentration(s, fini):
        c, s.concentre = s.concentre, None
        if not c: return
        if c["notif"]: subprocess.run(["swaync-client", "-df"], capture_output=True)
        if c["barre"]: subprocess.run(["pkill", "-USR1", "-x", "waybar"])
        if fini:
            def bravo(): s.page("Bravo !", False); s.ajouter(s.texte(f"{c['minutes']} minutes de concentration. Fais une petite pause !")); s.ajouter(s.bouton("Merci Octet", s.fermer)); s.montrer()
            s.fermer(); s.ouvrir(bravo); s.jouer("content"); GLib.timeout_add(2500, s.calme)
        else: s.accueil(); s.jouer("repos")

    # ⚙️ les réglages
    def reglages_page(s):
        s.page("Réglages")
        for k, t in (("sante", "💧  Pauses santé (toutes les heures)"), ("batterie", "🔋  Fatigué quand la batterie est basse"), ("commande", "📚  Une commande Linux par jour"), ("trois_d", "🧊  Octet en 3D"), ("musique", "🎵  Danser quand la musique joue")):
            h = Gtk.Box(spacing=10); w = Gtk.Switch(active=s.reglages[k], valign=Gtk.Align.CENTER)
            w.connect("notify::active", lambda w, _, k=k: (s.reglages.__setitem__(k, w.get_active()), s.garder(), s.images.clear(), s.zone.queue_draw())); h.pack_start(s.texte(t), True, True, 0); h.pack_end(w, False, False, 0); s.ajouter(h)
        s.ajouter(s.bouton("🎨  Changer mes couleurs", s.couleurs)); s.montrer()
    def couleurs(s):
        s.page("Mes couleurs", s.reglages_page); g = Gtk.Grid(column_spacing=8, row_spacing=8, column_homogeneous=True); noms = [*PALETTES, "Cava"]
        def choisir(n): s.etat["palette"] = n; s.colorer(); s.garder(); s.couleurs()
        for i, n in enumerate(noms):
            b = s.bouton(n, lambda n=n: choisir(n)); g.attach(b, i % 3, i // 3, 1, 1)
            if n == s.etat["palette"]: b.get_style_context().add_class("choisi")
        s.ajouter(g); s.montrer()

    # ── Ce qu'il surveille toutes les 15 s : rappels, pause santé, batterie ──
    def surveiller(s):
        for n in outils.rappels_dus(s.etat["notes"]): n["fait"] = str(date.today()); s.garder(); s.rappeler(n); break
        else:
            if s.reglages["sante"] and not s.concentre and not s.bulle and not s.prise and not s.fete and time.time() - s.pause > 3600: s.pause = time.time(); s.pause_sante()
            # 🎵 (25/12) la musique démarre : il danse dans les 15 s, et continue tant qu'elle joue
            elif s.reglages["musique"] and not s.concentre and not s.bulle and not s.acte and not s.prise and not s.fete and outils.musique(): s.lancer(s.numero("danse"))
        return True
    def rappeler(s, n):
        if s.fete: s.fete.arreter(); s.fete = None
        s.fermer()
        def venir():
            yield from s.aller((s.ecran.width - T) / 2, 5); s.jouer("alerte")
            def page():
                s.page("🔔 Rappel", False); s.ajouter(s.texte(n["t"], "titre")); s.ajouter(s.texte(f"C'est l'heure : {n['h']}", "gris"))
                s.ajouter(s.bouton("✓  C'est fait (effacer la note)", lambda: (n in s.etat["notes"] and s.etat["notes"].remove(n), s.garder(), s.fermer())))
                s.ajouter(s.bouton("OK, garder la note", s.fermer)); s.montrer()
            s.ouvrir(page); s.jouer("alerte"); yield 4000
        s.lancer(venir())
    def pause_sante(s):
        def page():
            s.page("💧 Pause !", False); s.ajouter(s.texte(random.choice(("Bois un verre d'eau.", "Lève-toi et étire-toi 1 minute.", "Regarde au loin 20 secondes : tes yeux te diront merci."))))
            s.ajouter(s.bouton("C'est fait !", lambda: (s.fermer(), s.jouer("content")))); s.montrer()
        s.ouvrir(page); s.jouer("salut", "repos"); n = s.tour
        GLib.timeout_add_seconds(30, lambda: (n == s.tour and s.fermer(), False)[1])

    # ── Discussion avec l'IA locale ──
    def discuter(s):
        s.page("On discute ?"); d = s.defile = Gtk.ScrolledWindow(); d.set_policy(Gtk.PolicyType.NEVER, Gtk.PolicyType.AUTOMATIC); d.set_min_content_height(190); d.set_max_content_height(190)
        s.messages = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=8); d.add(s.messages); s.ajouter(d)
        if not s.fil: s.messages.pack_start(s.texte("Pose-moi une question !"), False, False, 0)
        for m in s.fil: s.messages.pack_start(s.texte(m["content"], *(["moi"] if m["role"] == "user" else [])), False, False, 0)
        s.champ = Gtk.Entry(placeholder_text="Écris ici, puis Entrée"); s.champ.connect("activate", lambda e: s.envoyer(e.get_text())); s.ajouter(s.champ); s.montrer(); s.champ.grab_focus(); s.enbas()
    def enbas(s): GLib.timeout_add(60, lambda: (s.bulle and s.defile.get_vadjustment().set_value(1e6), False)[1])
    def envoyer(s, q):
        q = q.strip()
        if not q or not s.champ.get_sensitive(): return
        s.champ.set_text(""); s.champ.set_sensitive(False); s.fil = (s.fil + [{"role": "user", "content": q}])[-12:]
        rep = s.texte("Je réfléchis…"); s.messages.pack_start(s.texte(q, "moi"), False, False, 0); s.messages.pack_start(rep, False, False, 0); s.montrer(); s.enbas(); s.jouer("branche"); n = s.tour
        consigne = CONSIGNE + ("" if not s.rapport else " Dernier examen du PC : " + " ; ".join(("OK " if o else "PROBLÈME ") + t for o, t, _ in s.rapport) + ".")
        corps = json.dumps({"model": MODELE, "stream": True, "messages": [{"role": "system", "content": consigne}, *s.fil], "options": {"num_predict": 220, "temperature": .7}}).encode()
        def affiche(t):
            if n == s.tour: rep.set_text(t); s.enbas()
            return False
        def fini(t, ok):
            if ok: s.fil.append({"role": "assistant", "content": t})
            elif s.fil: s.fil.pop()
            if n == s.tour: rep.set_text(t); s.champ.set_sensitive(True); s.champ.grab_focus(); s.enbas(); s.jouer("content" if ok else "alerte"); GLib.timeout_add(1300, s.calme)
            return False
        def parler():
            t = ""
            try:
                with urllib.request.urlopen(urllib.request.Request(OLLAMA, corps, {"Content-Type": "application/json"}), timeout=120) as r:
                    for li in r:
                        if n != s.tour: break            # bulle fermée : on arrête l'IA
                        t += json.loads(li).get("message", {}).get("content", ""); GLib.idle_add(affiche, t)
                GLib.idle_add(fini, t.strip() or "Je n'ai rien trouvé à dire.", bool(t.strip()))
            except (OSError, ValueError): GLib.idle_add(fini, "Mon cerveau ne répond pas. Vérifie qu'Ollama est lancé.", False)
        threading.Thread(target=parler, daemon=True).start()

    def garder(s):
        s.etat["x"] = round(s.x); os.makedirs(os.path.dirname(SAUVE), exist_ok=True); tmp = SAUVE + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f: json.dump(s.etat, f, ensure_ascii=False)
        os.replace(tmp, SAUVE)
    def quitter(s, *_): s.garder(); Gtk.main_quit(); return False

def essai(o, d):
    """Parcourt toutes les pages et les photographie."""
    def photo(n):
        x = max(0, min(o.ecran.width - LB - 8, int(o.x + T / 2 - LB / 2)) - 12); subprocess.run(["grim", "-g", f"{x},{o.ecran.height - 530} {LB + 24}x530", f"{d}/{n}.png"])
    def entree(t):
        e = next(w for w in o.boite.get_children() if isinstance(w, Gtk.Entry)); e.set_text(t); e.emit("activate")
    def enchainer():
        yield 700; o.ouvrir(); yield 700; photo("1-menu"); o.outils(); yield 400; photo("2-outils")
        o.notes(); yield 300; entree("Note de test à 18h"); yield 500; photo("3-notes")
        o.calculatrice(); yield 300; entree("79 en binaire"); yield 500; photo("4-calcul"); entree("10/0"); yield 1500; photo("4b-a-bout")
        o.examiner_fichier(os.path.join(ICI, "outils.py")); yield 900; photo("5a-travaille"); yield 2000; photo("5-fichier")
        o.connexion(); yield 1800; photo("6a-antenne"); yield 3500; photo("6-connexion")
        o.dossiers(); yield 400; photo("7-dossiers"); o.reglages_page(); yield 400; photo("8-reglages"); o.concentration(); yield 400; photo("9-concentration")
        o.examiner()
        while o.nom == "travaille": yield 200
        yield 1500; photo("10-examen")
        o.etat["notes"] = [n for n in o.etat["notes"] if n["t"] != "Note de test"]; o.fermer(); yield 300; o.quitter()
    g = enchainer()
    def suite():
        try: GLib.timeout_add(next(g), suite)
        except StopIteration: pass
        return False
    suite()

if __name__ == "__main__":
    if sys.argv[1:2] != ["--test"] and os.isatty(1) and not os.environ.get("OCTET_DETACHE"):   # tapé dans un terminal : il part en fond et rend la main
        v = open(os.path.join(GLib.get_user_runtime_dir(), "octet.verrou"), "a+")
        try: fcntl.flock(v, fcntl.LOCK_EX | fcntl.LOCK_NB); fcntl.flock(v, fcntl.LOCK_UN); deja = False
        except OSError: deja = True
        v.close()
        subprocess.Popen([sys.executable, os.path.realpath(__file__), *sys.argv[1:]], env={**os.environ, "OCTET_DETACHE": "1"}, start_new_session=True,
                         stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print("👋 Octet va se ranger." if deja else "🐾 Octet arrive sur ton bureau (retape « octet » pour le ranger)."); sys.exit()
    verrou = open(os.path.join(GLib.get_user_runtime_dir(), "octet.verrou"), "a+")
    try: fcntl.flock(verrou, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:      # déjà ouvert : on le range
        verrou.seek(0); os.kill(int(verrou.read()), signal.SIGTERM); sys.exit()
    verrou.truncate(0); verrou.write(str(os.getpid())); verrou.flush()
    o = Octet(); GLib.unix_signal_add(GLib.PRIORITY_DEFAULT, signal.SIGTERM, o.quitter)
    if sys.argv[1:2] == ["--test"]: essai(o, sys.argv[2])
    Gtk.main()
