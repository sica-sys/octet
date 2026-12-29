#!/usr/bin/env python3
"""Terminal Quest : apprends les commandes Linux en jouant, avec Octet comme guide.
Se lance avec la commande tquest. Tout se passe dans un faux Linux : ton vrai disque n'est jamais touché."""
import os, sys, json, time, select, termios, tty, signal, shutil, re, datetime, textwrap, subprocess

ICI = os.path.dirname(os.path.realpath(__file__))
sys.path.insert(0, ICI)
from monde import Monde
from missions import CARNET, SYNTAXE, EXEMPLE, DETAIL, LIRE, CONSEILS, ECRIRE_MISSION, CHAPITRES, DEFIS, SAC, DOSSIERS_CAMILLE, MISSION_CODE, monde_camille
from titre import NEON_T, NEON_Q, PETIT

SAUVE = os.environ.get("TQUEST_SAUVE") or os.path.expanduser("~/.local/share/octet/terminal-quest.json")
COMPAGNON = os.path.expanduser("~/.local/share/octet/sauvegarde.json")
DONNEES = os.path.join(ICI, "..", "compagnon", "octet-donnees.js")
VERSION = "1.0"


# ---------------------------------------------------------------- couleurs
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def teinte(h, f):
    return tuple(round(v + ((255 if f > 0 else 0) - v) * abs(f)) for v in (rgb(h) if isinstance(h, str) else h))
def melange(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))

def couleurs_cava():
    try: c = re.findall(r"^gradient_color_\d\s*=\s*'(#[0-9a-fA-F]{6})'", open(os.path.expanduser("~/.config/cava/config")).read(), re.M)
    except OSError: c = []
    return c if len(c) >= 4 else ["#134145", "#1e636a", "#29868e", "#33a8b3", "#49bfca", "#6bcbd4", "#8dd7de", "#afe3e8"]

CAVA = [rgb(c) for c in couleurs_cava()]
CLAIR, MOYEN, FONCE, NUIT = CAVA[-1], CAVA[len(CAVA) // 2], CAVA[2], CAVA[0]
TEXTE, GRIS, BLANC, ROSE, ROUGE, VERT = (208, 209, 212), (150, 152, 158), (255, 255, 255), (201, 133, 164), (240, 110, 110), (120, 220, 150)


# ---------------------------------------------------------------- Octet (mêmes dessins que le compagnon)
def charge_octet():
    try:
        s = open(DONNEES, encoding="utf-8").read()
        return json.loads(s[s.index("{"):s.rindex("}") + 1])
    except (OSError, ValueError):
        return None

OCTET = charge_octet()
PALETTES = list(OCTET["palettes"]) + ["Cava"] if OCTET else []

def palette_octet(nom):
    if nom == "compagnon":
        try: nom = json.load(open(COMPAGNON)).get("palette", "Minitel")
        except (OSError, ValueError): nom = "Minitel"
    if nom == "Cava":
        c = couleurs_cava(); quatre = (c[-2], teinte(c[0], -.45), "#ffffff", c[len(c) // 2])
    else:
        quatre = OCTET["palettes"].get(nom, OCTET["palettes"]["Minitel"])
    co, e, y, a = quatre
    return [None, teinte(co, -.8), teinte(co, .38), teinte(co, 0), teinte(co, -.22), (255, 255, 255), teinte(e, 0),
            teinte(e, .14), teinte(y, 0), (255, 255, 255), (255, 127, 159), teinte(a, 0), teinte(a, -.28), (223, 230, 234), (139, 152, 165)]

def sprite(grille, pal):
    """64×64 pixels → 28 colonnes × 14 lignes de demi-blocs ▀."""
    px = lambda x, y: pal[int(grille[y * 64 + x], 16)] if y < 64 else None
    lignes = []
    for y in range(8, 64, 4):
        l = []
        for x in range(6, 62, 2):
            h, b = px(x, y), px(x, y + 2)
            if h and b: l.append(("▀", (h, b, False)))
            elif h: l.append(("▀", (h, None, False)))
            elif b: l.append(("▄", (b, None, False)))
            else: l.append((" ", None))
        lignes.append(l)
    return lignes


# ---------------------------------------------------------------- l'écran (un tableau de cases)
class Ecran:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.c = [[(" ", None)] * w for _ in range(h)]

    def ecrit(s, y, x, txt, st=None, maxw=None):
        if not 0 <= y < s.h: return x
        for i, ch in enumerate(txt):
            if maxw is not None and i >= maxw: break
            if 0 <= x + i < s.w: s.c[y][x + i] = (ch, st)
        return x + min(len(txt), maxw if maxw is not None else len(txt))

    def boite(s, y, x, h, w, coul, titre=None, coul_titre=None, epais=False):
        st = (coul, None, epais)
        hg, hd, bg, bd, hz, vt = ("┏", "┓", "┗", "┛", "━", "┃") if epais else ("╭", "╮", "╰", "╯", "─", "│")
        s.ecrit(y, x, hg + hz * (w - 2) + hd, st)
        for j in range(1, h - 1):
            s.ecrit(y + j, x, vt, st); s.ecrit(y + j, x + w - 1, vt, st)
        s.ecrit(y + h - 1, x, bg + hz * (w - 2) + bd, st)
        if titre: s.ecrit(y, x + 2, f" {titre} ", (coul_titre or CLAIR, None, True))

    def colle(s, y, x, lignes):
        for j, l in enumerate(lignes):
            for i, (ch, st) in enumerate(l):
                if ch != " " and 0 <= y + j < s.h and 0 <= x + i < s.w: s.c[y + j][x + i] = (ch, st)

    def rendu(s):
        out, avant = ["\033[?2026h\033[H"], "x"
        for y, ligne in enumerate(s.c):
            out.append(f"\033[{y + 1};1H")
            for ch, st in ligne:
                if st != avant:
                    sgr = "0"
                    if st:
                        fg, bg, gras = st
                        if gras: sgr += ";1"
                        if fg: sgr += ";38;2;%d;%d;%d" % fg
                        if bg: sgr += ";48;2;%d;%d;%d" % bg
                    out.append(f"\033[{sgr}m"); avant = st
                out.append(ch)
        out.append("\033[0m\033[?2026l")
        return "".join(out)


def coupe(texte, w):
    res = []
    for par in texte.split("\n"):
        res += textwrap.wrap(par, max(w, 8)) or [""]
    return res


# ---------------------------------------------------------------- le jeu
class Jeu:
    MENU = [("c", "Continuer"), ("n", "Nouvelle partie"), ("h", "Chapitres"), ("d", "Défi du jour"), ("f", "Les dossiers de Camille"),
            ("k", "Mon carnet de commandes"), ("r", "Réglages"), ("q", "Quitter")]

    def __init__(s):
        s.sauve = s.lire()
        s.vue, s.choix, s.fin_demandee = "accueil", 0, False
        s.confirm = None            # (question, action) quand on attend o/n
        s.t0 = time.time()
        s.anim, s.anim_t0, s.anim_suivante = "repos", time.time(), None
        s.cache = {}
        s.pal = palette_octet(s.sauve["palette"]) if OCTET else None
        s.monde, s.camille, s.dossier = None, False, None

    # ----- sauvegarde
    def lire(s):
        d = {"avance": [0] * len(CHAPITRES), "carnet": [], "jours": [], "defi": "", "tape": True, "palette": "compagnon", "chapitre": 0, "camille": []}
        try: d.update(json.load(open(SAUVE)))
        except (OSError, ValueError): pass
        d["avance"] = (d["avance"] + [0] * len(CHAPITRES))[:len(CHAPITRES)]
        return d

    def ecrire(s):
        os.makedirs(os.path.dirname(SAUVE), exist_ok=True)
        tmp = SAUVE + ".tmp"
        json.dump(s.sauve, open(tmp, "w"), ensure_ascii=False, indent=1)
        os.replace(tmp, SAUVE)

    def aujourdhui(s): return datetime.date.today().isoformat()

    def serie(s):
        jours = set(s.sauve["jours"]); d = datetime.date.today(); n = 0
        if d.isoformat() not in jours: d -= datetime.timedelta(days=1)
        while d.isoformat() in jours: n += 1; d -= datetime.timedelta(days=1)
        return n

    def ouvert(s, k): return k == 0 or s.sauve["avance"][k - 1] >= len(CHAPITRES[k - 1]["missions"])
    def fini(s, k): return s.sauve["avance"][k] >= len(CHAPITRES[k]["missions"])

    def suivant(s):
        """Le chapitre et la mission où reprendre."""
        for k in range(len(CHAPITRES)):
            if not s.fini(k): return k, s.sauve["avance"][k]
        return None

    # ----- Octet animé
    def octet_cases(s):
        if not OCTET: return None
        a = OCTET["anims"].get(s.anim) or OCTET["anims"]["repos"]
        t = (time.time() - s.anim_t0) * 1000
        total = sum(i["ms"] for i in a["images"])
        if not a.get("boucle") and t >= total:
            s.anim, s.anim_t0 = s.anim_suivante or "repos", time.time(); s.anim_suivante = None
            return s.octet_cases()
        t %= total; k = 0
        for k, im in enumerate(a["images"]):
            if t < im["ms"]: break
            t -= im["ms"]
        cle = (s.anim, k, s.sauve["palette"])
        if cle not in s.cache: s.cache[cle] = sprite(a["images"][k]["g"], s.pal)
        if s.anim == "repos" and time.time() - s.anim_t0 > 4.5: s.joue("cligne")
        return s.cache[cle]

    def joue(s, nom, ensuite="repos"):
        if OCTET and nom in OCTET["anims"]:
            s.anim, s.anim_t0, s.anim_suivante = nom, time.time(), ensuite

    def dit(s, texte, anim=None):
        s.parole, s.parole_t0 = texte, time.time()
        if anim: s.joue(anim)

    def parole_visible(s):
        if not s.sauve["tape"]: return s.parole
        return s.parole[:int((time.time() - s.parole_t0) * 70)]

    # ----- lancer une mission
    def lance(s, k, i=0):
        s.ch, s.defi, s.camille = k, None, False
        c = CHAPITRES[k]
        s.monde = Monde(c["arbre"], hote=c["hote"], reseau=c.get("reseau"))
        s.missions, s.mi = c["missions"], i
        s.sauve["chapitre"] = k; s.ecrire()
        s.entre_jeu()

    def lance_defi(s):
        n = datetime.date.today().toordinal() % len(DEFIS)
        s.ch, s.defi, s.camille = None, n, False
        s.monde = Monde(SAC, hote="defi")
        s.missions, s.mi = [DEFIS[n]], 0
        s.entre_jeu()

    # les dossiers de Camille : d'abord le cadenas (deverrouille CODE), puis la mission du dossier ouvert
    def lance_camille(s):
        s.ch, s.defi, s.camille = None, None, True
        s.monde = monde_camille(s.sauve["camille"])
        s.missions, s.mi = [MISSION_CODE], 0
        s.entre_jeu()

    def entre_jeu(s):
        s.vue, s.log, s.saisie, s.curseur, s.histo, s.hi, s.reussi, s.defile = "jeu", [], "", 0, [], 0, False, 0
        s.debut_mission()

    def debut_mission(s):
        m = s.missions[s.mi]
        s.monde.journal, s.monde.reponse = [], None
        s.log.append(("titre", f"── Mission {s.mi + 1} : {m['titre']} ──"))
        s.dit(m["octet"], "regarde")

    # ----- une commande tapée
    def valide(s):
        ligne = s.saisie.strip()
        user, chemin = s.monde.invite()
        if s.reussi:
            s.saisie, s.curseur = "", 0
            s.mission_suivante(); return
        s.log.append(("invite", (user, chemin, s.saisie)))
        s.saisie, s.curseur, s.defile = "", 0, 0
        if not ligne: return
        if not s.histo or s.histo[-1] != ligne: s.histo.append(ligne)
        s.hi = len(s.histo)
        mot = ligne.split()[0]
        m = s.missions[s.mi]
        if mot in ("menu", "quitter", "quit"): s.vue = "accueil"; s.joue("repos"); return
        if mot == "clear": s.log = []; return
        if mot == "indice": s.dit(m["indice"], "examine"); s.log.append(("octet", "Indice : " + m["indice"])); return
        if mot in ("aide", "help"):
            cmds = sorted(n[2:] for n in dir(Monde) if n.startswith("c_"))
            s.log.append(("info", "Commandes du jeu : " + "  ".join(cmds)))
            s.log.append(("info", "Spéciales : aide  indice  clear  menu  reponse   ·   Tab complète les noms, ↑ ↓ rappellent les commandes"))
            return
        sortie = s.monde.executer(ligne)
        for l in sortie:
            erreur = any(x in l for x in ("introuvable", "Aucun fichier", "Permission", "non permise", "incorrect", "usage:", "N'est pas", "est un dossier"))
            s.log.append(("err" if erreur else "sortie", l))
        if sortie and "introuvable" in sortie[-1]: s.dit(f"Je ne connais pas « {mot} ». Tape aide pour la liste, ou indice si tu bloques.", "regarde")
        if m["test"](s.monde): s.gagne(m)
        else:   # presque : Octet dit ce qui manque
            conseil = next((c for motif, c in CONSEILS.get(m["titre"], []) if re.search(motif, ligne)), None)
            if conseil: s.dit(conseil, "examine")

    def gagne(s, m):
        s.reussi = True
        for c in m["apprend"]:
            if c not in s.sauve["carnet"]: s.sauve["carnet"].append(c)
        if s.aujourdhui() not in s.sauve["jours"]: s.sauve["jours"].append(s.aujourdhui())
        if s.camille:
            if s.monde.ouvert and s.monde.ouvert not in s.sauve["camille"] and s.mi > 0: s.sauve["camille"].append(s.monde.ouvert)
        elif s.defi is not None: s.sauve["defi"] = s.aujourdhui()
        else: s.sauve["avance"][s.ch] = max(s.sauve["avance"][s.ch], s.mi + 1)
        s.ecrire()
        s.log.append(("ok", "✓ Mission réussie !  " + m["bravo"]))
        expl = [(c, CARNET[c][0], EXEMPLE.get(c) or CARNET[c][1]) for c in m["apprend"] if c in CARNET]
        if expl: s.log.append(("carre", ("Ce que tu viens de faire", expl)))
        s.log.append(("info", "Appuie sur Entrée pour continuer."))
        s.dit(m["bravo"], "content")

    def mission_suivante(s):
        s.reussi = False
        if s.camille and s.mi == 0:
            s.dossier = next(d for d in DOSSIERS_CAMILLE if d["code"] == s.monde.ouvert)
            s.missions = [MISSION_CODE, s.dossier["mission"]]
        if s.mi + 1 < len(s.missions):
            s.mi += 1; s.debut_mission()
        else:
            s.vue = "fin"; s.joue("content")

    # ----- complétion avec Tab
    def complete(s):
        avant = s.saisie[:s.curseur]
        mots = avant.split(" ")
        dernier = mots[-1]
        if len(mots) == 1:
            noms = sorted({n[2:] for n in dir(Monde) if n.startswith("c_")} | {"aide", "indice", "menu", "clear", "reponse"})
            cand = [n for n in noms if n.startswith(dernier)]; base = ""; dossier = None
        else:
            dirp, _, pre = dernier.rpartition("/")
            dossier = s.monde.trouve(dirp + "/" if dirp else ".") if not dernier.startswith("/") or dirp else s.monde.trouve("/")
            if not dossier or dossier["type"] != "d": return
            cand = sorted(k + ("/" if v["type"] == "d" else "") for k, v in dossier["enfants"].items()
                          if k.startswith(pre) and (pre.startswith(".") or not k.startswith(".")))
            base = dirp + "/" if dirp or dernier.startswith("/") else ""; dernier = pre
        if not cand: return
        commun = os.path.commonprefix(cand)
        if len(cand) == 1: commun = cand[0] + ("" if cand[0].endswith("/") else " ")
        if len(commun) > len(dernier):
            ajout = (base + commun)[len(base + dernier):]
            s.saisie = avant + ajout + s.saisie[s.curseur:]; s.curseur += len(ajout)
        elif len(cand) > 1:
            u, c = s.monde.invite(); s.log.append(("invite", (u, c, s.saisie))); s.log.append(("sortie", "  ".join(cand)))

    # ----- clavier
    def touche(s, k):
        if s.confirm:
            q, action = s.confirm; s.confirm = None
            if k in ("o", "O", "y"): action()
            return
        getattr(s, "t_" + s.vue)(k)

    def t_accueil(s, k):
        items = s.items_menu()
        if k in ("UP", "k_up"): s.choix = (s.choix - 1) % len(items)
        elif k == "DOWN": s.choix = (s.choix + 1) % len(items)
        elif k == "ENTER": s.action(items[s.choix][0])
        elif k == "ESC": s.choix = len(items) - 1
        else:
            for i, (t, _) in enumerate(items):
                if k == t: s.choix = i; s.action(t)

    def items_menu(s): return [it for it in s.MENU if it[0] != "c" or s.suivant()]

    def action(s, t):
        if t == "c":
            p = s.suivant()
            if p: s.lance(*p)
        elif t == "n":
            if any(s.sauve["avance"]):
                def efface():
                    s.sauve["avance"] = [0] * len(CHAPITRES); s.ecrire(); s.lance(0)
                s.confirm = ("Recommencer depuis le début ? Ta progression sera effacée (ton carnet reste). o / n", efface)
            else: s.lance(0)
        elif t == "h": s.vue, s.choix_ch = "chapitres", s.sauve.get("chapitre", 0)
        elif t == "d": s.lance_defi()
        elif t == "f": s.lance_camille()
        elif t == "k": s.vue, s.defile = "carnet", 0
        elif t == "r": s.vue, s.choix_r = "reglages", 0
        elif t == "q": s.fin_demandee = True

    def t_chapitres(s, k):
        if k == "UP": s.choix_ch = (s.choix_ch - 1) % len(CHAPITRES)
        elif k == "DOWN": s.choix_ch = (s.choix_ch + 1) % len(CHAPITRES)
        elif k in ("ESC", "q"): s.vue = "accueil"
        elif k == "ENTER" and s.ouvert(s.choix_ch):
            k2 = s.choix_ch; s.lance(k2, 0 if s.fini(k2) else s.sauve["avance"][k2])
        elif k in "1234" and len(k) == 1 and int(k) <= len(CHAPITRES): s.choix_ch = int(k) - 1

    def t_carnet(s, k):
        if k == "UP": s.defile = max(0, s.defile - 1)
        elif k == "DOWN": s.defile += 1
        elif k in ("ESC", "q", "ENTER"): s.vue = "accueil"

    def t_reglages(s, k):
        n = 3
        if k == "UP": s.choix_r = (s.choix_r - 1) % n
        elif k == "DOWN": s.choix_r = (s.choix_r + 1) % n
        elif k in ("ESC", "q"): s.vue = "accueil"
        elif k in ("ENTER", "RIGHT", "LEFT", " "):
            if s.choix_r == 0 and OCTET:
                liste = ["compagnon"] + PALETTES
                i = liste.index(s.sauve["palette"]) if s.sauve["palette"] in liste else 0
                s.sauve["palette"] = liste[(i + (-1 if k == "LEFT" else 1)) % len(liste)]
                s.pal = palette_octet(s.sauve["palette"]); s.cache = {}
            elif s.choix_r == 1: s.sauve["tape"] = not s.sauve["tape"]
            elif s.choix_r == 2 and k == "ENTER":
                def efface():
                    garde = s.sauve["palette"], s.sauve["tape"]
                    s.sauve = s.lire(); s.sauve.update({"avance": [0] * len(CHAPITRES), "carnet": [], "jours": [], "defi": ""})
                    s.sauve["palette"], s.sauve["tape"] = garde
                s.confirm = ("Tout effacer (progression, carnet, série de jours) ? o / n", efface)
            s.ecrire()

    def t_fin(s, k):
        if k == "ENTER":
            if s.camille: s.lance_camille()
            elif s.defi is None and s.ch + 1 < len(CHAPITRES): s.lance(s.ch + 1)
            else: s.vue = "accueil"
        elif k in ("ESC", "q"): s.vue = "accueil"

    def t_jeu(s, k):
        if k == "ESC": s.vue = "accueil"; return
        if k == "ENTER": s.valide()
        elif k == "BACKSPACE":
            if s.curseur: s.saisie = s.saisie[:s.curseur - 1] + s.saisie[s.curseur:]; s.curseur -= 1
        elif k == "DELETE": s.saisie = s.saisie[:s.curseur] + s.saisie[s.curseur + 1:]
        elif k == "LEFT": s.curseur = max(0, s.curseur - 1)
        elif k == "RIGHT": s.curseur = min(len(s.saisie), s.curseur + 1)
        elif k == "HOME": s.curseur = 0
        elif k == "END": s.curseur = len(s.saisie)
        elif k == "UP" and s.histo: s.hi = max(0, s.hi - 1); s.saisie = s.histo[s.hi]; s.curseur = len(s.saisie)
        elif k == "DOWN" and s.histo:
            s.hi = min(len(s.histo), s.hi + 1); s.saisie = s.histo[s.hi] if s.hi < len(s.histo) else ""; s.curseur = len(s.saisie)
        elif k == "PGUP": s.defile += 5
        elif k == "PGDN": s.defile = max(0, s.defile - 5)
        elif k == "TAB": s.complete()
        elif k == "CTRL_L": s.log = []
        elif k == "CTRL_U": s.saisie, s.curseur = s.saisie[s.curseur:], 0
        elif k == "CTRL_C":
            u, c = s.monde.invite(); s.log.append(("invite", (u, c, s.saisie + "^C"))); s.saisie, s.curseur = "", 0
        elif len(k) == 1 and k.isprintable():
            s.saisie = s.saisie[:s.curseur] + k + s.saisie[s.curseur:]; s.curseur += 1

    # ================================================================ dessin
    def dessine(s, w, h):
        e = Ecran(w, h)
        if w < 80 or h < 24:
            msg = ["Fenêtre trop petite pour Terminal Quest.", f"Il faut au moins 80 × 24 (ici {w} × {h}).",
                   "Agrandis la fenêtre, ou appuie sur Entrée", "pour l'ouvrir dans une grande fenêtre.", "", "q pour quitter"]
            for j, l in enumerate(msg): e.ecrit(h // 2 - 3 + j, max(0, (w - len(l)) // 2), l, (CLAIR if j == 0 else TEXTE, None, j == 0))
            s.petit = True
            return e
        s.petit = False
        getattr(s, "d_" + s.vue)(e, w, h)
        if s.confirm:
            q = s.confirm[0]; bw = min(w - 4, len(q) + 6); lignes = coupe(q, bw - 6)
            y0, x0 = h // 2 - 2, (w - bw) // 2
            for j in range(len(lignes) + 2): e.ecrit(y0 + j, x0, " " * bw, (None, NUIT, False))
            e.boite(y0, x0, len(lignes) + 2, bw, ROSE, "Attention", ROSE)
            for j, l in enumerate(lignes): e.ecrit(y0 + 1 + j, x0 + 3, l, (BLANC, NUIT, True))
        return e

    def barre(s, e, w, h, morceaux):
        y = h - 1; x = 2
        e.ecrit(y, 0, "─" * w, (NUIT, None, False))
        y = h - 1
        for t, d in morceaux:
            x = e.ecrit(y, x, f" {t}", (MOYEN, None, True)); x = e.ecrit(y, x, f" {d} ", (GRIS, None, False)) + 1

    def titre(s, e, w, h):
        """Le grand titre néon, en dégradé Cava de haut en bas (comme le style D). Rend la ligne sous le titre."""
        if w >= 160 and h >= 34:
            lignes = [a.ljust(92) + b for a, b in zip(NEON_T, NEON_Q + [""])]
        elif w >= 96 and h >= 44:
            lignes = NEON_T + [""] + NEON_Q
        else:
            lignes = PETIT
        n = len(lignes)
        haut, bas = CLAIR, FONCE
        for j, l in enumerate(lignes):
            e.ecrit(1 + j, 3, l, (melange(haut, bas, j / max(n - 1, 1)), None, True))
        larg = max(len(l) for l in lignes)
        return 1 + n, larg

    def d_accueil(s, e, w, h):
        y, larg = s.titre(e, w, h)
        lignes_info = [("Apprends Linux en jouant, avec Octet", CLAIR, True), (f"v{VERSION} · par Sica", GRIS, False),
                       ("monde à part du projet Octet", MOYEN, False)]
        if w - (3 + larg) >= 40:          # à droite du titre
            for j, (t, c, g) in enumerate(lignes_info): e.ecrit(y - 3 + j, w - 3 - len(t), t, (c, None, g))
            y += 1
        else:
            e.ecrit(y, 3, lignes_info[0][0] + "   ·   " + lignes_info[1][0], (CLAIR, None, True)); y += 2
        e.ecrit(y, 3, "─" * (w - 6), (NUIT, None, False)); y += 2
        bas = h - 2
        col = (w - 6 - 4) // 2; xg, xd = 3, 3 + col + 4
        # --- menu
        e.ecrit(y, xg, "MENU", (GRIS, None, True))
        items = s.items_menu(); s.choix = min(s.choix, len(items) - 1)
        yy = y + 2
        for i, (t, nom) in enumerate(items):
            sous = ""
            if t == "c":
                p = s.suivant(); sous = f"Chapitre {p[0] + 1} · {CHAPITRES[p[0]]['nom']} · mission {p[1] + 1}"
            elif t == "h": sous = f"{len(CHAPITRES)} mondes"
            elif t == "d": sous = "fait ✓" if s.sauve["defi"] == s.aujourdhui() else "5 min"
            elif t == "k": sous = f"{len(s.sauve['carnet'])}"
            elif t == "r": sous = "couleurs d'Octet"
            sel = i == s.choix
            fond = NUIT if sel else None
            hauteur = 2 if (sel and t == "c") else 1
            for j in range(hauteur): e.ecrit(yy + j, xg, " " * col, (None, fond, False))
            e.ecrit(yy, xg + 1, "▶" if sel else t, (CLAIR if sel else MOYEN, fond, True))
            e.ecrit(yy, xg + 4, nom, (BLANC if sel else TEXTE, fond, sel))
            if t == "c" and sel: e.ecrit(yy + 1, xg + 4, sous, (CLAIR, fond, False), col - 5)
            elif sous: e.ecrit(yy, xg + col - 1 - len(sous), sous, (GRIS if not sel else CLAIR, fond, False))
            yy += hauteur + 1
        # Octet sous le menu, s'il y a la place
        oc = s.octet_cases()
        if oc and bas - yy >= 15 and col >= 46:
            e.colle(yy, xg + 1, oc)
            bulle = s.phrase_accueil()
            lb = coupe(bulle, col - 36)
            e.boite(yy + 3, xg + 31, len(lb) + 2, col - 31, FONCE)
            for j, l in enumerate(lb): e.ecrit(yy + 4 + j, xg + 33, l, (TEXTE, None, False))
        elif bas - yy >= 4:
            lb = coupe(s.phrase_accueil(), col - 4)
            e.boite(yy, xg, len(lb) + 2, col, ROSE, "Octet", ROSE)
            for j, l in enumerate(lb): e.ecrit(yy + 1 + j, xg + 2, l, (TEXTE, None, False))
        # --- progression
        e.ecrit(y, xd, "TA PROGRESSION", (GRIS, None, True))
        yy = y + 2
        for k, c in enumerate(CHAPITRES):
            n, tot = s.sauve["avance"][k], len(c["missions"])
            ouvert = s.ouvert(k)
            nom = f"{k + 1} · {c['nom']}" + ("" if ouvert else "  (fermé)")
            e.ecrit(yy, xd, nom, ((CLAIR if ouvert else GRIS), None, n > 0))
            e.ecrit(yy, xd + col - len(c["cmd"]), c["cmd"], (GRIS, None, False))
            lb = col - 8; plein = round(lb * n / tot)
            e.ecrit(yy + 1, xd, "━" * plein, (MOYEN, None, True)); e.ecrit(yy + 1, xd + plein, "━" * (lb - plein), (NUIT, None, False))
            e.ecrit(yy + 1, xd + lb + 2, f"{n}/{tot}", (CLAIR if n == tot else GRIS, None, n == tot))
            yy += 3
        # chiffres
        if bas - yy >= 4:
            bw = (col - 2) // 2
            for i, (chiffre, legende, coul) in enumerate([(str(len(s.sauve["carnet"])), "commandes apprises", CLAIR),
                                                          (f"{s.serie()} jour" + ("s" if s.serie() > 1 else ""), "de suite", ROSE)]):
                x = xd + i * (bw + 2)
                e.boite(yy, x, 4, bw, NUIT)
                e.ecrit(yy + 1, x + 2, chiffre, (coul, None, True)); e.ecrit(yy + 2, x + 2, legende, (GRIS, None, False))
            yy += 5
        # commande du jour
        if bas - yy >= 4:
            noms = list(CARNET); c = noms[datetime.date.today().toordinal() % len(noms)]
            exp, ex = CARNET[c]
            e.boite(yy, xd, 4, col, NUIT, "Commande du jour", GRIS)
            e.ecrit(yy + 1, xd + 2, ex, (BLANC, None, True), col - 4)
            e.ecrit(yy + 2, xd + 2, exp, (MOYEN, None, False), col - 4)
        s.barre(e, w, h, [("↑ ↓", "choisir"), ("Entrée", "valider"), ("lettre", "raccourci"), ("q", "quitter")])

    def phrase_accueil(s):
        p = s.suivant()
        if not p: return "Tu as fini tous les chapitres ! Reviens pour le défi du jour."
        if p == (0, 0): return "Salut ! Moi c'est Octet. On apprend le terminal ensemble ?"
        return f"On continue {CHAPITRES[p[0]]['nom'].lower()} ? Mission {p[1] + 1} !"

    def d_jeu(s, e, w, h):
        m = s.missions[s.mi]
        # barre du haut
        e.ecrit(0, 2, "TERMINAL QUEST", (CLAIR, None, True))
        lieu = "Les dossiers de Camille" if s.camille else f"Défi du jour" if s.defi is not None else f"Chapitre {s.ch + 1} · {CHAPITRES[s.ch]['nom']}"
        e.ecrit(0, 18, "·  " + lieu, (TEXTE, None, False))
        droite = f"Mission {s.mi + 1}/{len(s.missions)}"
        e.ecrit(0, w - 2 - len(droite), droite, (MOYEN, None, True))
        pw = 36 if w >= 100 else 0
        tw = w - 2 - (pw + 1 if pw else 0)
        # --- le terminal
        e.boite(1, 1, h - 3, tw, FONCE, s.monde.hote, MOYEN)
        iw, ih = tw - 4, h - 5
        lignes = []
        for genre, val in s.log + [("saisie", None)]:
            if genre == "carre":   # carré d'explications : commande → ce qu'elle fait, avec un exemple
                titre, expl = val; lw = min(iw, 76); bst = (VERT, None, True)
                lignes.append([(ch, bst) for ch in ("┏━ " + titre + " " + "━" * max(0, lw - len(titre) - 5) + "┓")])
                for c, quoi, ex in expl:
                    for k, l in enumerate(coupe(f"{c} : {quoi}", lw - 4) + coupe(f"ex : {ex}", lw - 4)):
                        st = (CLAIR, None, True) if k == 0 else (ROSE, None, False) if l.startswith("ex : ") else (TEXTE, None, False)
                        lignes.append([("┃", bst), (" ", None)] + [(ch, st) for ch in l.ljust(lw - 4)] + [(" ", None), ("┃", bst)])
                lignes.append([(ch, bst) for ch in ("┗" + "━" * (lw - 2) + "┛")])
                continue
            if genre in ("invite", "saisie"):
                if genre == "saisie": user, chemin = s.monde.invite(); cmd = s.saisie
                else: user, chemin, cmd = val
                morceaux = [(user, (CLAIR, None, True)), (":", (TEXTE, None, False)), (chemin, (MOYEN, None, True)), ("$ ", (TEXTE, None, False))]
                debut = sum(len(t) for t, _ in morceaux)
                tout = [(ch, st) for t, st in morceaux for ch in t] + [(ch, (BLANC, None, False)) for ch in cmd]
                if genre == "saisie":
                    tout.append((" ", None))
                    p = debut + s.curseur
                    ch, _ = tout[p]; tout[p] = (ch, (NUIT, CLAIR, False))
                for i in range(0, max(len(tout), 1), iw): lignes.append(tout[i:i + iw])
            else:
                st = {"sortie": (TEXTE, None, False), "err": (ROUGE, None, False), "ok": (VERT, None, True), "info": (GRIS, None, False),
                      "octet": (ROSE, None, False), "titre": (CLAIR, None, True)}[genre]
                for l in coupe(val, iw) if genre != "sortie" else [val[i:i + iw] for i in range(0, max(len(val), 1), iw)]:
                    lignes.append([(ch, st) for ch in l])
        s.defile = min(s.defile, max(0, len(lignes) - ih))
        fin = len(lignes) - s.defile
        for j, l in enumerate(lignes[max(0, fin - ih):fin]): e.colle(2 + j, 3, [l])
        if s.defile: e.ecrit(h - 3, tw - 20, " ↓ Pg.Suiv pour revenir ", (ROSE, None, False))
        # --- le panneau d'Octet
        if pw:
            x0 = w - 1 - pw
            yy = 1
            oc = s.octet_cases()
            but = coupe(m["but"], pw - 4)
            parole = coupe(s.parole_visible() or " ", pw - 4)
            syntaxes = []   # pour chaque commande : comment l'écrire (trous en MAJUSCULES) + un exemple à recopier et adapter
            modeles = ECRIRE_MISSION.get(m["titre"]) or [(SYNTAXE[c], EXEMPLE.get(c)) for c in m["apprend"][:2] if SYNTAXE.get(c)]
            if any(x.startswith("reponse") for x in m["solution"]): modeles = modeles + [(SYNTAXE["reponse"], EXEMPLE["reponse"])]
            for syn, ex in modeles:
                syntaxes += [("", l) for l in coupe(syn, pw - 4)]
                if ex: syntaxes += [("ex", l) for l in coupe("ex : " + ex, pw - 4)]
            # (29/12) à côté : ce que veut dire chaque morceau (ls = la liste, - = une option…) ; une fois réussi : comment lire le résultat
            en_lignes = lambda dico: [(c if j == 0 else "", l) for a in ([m["titre"]] if m["titre"] in dico else m["apprend"]) for c, quoi in dico.get(a, []) for j, l in enumerate(coupe(quoi, pw - 11))]
            lire, detail = en_lignes(LIRE), en_lignes(DETAIL)
            haut_sens = max(len(lire), len(detail))   # la place du plus grand des deux : Octet ne disparaît pas quand on réussit
            lire = lire if s.reussi else []; sens = lire or detail
            besoin_bas = (haut_sens + 2 if sens else 0) + len(but) + 3 + (4 if m["apprend"] else 0) + (len(syntaxes) + 1 if syntaxes else 0) + 4
            if oc and h - 3 - besoin_bas - len(coupe(s.parole, pw - 4)) - 2 >= 13:
                e.colle(yy, x0 + (pw - 28) // 2, oc); yy += 14
            hb = len(coupe(s.parole, pw - 4)) + 2
            e.boite(yy, x0, hb, pw, ROSE, "Octet", ROSE, epais=True)
            for j, l in enumerate(parole): e.ecrit(yy + 1 + j, x0 + 2, l, (BLANC, None, False))
            yy += hb + 1
            e.boite(yy, x0, len(but) + 2, pw, MOYEN, "Mission", CLAIR)
            for j, l in enumerate(but): e.ecrit(yy + 1 + j, x0 + 2, l, (TEXTE, None, False))
            yy += len(but) + 3
            if m["apprend"]:
                e.ecrit(yy, x0 + 1, "À APPRENDRE", (GRIS, None, True))
                x = x0 + 1
                for c in m["apprend"]:
                    if x + len(c) + 4 > x0 + pw: break
                    x = e.ecrit(yy + 1, x, f" {c} ", (NUIT, CLAIR if c in s.sauve["carnet"] else MOYEN, True)) + 1
                yy += 3
                if syntaxes:   # comment ça s'écrit (les MAJUSCULES sont à remplacer)
                    e.ecrit(yy, x0 + 1, "COMMENT L'ÉCRIRE", (GRIS, None, True))
                    for j, (genre, l) in enumerate(syntaxes): e.ecrit(yy + 1 + j, x0 + 2, l, (ROSE, None, False) if genre else (CLAIR, None, True))
                    yy += len(syntaxes) + 2
            if sens and yy + len(sens) + 1 < h - 3:
                e.ecrit(yy, x0 + 1, "COMMENT LIRE UNE LIGNE" if lire else "CE QUE ÇA VEUT DIRE", (GRIS, None, True))
                for j, (c, l) in enumerate(sens):
                    e.ecrit(yy + 1 + j, x0 + 2, c, (CLAIR, None, True)); e.ecrit(yy + 1 + j, x0 + 9, l, (TEXTE, None, False))
                yy += len(sens) + 2
            if s.reussi: e.ecrit(yy, x0 + 1, "✓ Réussi ! Entrée pour la suite", (VERT, None, True), pw - 2)
        s.barre(e, w, h, [("Entrée", "valider"), ("Tab", "compléter"), ("↑ ↓", "historique"), ("indice", "si tu bloques"),
                          ("aide", "les commandes"), ("Échap", "menu")])

    def d_chapitres(s, e, w, h):
        y, _ = s.titre(e, w, h) if h >= 30 else (1, 0)
        y += 1
        e.ecrit(y, 3, "CHAPITRES", (GRIS, None, True)); y += 2
        cw = min(w - 6, 100)
        for k, c in enumerate(CHAPITRES):
            sel, ouvert, n, tot = k == s.choix_ch, s.ouvert(k), s.sauve["avance"][k], len(c["missions"])
            fond = NUIT if sel else None
            for j in range(3): e.ecrit(y + j, 3, " " * cw, (None, fond, False))
            e.ecrit(y, 5, ("▶ " if sel else "  ") + f"{k + 1} · {c['nom']}", (CLAIR if ouvert else GRIS, fond, True))
            etat = "terminé ✓" if n == tot else (f"{n}/{tot} missions" if ouvert else "réussis le chapitre d'avant")
            e.ecrit(y, 3 + cw - 2 - len(etat), etat, (VERT if n == tot else GRIS, fond, n == tot))
            e.ecrit(y + 1, 9, "commandes : " + c["cmd"], (MOYEN if ouvert else GRIS, fond, False))
            if n == tot: e.ecrit(y + 2, 9, f"code Octet : {c['code']}", (ROSE, fond, True))
            y += 4
        s.barre(e, w, h, [("↑ ↓", "choisir"), ("Entrée", "jouer"), ("Échap", "retour")])

    def d_carnet(s, e, w, h):
        e.ecrit(1, 3, "MON CARNET DE COMMANDES", (CLAIR, None, True))
        e.ecrit(2, 3, f"{len(s.sauve['carnet'])} sur {len(CARNET)} apprises. Les autres se débloquent en jouant.", (GRIS, None, False))
        lignes = []
        for c, (exp, ex) in CARNET.items():
            a = c in s.sauve["carnet"]
            lignes.append((c if a else "?" * len(c), exp if a else "pas encore apprise", ex if a else "", a))
        ih = (h - 6) // 2
        s.defile = min(s.defile, max(0, len(lignes) - ih))
        y = 4
        for c, exp, ex, a in lignes[s.defile:s.defile + ih]:
            e.ecrit(y, 5, c, (CLAIR if a else GRIS, None, True))
            e.ecrit(y, 16, exp, (TEXTE if a else GRIS, None, False), w - 20)
            if ex: e.ecrit(y + 1, 16, "$ " + ex, (MOYEN, None, False), w - 20)
            y += 2
        s.barre(e, w, h, [("↑ ↓", "défiler"), ("Échap", "retour")])

    def d_reglages(s, e, w, h):
        e.ecrit(1, 3, "RÉGLAGES", (CLAIR, None, True))
        nom = s.sauve["palette"]
        aff = "comme le compagnon de bureau" if nom == "compagnon" else nom
        opts = [("Couleurs d'Octet", f"◂ {aff} ▸"), ("Texte d'Octet lettre par lettre", "oui" if s.sauve["tape"] else "non"),
                ("Tout effacer", "progression, carnet, série")]
        y = 3
        for i, (t, v) in enumerate(opts):
            sel = i == s.choix_r; fond = NUIT if sel else None
            e.ecrit(y, 3, " " * min(w - 6, 80), (None, fond, False))
            e.ecrit(y, 5, ("▶ " if sel else "  ") + t, (BLANC if sel else TEXTE, fond, sel))
            e.ecrit(y, 50, v, (ROSE if i == 2 else CLAIR, fond, True))
            y += 2
        oc = s.octet_cases()
        if oc and h - y > 16: e.colle(y + 1, 6, oc)
        e.ecrit(h - 3, 3, f"Sauvegarde : {SAUVE}", (GRIS, None, False))
        s.barre(e, w, h, [("↑ ↓", "choisir"), ("Entrée ◂ ▸", "changer"), ("Échap", "retour")])

    def d_fin(s, e, w, h):
        oc = s.octet_cases()
        if s.camille:
            d = s.dossier
            t, sous = f"Dossier {d['n']} ouvert : {d['nom']}", f"Commande apprise : {', '.join(d['mission']['apprend'])}   ·   {len(s.sauve['camille'])} / 8 dossiers lus"
            code, apres = None, "Entrée : ouvrir un autre dossier"
        elif s.defi is not None:
            t, sous = "Défi du jour réussi !", f"Série : {s.serie()} jour(s) de suite. Reviens demain pour un nouveau défi."
            code, apres = None, "Entrée : retour au menu"
        else:
            c = CHAPITRES[s.ch]
            t, sous = f"Chapitre {s.ch + 1} terminé : {c['nom']}", "Commandes apprises : " + c["cmd"]
            code = c["code"]
            apres = f"Entrée : chapitre {s.ch + 2} · {CHAPITRES[s.ch + 1]['nom']}" if s.ch + 1 < len(CHAPITRES) else "Entrée : retour au menu. Tu as tout fini, bravo !"
        recap = []   # récap du chapitre : chaque commande = ce qu'elle fait + un exemple
        if not s.camille and s.defi is None:
            vus = []
            for mi in CHAPITRES[s.ch]["missions"]:
                for c in mi["apprend"]:
                    if c in CARNET and c not in vus: vus.append(c)
            recap = [(c, CARNET[c][0], EXEMPLE.get(c) or CARNET[c][1]) for c in vus]
        bw = min(w - 4, 86); lignes_recap = []
        for c, quoi, ex in recap:   # 2 lignes ou plus par commande : ce qu'elle fait, puis l'exemple
            for k, l in enumerate(coupe(quoi, bw - 15)): lignes_recap.append((c if k == 0 else "", l, (TEXTE, None, False)))
            lignes_recap.append(("", "ex : " + ex, (ROSE, None, False)))
        haut_recap = (len(lignes_recap) + 3) if recap else 0
        y = max(1, h // 2 - 12 - haut_recap // 2)
        if oc and h - haut_recap >= 34: e.colle(y, (w - 28) // 2, oc); y += 15
        for txt, st in [(t, (CLAIR, None, True)), (sous, (TEXTE, None, False))]:
            e.ecrit(y, (w - len(txt)) // 2, txt, st); y += 2
        if code:
            l = f"  Code Octet : {code}  "
            e.boite(y, (w - len(l) - 2) // 2, 3, len(l) + 2, ROSE)
            e.ecrit(y + 1, (w - len(l)) // 2, l, (ROSE, None, True)); y += 4
            n = "Garde ce code : il servira dans le jeu Octet."
            e.ecrit(y, (w - len(n)) // 2, n, (GRIS, None, False)); y += 2
        if recap:
            x = (w - bw) // 2
            e.boite(y, x, len(lignes_recap) + 2, bw, VERT, "Ce que tu as appris dans ce chapitre", VERT, epais=True)
            for j, (c, l, st) in enumerate(lignes_recap):
                if c: e.ecrit(y + 1 + j, x + 2, c, (CLAIR, None, True))
                e.ecrit(y + 1 + j, x + 12, l, st, bw - 14)
            y += len(lignes_recap) + 3
        e.ecrit(y, (w - len(apres)) // 2, apres, (MOYEN, None, True))
        s.barre(e, w, h, [("Entrée", "continuer"), ("Échap", "menu")])


# ---------------------------------------------------------------- terminal brut
TOUCHES = {"\x1b[A": "UP", "\x1b[B": "DOWN", "\x1b[C": "RIGHT", "\x1b[D": "LEFT", "\x1bOA": "UP", "\x1bOB": "DOWN",
           "\x1bOC": "RIGHT", "\x1bOD": "LEFT", "\x1b[H": "HOME", "\x1b[F": "END", "\x1b[1~": "HOME", "\x1b[4~": "END",
           "\x1b[3~": "DELETE", "\x1b[5~": "PGUP", "\x1b[6~": "PGDN", "\r": "ENTER", "\n": "ENTER", "\x7f": "BACKSPACE",
           "\x08": "BACKSPACE", "\t": "TAB", "\x1b": "ESC", "\x03": "CTRL_C", "\x0c": "CTRL_L", "\x15": "CTRL_U"}

def lire_touches(fd):
    data = os.read(fd, 1024).decode("utf-8", "ignore")
    res, i = [], 0
    while i < len(data):
        if data[i] == "\x1b":
            m = re.match(r"\x1b(\[[0-9;]*[A-Za-z~]|O[A-Za-z])", data[i:])
            if m: seq = m.group(0); res.append(TOUCHES.get(seq, "")); i += len(seq); continue
            res.append("ESC"); i += 1; continue
        res.append(TOUCHES.get(data[i], data[i])); i += 1
    return [r for r in res if r]

def grande_fenetre():
    exe = os.path.realpath(__file__)
    try:
        subprocess.Popen(["hyprctl", "dispatch", f'hl.dsp.exec_cmd("kitty --class tquest -T Terminal-Quest python3 {exe}", '
                          '{ float = true, size = {1500, 920}, center = true })'],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return True
    except OSError:
        return False

def main():
    if not sys.stdin.isatty():
        print("Terminal Quest se lance dans un terminal : tape tquest"); return
    jeu = Jeu()
    fd = sys.stdin.fileno(); ancien = termios.tcgetattr(fd)
    redim = [True]
    signal.signal(signal.SIGWINCH, lambda *a: redim.__setitem__(0, True))
    sys.stdout.write("\033[?1049h\033[?25l\033[2J"); sys.stdout.flush()
    tty.setraw(fd)
    try:
        while not jeu.fin_demandee:
            w, h = shutil.get_terminal_size()
            sys.stdout.write(jeu.dessine(w, h).rendu()); sys.stdout.flush()
            if select.select([fd], [], [], 0.06)[0]:
                for k in lire_touches(fd):
                    if getattr(jeu, "petit", False):
                        if k == "ENTER" and grande_fenetre(): jeu.fin_demandee = True
                        elif k in ("q", "ESC", "CTRL_C"): jeu.fin_demandee = True
                        continue
                    if k == "CTRL_C" and jeu.vue != "jeu": jeu.fin_demandee = True
                    else: jeu.touche(k)
    finally:
        termios.tcsetattr(fd, termios.TCSADRAIN, ancien)
        sys.stdout.write("\033[0m\033[?25h\033[?1049l"); sys.stdout.flush()
    print("À bientôt ! Octet t'attend pour la suite. (tquest pour revenir)")


if __name__ == "__main__":
    main()
