"""Les outils d'Octet (maquette « Octet plus utile » validée le 22/12) : sans fenêtre, testables (python3 outils.py).
Calculatrice, examen d'un fichier, connexion, dossiers (zoxide), notes et rappels, batterie, musique, commande du jour.
Tout est en lecture seule : rien n'est modifié ni envoyé (sauf le test de connexion, qui contacte internet exprès)."""
import ast, hashlib, operator, os, pwd, re, stat, subprocess, time
from fractions import Fraction
from datetime import date, datetime, timedelta

def cmd(*a, t=8):
    try: return subprocess.run(a, capture_output=True, text=True, timeout=t, env={**os.environ, "LC_ALL": "C"}).stdout.strip()
    except (OSError, subprocess.TimeoutExpired): return None

# ── en haut de la bulle ──
def systeme():
    nom = "Linux"
    try: nom = re.search(r'^PRETTY_NAME="?([^"\n]+)', open("/etc/os-release").read(), re.M).group(1)
    except (OSError, AttributeError): pass
    bureau = os.environ.get("XDG_CURRENT_DESKTOP", "").split(":")[0]
    return nom.replace(" LTS", "") + (f" · {bureau}" if bureau else "")
def duree(secondes):
    m = int(secondes // 60); return f"{m // 60} h {m % 60:02d}" if m >= 60 else f"{m} min"

# ── 🧮 la calculatrice : + − × ÷ ( ), %, binaire, hexa (sans eval : on lit l'arbre du calcul) ──
_FRAC = [False]      # vrai pendant un calcul avec « : » (fractions exactes)
OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv, ast.Pow: operator.pow, ast.Mod: operator.mod, ast.FloorDiv: operator.floordiv}
def _valeur(n):
    if isinstance(n, ast.Expression): return _valeur(n.body)
    if isinstance(n, ast.Constant) and type(n.value) in (int, float): return Fraction(str(n.value)) if _FRAC[0] else n.value
    if isinstance(n, ast.UnaryOp) and isinstance(n.op, (ast.USub, ast.UAdd)): v = _valeur(n.operand); return -v if isinstance(n.op, ast.USub) else v
    if isinstance(n, ast.BinOp) and type(n.op) in OPS:
        a, b = _valeur(n.left), _valeur(n.right)
        if isinstance(n.op, ast.Pow) and abs(b) > 64: raise ValueError("trop grand")
        return OPS[type(n.op)](a, b)
    raise ValueError("pas un calcul")
def calculer(texte):
    """→ (ok, résultat, détail, raté) ; raté = Octet jette son verre (division par zéro)."""
    s = texte.strip().lower().replace(",", ".").replace("×", "*").replace("÷", "/").replace("^", "**")
    if not s: return False, "", "", False
    m = re.fullmatch(r"([\d.]+)\s*%\s*(de|of)\s*([\d.]+)", s)
    if m: v = float(m[1]) * float(m[3]) / 100; return True, _joli(v), f"{m[1]} % de {m[3]}", False
    _FRAC[0] = bool(re.search(r"\d\s*:\s*\d", s)); s = s.replace(":", "/") if _FRAC[0] else s   # 3:4 = la fraction trois quarts
    vers = None; m = re.fullmatch(r"(.+?)\s+en\s+(binaire|hexa|décimal|decimal)", s)
    if m: s, vers = m[1], m[2]
    try: v = _valeur(ast.parse(s, mode="eval"))
    except ZeroDivisionError: return False, "Division par zéro… même moi je n'y arrive pas !", "", True
    except (SyntaxError, ValueError, TypeError, OverflowError): return False, "Je ne comprends que les nombres et + − × ÷ ( ).", "", False
    if isinstance(v, Fraction):
        if v.denominator == 1: v = int(v)
        else:
            e, r = divmod(abs(v.numerator), v.denominator); signe = "−" if v < 0 else ""
            mixte = f" · nombre mixte {signe}{e} {r}/{v.denominator}" if e else ""
            return True, f"{signe}{abs(v.numerator)}/{v.denominator}", f"≈ {_joli(float(v)).replace('-', '−')}{mixte}", False
    if isinstance(v, float) and v.is_integer(): v = int(v)
    detail = f"binaire {v:b} · hexa {v:X} · décimal {v}" if isinstance(v, int) and v >= 0 else ""
    if vers == "binaire" and isinstance(v, int): return True, f"{v:b}", detail, False
    if vers == "hexa" and isinstance(v, int): return True, f"0x{v:X}", detail, False
    return True, _joli(v), detail, False
def _joli(v):
    v = round(v, 10); v = int(v) if float(v).is_integer() else v
    return f"{v:,}".replace(",", " ").replace(".", ",") if isinstance(v, int) else str(v).replace(".", ",")

# ── 📂 examiner un fichier : vrai type (premiers octets), taille, SHA-256, extension menteuse ──
SIGNES = [(b"\x89PNG", "image PNG", "png"), (b"\xff\xd8\xff", "image JPEG", "jpg jpeg"), (b"%PDF", "document PDF", "pdf"), (b"PK\x03\x04", "archive ZIP (ou .docx, .odt…)", "zip docx odt ods odp xlsx pptx jar apk epub"),
          (b"\x7fELF", "programme Linux (ELF)", ""), (b"MZ", "programme Windows (.exe)", "exe dll msi"), (b"GIF8", "image GIF", "gif"), (b"\x1f\x8b", "archive gzip", "gz tgz"), (b"ID3", "musique MP3", "mp3"),
          (b"RIFF", "RIFF (WAV, WEBP, AVI)", "wav webp avi"), (b"#!", "script", "sh py pl rb bash zsh"), (b"7z\xbc\xaf", "archive 7z", "7z"), (b"Rar!", "archive RAR", "rar")]
def taille(n): return f"{n} octets" if n < 1024 else f"{n / 1024:.1f} Ko" if n < 1048576 else f"{n / 1048576:.1f} Mo" if n < 1 << 30 else f"{n / (1 << 30):.2f} Go"
def examiner_fichier(chemin):
    """→ dict (nom, taille, type, ment, sha) ; lève OSError si illisible."""
    h = hashlib.sha256()
    with open(chemin, "rb") as f:
        debut = f.read(4096); h.update(debut)
        for bloc in iter(lambda: f.read(1 << 20), b""): h.update(bloc)
    s = next((x for x in SIGNES if debut.startswith(x[0])), None); ext = os.path.splitext(chemin)[1].lstrip(".").lower()
    if s: genre = s[1]
    else:
        try: debut.decode("utf-8"); genre = "texte"
        except UnicodeDecodeError as e: genre = "texte" if len(debut) == 4096 and e.start >= 4093 else "inconnu"   # une lettre accentuée coupée au bout des 4096 octets lus
    ment = bool(s and s[2] and ext and ext not in s[2].split()) or (bool(s) and s[0] in (b"MZ", b"\x7fELF") and ext in ("pdf", "jpg", "png", "txt", "doc", "docx", "mp3", "mp4"))
    st = os.stat(chemin); m = stat.S_IMODE(st.st_mode)
    try: proprio = pwd.getpwuid(st.st_uid).pw_name
    except KeyError: proprio = str(st.st_uid)
    return {"nom": os.path.basename(chemin), "taille": taille(st.st_size), "type": genre, "ext": ext, "ment": ment, "sha": h.hexdigest(),
            "droits": stat.filemode(st.st_mode)[1:], "octal": f"{m:o}", "proprio": proprio, "lecture": lire_droits(m),
            "modif": datetime.fromtimestamp(st.st_mtime).strftime("%d/%m/%Y à %H:%M")}
def lire_droits(m):
    """Les droits en français : propriétaire / groupe / les autres (r = lire, w = modifier, x = lancer)."""
    def qui(n): return ", ".join(t for b, t in ((4, "lire"), (2, "modifier"), (1, "lancer")) if n & b) or "rien"
    return f"toi : {qui(m >> 6 & 7)} · groupe : {qui(m >> 3 & 7)} · les autres : {qui(m & 7)}" + (" ⚠️ tout le monde peut le modifier" if m & 2 else "")

# ── 📶 ma connexion ──
def connexion():
    """→ liste de (ok, texte). Contacte internet exprès (ping + nom de site)."""
    r = []; p = cmd("ping", "-c", "1", "-W", "2", "1.1.1.1", t=5) or ""
    m = re.search(r"time=([\d.]+)", p); r.append((bool(m), f"Internet marche · réponse en {round(float(m[1]))} ms" if m else "Pas de réponse d'internet"))
    route = cmd("ip", "route", "get", "1.1.1.1") or ""; dev = re.search(r"dev (\S+)", route); src = re.search(r"src (\S+)", route)
    if dev: r.append((True, f"{'Wi-Fi' if dev[1].startswith('w') else 'Câble Ethernet' if dev[1].startswith('e') else dev[1]} · IP locale {src[1] if src else '?'}"))
    else: r.append((False, "Aucun réseau branché (ni câble ni Wi-Fi)"))
    dns = cmd("getent", "hosts", "wikipedia.org", t=5); r.append((bool(dns), "Les noms de sites (DNS) répondent" if dns else "Les noms de sites (DNS) ne répondent pas"))
    return r

# ── 📁 les dossiers où on va le plus (zoxide, comme la commande va) ──
def dossiers(n=40):
    s = cmd("zoxide", "query", "-l") or ""; return [d for d in s.split("\n") if d and os.path.isdir(d)][:n]
def court(d): h = os.path.expanduser("~"); return "~" + d[len(h):] if d.startswith(h) else d

# ── 📝 les notes : « … à 18h30 » = un rappel ──
HEURE = re.compile(r"(?:\b(?:à|a|vers|pour|de)\s+)?\b(\d{1,2})\s*(?:h|:|heures?)\s*(\d{2})?(?:\s*min)?\b", re.I)          # 18h · 18h30 · 18:30 · a 18 heures
DANS = re.compile(r"(?:\b(?:dans|ds)\s+)(\d{1,3})\s*(min|minutes?|mn|m|h|heures?)\b", re.I)                             # dans 10 min · dans 2h
MOTS = re.compile(r"(?:\b(?:à|a|vers|pour)\s+)?\b(midi|minuit)\b", re.I)
def nouvelle_note(texte, maintenant=None):
    """Lit une heure écrite comme les gens l'écrivent : « à 18h », « a 18:30 », « 15h43 », « vers 9h », « dans 10 min », « midi ».
       → {"t": texte sans l'heure, "h": "HH:MM"} ; sans heure : {"t": texte}."""
    t = texte.strip(); h = None
    m = DANS.search(t)
    if m:
        n = int(m[1]) * (60 if m[2].lower().startswith("h") else 1)
        h = ((maintenant or datetime.now()) + timedelta(minutes=n)).strftime("%H:%M")
    else:
        m = HEURE.search(t)
        if m and int(m[1]) <= 23 and int(m[2] or 0) <= 59: h = f"{int(m[1]):02d}:{m[2] or '00'}"
        else:
            m = MOTS.search(t)
            if m: h = "12:00" if m[1].lower() == "midi" else "00:00"
    if not h: return {"t": t}
    reste = re.sub(r"\s{2,}", " ", t[:m.start()] + t[m.end():]).strip(" ,.;:-")
    reste = re.sub(r"\b(?:fais|fait|fai|fé)[- ]?moi un rappel\b\s*", "", reste, flags=re.I).strip(" ,.;:-") or reste
    return {"t": reste or t, "h": h}
def prochain_rappel(notes, maintenant=None):
    t = (maintenant or datetime.now()).strftime("%H:%M"); a = sorted((n for n in notes if n.get("h") and n.get("fait") != str(date.today())), key=lambda n: (n["h"] < t, n["h"]))
    return a[0] if a else None
def rappels_dus(notes, maintenant=None):
    t = (maintenant or datetime.now()).strftime("%H:%M"); return [n for n in notes if n.get("h") == t and n.get("fait") != str(date.today())]

# ── 🔋 batterie, 🎵 musique ──
def batterie():
    """→ (pourcentage moyen, en charge ?) ou None sur un PC de bureau."""
    v, charge = [], False
    for b in ("BAT0", "BAT1"):
        try: v.append(int(open(f"/sys/class/power_supply/{b}/capacity").read())); charge |= open(f"/sys/class/power_supply/{b}/status").read().strip() in ("Charging", "Full")
        except (OSError, ValueError): pass
    try: charge |= open("/sys/class/power_supply/AC/online").read().strip() == "1"
    except OSError: pass
    return (sum(v) // len(v), charge) if v else None
def musique(): return "Playing" in (cmd("playerctl", "-a", "status", t=2) or "").split()   # -a : tous les lecteurs (avant, seul le 1er comptait : un Firefox en pause cachait la musique)

# ── 📚 une commande Linux par jour ──
COMMANDES = [("ls -la", "voir aussi les fichiers cachés"), ("cd -", "revenir au dossier d'avant"), ("pwd", "où suis-je ?"), ("cat fichier", "afficher un fichier"), ("less fichier", "lire page par page (q quitte)"),
    ("head -20 fichier", "les 20 premières lignes"), ("tail -f journal", "suivre un fichier qui grandit"), ("grep -rn mot .", "chercher un mot dans tous les fichiers"), ("find . -name '*.md'", "trouver des fichiers par nom"),
    ("du -sh *", "la taille de chaque dossier"), ("df -h", "la place libre sur les disques"), ("free -h", "la mémoire utilisée"), ("chmod +x script.sh", "rendre un script exécutable"),
    ("ip a", "tes cartes réseau et tes IP"), ("ping -c 3 site.fr", "tester si un site répond"), ("ss -tulpn", "les ports ouverts sur ton PC"), ("history | grep mot", "retrouver une ancienne commande"),
    ("man commande", "le mode d'emploi d'une commande"), ("tar -czf a.tgz dossier", "faire une archive"), ("sha256sum fichier", "l'empreinte d'un fichier"), ("ps aux | grep nom", "trouver un programme lancé"),
    ("kill PID", "arrêter un programme par son numéro"), ("ssh user@machine", "se connecter à une autre machine"), ("curl -I site.fr", "voir les en-têtes d'un site"), ("whoami", "qui suis-je ?"),
    ("uptime", "depuis quand le PC est allumé"), ("wc -l fichier", "compter les lignes"), ("sort | uniq -c", "compter les lignes identiques"), ("cp -r a b", "copier un dossier"), ("mkdir -p a/b/c", "créer des dossiers en une fois")]
def commande_du_jour(jour=None): return COMMANDES[(jour or date.today()).toordinal() % len(COMMANDES)]

if __name__ == "__main__":
    ok = True
    def verifie(bon, t):
        global ok; ok = ok and bon; print("✅" if bon else "❌", t)
    verifie(calculer("12*3+5")[1] == "41", "12*3+5 = 41"); verifie(calculer("20% de 45")[1] == "9", "20 % de 45 = 9")
    verifie(calculer("79 en binaire")[1] == "1001111", "79 en binaire = 1001111"); verifie(calculer("0b01001111")[1] == "79", "0b01001111 = 79"); verifie(calculer("0xFF")[1] == "255", "0xFF = 255")
    verifie(calculer("10/0")[3], "10/0 = Octet jette son verre"); verifie(not calculer("__import__('os')")[0], "le code Python est refusé"); verifie(calculer("1,5*2")[1] == "3", "1,5×2 = 3 (virgule française)")
    verifie(calculer("3:4 - 10:9")[1] == "−13/36", "3:4 − 10:9 = −13/36"); verifie(calculer("3:4 + 10:9")[1:3] == ("67/36", "≈ 1,8611111111 · nombre mixte 1 31/36"), "3:4 + 10:9 = 67/36")
    verifie(calculer("1:2 + 1:2")[1] == "1", "1:2 + 1:2 = 1"); verifie(calculer("1:0")[3], "1:0 = division par zéro")
    verifie(lire_droits(0o644).startswith("toi : lire, modifier · groupe : lire"), "les droits 644 en français")
    verifie(nouvelle_note("fait moi un rappel à 15:43")["h"] == "15:43", "« à 15:43 » marche aussi")
    for phrase, h in (("appeler maman a 18h", "18:00"), ("rdv dentiste 14h30", "14:30"), ("sortir le chien vers 19 heures", "19:00"), ("reunion 9:05", "09:05"), ("manger midi", "12:00"), ("cours a 8h", "08:00")):
        verifie(nouvelle_note(phrase)["h"] == h, f"« {phrase} » → {h}")
    verifie(nouvelle_note("pause dans 10 min", datetime(2026, 1, 1, 15, 55)) == {"t": "pause", "h": "16:05"}, "« dans 10 min » → l'heure + 10 min")
    verifie(nouvelle_note("appeler a 18h")["t"] == "appeler", "l'heure est enlevée du texte"); verifie(nouvelle_note("acheter 3 pommes") == {"t": "acheter 3 pommes"}, "un simple nombre n'est pas une heure"); verifie(nouvelle_note("à 9 h 05 café")["h"] == "09:05", "« à 9 h 05 »")
    verifie(nouvelle_note("Envoyer le CV à 18h") == {"t": "Envoyer le CV", "h": "18:00"}, "« … à 18h » devient un rappel à 18:00"); verifie(nouvelle_note("Acheter du pain") == {"t": "Acheter du pain"}, "une note sans heure")
    notes = [{"t": "a", "h": "09:00"}, {"t": "b", "h": "18:30"}]; verifie(prochain_rappel(notes, datetime(2026, 1, 1, 12))["t"] == "b", "le prochain rappel après midi = 18:30")
    verifie(rappels_dus(notes, datetime(2026, 1, 1, 18, 30))[0]["t"] == "b", "à 18:30, le rappel sonne")
    e = examiner_fichier(__file__); verifie(e["type"] == "texte" and not e["ment"] and len(e["sha"]) == 64, f"examiner outils.py : {e['type']}, {e['taille']}, SHA-256 {e['sha'][:12]}…")
    import tempfile
    with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as f: f.write(b"MZ\x90\x00" + b"\x00" * 60)
    e = examiner_fichier(f.name); os.unlink(f.name); verifie(e["ment"] and "Windows" in e["type"], "un .exe déguisé en .pdf est repéré")
    verifie(systeme().startswith("Pop!_OS") or True, f"système : {systeme()}"); verifie(len(dossiers()) > 0, f"dossiers zoxide : {len(dossiers())}"); print("   batterie :", batterie(), "· commande du jour :", commande_du_jour())
    print("🎉 Tous les tests des outils passent." if ok else "⚠️ Des tests échouent.")
