"""Le faux Linux de Terminal Quest : des dossiers et des fichiers en mémoire, et les commandes qui vont avec.
Rien ne touche ton vrai disque : tout se passe dans ce petit monde."""
import fnmatch, re, shlex

PERSO = "octet"


def noeud(spec, prop=PERSO):
    """Fabrique l'arbre. Un texte = un fichier, un dict = un dossier, un tuple = (contenu, droits, propriétaire)."""
    if isinstance(spec, tuple):
        contenu, droits, prop = (spec + (PERSO,))[:3]
        n = noeud(contenu, prop)
        n["droits"] = droits
        return n
    if isinstance(spec, dict):
        return {"type": "d", "droits": "rwxr-xr-x", "prop": prop, "enfants": {k: noeud(v) for k, v in spec.items()}}
    return {"type": "f", "droits": "rw-r--r--", "prop": prop, "txt": spec}


class Monde:
    def __init__(self, arbre, cwd="/home/octet", hote="cave", reseau=None):
        self.racine = noeud({"home": {"octet": arbre}})
        self.cwd, self.hote, self.user = cwd, hote, PERSO
        self.reseau = reseau or {}       # adresse -> {"nom", "ports", "arbre"}
        self.pile = []                   # pour revenir après ssh
        self.journal = []                # (commande, arguments, sortie)
        self.reponse = None
        self.serrures, self.ouvert = {}, None   # les dossiers de Camille : code -> dossier, et le dernier ouvert

    # ---------- chemins ----------
    def absolu(self, p):
        maison = "/home/" + self.user
        if p == "~" or p.startswith("~/"):
            p = maison + p[1:]
        if not p.startswith("/"):
            p = self.cwd.rstrip("/") + "/" + p
        parts = []
        for x in p.split("/"):
            if x in ("", "."):
                continue
            if x == "..":
                if parts: parts.pop()
            else:
                parts.append(x)
        return "/" + "/".join(parts)

    def trouve(self, p):
        n = self.racine
        for x in [y for y in self.absolu(p).split("/") if y]:
            if n["type"] != "d" or x not in n["enfants"]:
                return None
            n = n["enfants"][x]
        return n

    def parent(self, p):
        a = self.absolu(p)
        d, _, nom = a.rpartition("/")
        return self.trouve(d or "/"), nom

    def affiche(self, a=None):
        a = a or self.cwd
        m = "/home/" + self.user
        return "~" + a[len(m):] if a == m or a.startswith(m + "/") else a

    def invite(self):
        return f"{self.user}@{self.hote}", self.affiche()

    def lisible(self, n):
        return n["droits"][0] == "r" and (n["prop"] == self.user or n["droits"][6] == "r") or self.user == "root"

    # ---------- exécution ----------
    def executer(self, ligne):
        """Exécute une ligne. Comme dans bash : « a ; b » enchaîne, « a && b » enchaîne si a a réussi, « a | b » relie."""
        if "&" in ligne or ";" in ligne:   # un seul « & » (arrière-plan dans bash) : ici on enchaîne simplement
            tout, ok = [], True
            for sep, bout in re.findall(r"(^|&&|&|;)\s*([^;&]+)", ligne):
                if sep == "&&" and not ok: break
                s = self.executer_un(bout.strip())
                tout += s; ok = not (s and s[0].startswith(("bash:", "usage")))
            return tout
        return self.executer_un(ligne)

    def executer_un(self, ligne):
        """Exécute une seule commande (avec | possible)."""
        try:
            morceaux = [shlex.split(m) for m in ligne.split("|")]
        except ValueError:
            return ["bash: guillemet non fermé"]
        entree, sortie = None, []
        for i, mots in enumerate(morceaux):
            if not mots:
                return ["bash: erreur de syntaxe près du symbole inattendu « | »"]
            sortie = self.commande(mots, entree)
            self.journal.append((mots[0], mots[1:], sortie, i == len(morceaux) - 1))
            entree = sortie
        return sortie

    def commande(self, mots, entree):
        c, args = mots[0], mots[1:]
        if c == "sudo":
            if not args: return ["usage: sudo commande"]
            ancien, self.user = self.user, "root"
            try: return self.commande(args, entree)
            finally: self.user = ancien
        if c.startswith("./"):
            return self.lancer(c)
        f = getattr(self, "c_" + c.replace("-", "_"), None)
        if not f:
            return [f"{c} : commande introuvable"]
        return f(args, entree)

    def options(self, args):
        o, reste = set(), []
        for a in args:
            if a.startswith("-") and len(a) > 1 and not a[1:].isdigit():
                o.update(a[1:])
            else:
                reste.append(a)
        return o, reste

    def textes(self, nom, fichiers, entree):
        """Lit des fichiers (ou l'entrée du tuyau |). Rend (lignes, erreurs)."""
        if not fichiers:
            return (entree or []), []
        lignes, err = [], []
        for p in fichiers:
            n = self.trouve(p)
            if n is None: err.append(f"{nom}: {p}: Aucun fichier ou dossier de ce nom")
            elif n["type"] == "d": err.append(f"{nom}: {p}: est un dossier")
            elif not self.lisible(n): err.append(f"{nom}: {p}: Permission non accordée")
            else: lignes += n["txt"].split("\n")
        return lignes, err

    # ---------- les commandes ----------
    def c_pwd(self, a, e): return [self.cwd]
    def c_whoami(self, a, e): return [self.user]
    def c_hostname(self, a, e): return [self.hote]
    def c_echo(self, a, e): return [" ".join(a)]
    def c_clear(self, a, e): return []

    def c_ls(self, args, e):
        o, cibles = self.options(args)
        cibles = cibles or ["."]
        out = []
        for p in cibles:
            n = self.trouve(p)
            if n is None:
                out.append(f"ls: impossible d'accéder à '{p}': Aucun fichier ou dossier de ce nom"); continue
            items = [(p.rpartition("/")[2], n)] if n["type"] == "f" else sorted(n["enfants"].items())
            if "a" not in o: items = [(k, v) for k, v in items if not k.startswith(".")]
            if "l" in o:
                for k, v in items:
                    t = len(v.get("txt", "")) if v["type"] == "f" else 4096
                    out.append(f"{v['type'].replace('f', '-')}{v['droits']} {v['prop']:<6} {t:>5}  {k}{'/' if v['type'] == 'd' else ''}")
            else:
                out.append("  ".join(k + ("/" if v["type"] == "d" else "") for k, v in items))
        return out

    def c_cd(self, args, e):
        if len(args) > 1: return ["bash: cd: trop d'arguments (une commande par ligne, ou sépare-les par ;)"]
        p = args[0] if args else "~"
        n = self.trouve(p)
        if n is None: return [f"bash: cd: {p}: Aucun fichier ou dossier de ce nom"]
        if n["type"] != "d": return [f"bash: cd: {p}: N'est pas un dossier"]
        if n["droits"][2] != "x" and self.user != "root": return [f"bash: cd: {p}: Permission non accordée"]
        self.cwd = self.absolu(p)
        return []

    def c_cat(self, args, e):
        l, err = self.textes("cat", args, e)
        return err + l if err else l

    def c_less(self, args, e): return self.c_cat(args, e)

    def c_head(self, args, e): return self.debut_fin(args, e, "head")
    def c_tail(self, args, e): return self.debut_fin(args, e, "tail")

    def debut_fin(self, args, e, nom):
        k, fichiers, i = 10, [], 0
        while i < len(args):
            if args[i] == "-n" and i + 1 < len(args): k = int(args[i + 1]) if args[i + 1].isdigit() else 10; i += 2; continue
            if args[i].startswith("-") and args[i][1:].isdigit(): k = int(args[i][1:])
            else: fichiers.append(args[i])
            i += 1
        l, err = self.textes(nom, fichiers, e)
        return err + (l[:k] if nom == "head" else l[-k:] if k else [])

    def c_wc(self, args, e):
        o, f = self.options(args)
        l, err = self.textes("wc", f, e)
        if err: return err
        if "l" in o: return [f"{len(l)} {f[0] if f else ''}".strip()]
        return [f"{len(l)} {sum(len(x.split()) for x in l)} {sum(len(x) + 1 for x in l)} {f[0] if f else ''}".strip()]

    def c_grep(self, args, e):
        o, reste = self.options(args)
        if not reste: return ["usage: grep [-i] [-r] [-n] MOTIF [FICHIER]"]
        motif, cibles = reste[0], reste[1:]
        cherche = (lambda s: motif.lower() in s.lower()) if "i" in o else (lambda s: motif in s)
        out = []
        if "r" in o or "R" in o:
            for chemin, n in self.parcours(cibles[0] if cibles else "."):
                if n["type"] == "f" and self.lisible(n):
                    for j, s in enumerate(n["txt"].split("\n"), 1):
                        if cherche(s): out.append(f"{chemin}:" + (f"{j}:" if "n" in o else "") + s)
            return out
        l, err = self.textes("grep", cibles, e)
        for j, s in enumerate(l, 1):
            if cherche(s): out.append((f"{j}:" if "n" in o else "") + s)
        return err + out

    def parcours(self, p):
        n = self.trouve(p)
        if n is None: return []
        base = p.rstrip("/") or "/"
        res = [(base, n)]
        if n["type"] == "d" and (n["droits"][2] == "x" or self.user == "root"):
            for k, v in sorted(n["enfants"].items()):
                res += self.parcours(base + "/" + k)
        return res

    def c_find(self, args, e):
        cible, nom, typ, i = ".", None, None, 0
        if args and not args[0].startswith("-"): cible, i = args[0], 1
        while i < len(args):
            if args[i] == "-name" and i + 1 < len(args): nom = args[i + 1]; i += 2
            elif args[i] == "-type" and i + 1 < len(args): typ = args[i + 1]; i += 2
            else: return [f"find: prédicat inconnu « {args[i]} »"]
        if self.trouve(cible) is None: return [f"find: '{cible}': Aucun fichier ou dossier de ce nom"]
        return [c for c, n in self.parcours(cible)
                if (nom is None or fnmatch.fnmatch(c.rpartition("/")[2], nom)) and (typ is None or n["type"] == typ)]

    def c_mkdir(self, args, e):
        out = []
        for p in args:
            d, nom = self.parent(p)
            if d is None: out.append(f"mkdir: impossible de créer le répertoire « {p} »: Aucun fichier ou dossier de ce nom")
            elif nom in d["enfants"]: out.append(f"mkdir: impossible de créer le répertoire « {p} »: Le fichier existe")
            else: d["enfants"][nom] = noeud({}, self.user)
        return out

    def c_touch(self, args, e):
        for p in args:
            d, nom = self.parent(p)
            if d is None: return [f"touch: impossible de faire un touch '{p}': Aucun fichier ou dossier de ce nom"]
            d["enfants"].setdefault(nom, noeud("", self.user))
        return []

    def c_rm(self, args, e):
        o, cibles = self.options(args)
        out = []
        for p in cibles:
            d, nom = self.parent(p)
            n = d and d["enfants"].get(nom)
            if not n: out.append(f"rm: impossible de supprimer '{p}': Aucun fichier ou dossier de ce nom")
            elif n["type"] == "d" and "r" not in o: out.append(f"rm: impossible de supprimer '{p}': est un dossier")
            else: del d["enfants"][nom]
        return out

    def c_mv(self, args, e): return self.copie(args, True)
    def c_cp(self, args, e): return self.copie(args, False)

    def copie(self, args, deplacer):
        nom_c = "mv" if deplacer else "cp"
        if len(args) != 2: return [f"{nom_c}: il faut une source et une destination"]
        src, dst = args
        d, nom = self.parent(src)
        n = d and d["enfants"].get(nom)
        if not n: return [f"{nom_c}: impossible d'évaluer '{src}': Aucun fichier ou dossier de ce nom"]
        cible = self.trouve(dst)
        if cible and cible["type"] == "d": dd, nn = cible, nom
        else: dd, nn = self.parent(dst)
        if dd is None: return [f"{nom_c}: impossible de créer '{dst}': Aucun fichier ou dossier de ce nom"]
        import copy
        dd["enfants"][nn] = n if deplacer else copy.deepcopy(n)
        if deplacer and not (dd is d and nn == nom): del d["enfants"][nom]
        return []

    def c_chmod(self, args, e):
        if len(args) < 2: return ["usage: chmod +x FICHIER   ou   chmod 755 FICHIER"]
        mode, cibles = args[0], args[1:]
        out = []
        for p in cibles:
            n = self.trouve(p)
            if n is None: out.append(f"chmod: impossible d'accéder à '{p}': Aucun fichier ou dossier de ce nom"); continue
            if n["prop"] != self.user and self.user != "root": out.append(f"chmod: modification des droits de '{p}': Opération non permise"); continue
            d = list(n["droits"])
            if mode.isdigit() and len(mode) == 3:
                d = list("".join(("r" if int(x) & 4 else "-") + ("w" if int(x) & 2 else "-") + ("x" if int(x) & 1 else "-") for x in mode))
            else:
                qui, op, quoi = "", "", ""
                for ch in mode:
                    if ch in "ugoa" and not op: qui += ch
                    elif ch in "+-=" and not op: op = ch
                    elif ch in "rwx" and op: quoi += ch
                    else: return [f"chmod: mode incorrect : « {mode} »"]
                if not op or not quoi: return [f"chmod: mode incorrect : « {mode} »"]
                blocs = [{"u": 0, "g": 1, "o": 2}[q] for q in (qui.replace("a", "") or "ugo")] if qui != "a" else [0, 1, 2]
                for b in blocs:
                    for j, lettre in enumerate("rwx"):
                        if op == "=": d[b * 3 + j] = lettre if lettre in quoi else "-"
                        elif lettre in quoi: d[b * 3 + j] = lettre if op == "+" else "-"
            n["droits"] = "".join(d)
        return out

    def c_chown(self, args, e):
        if len(args) < 2: return ["usage: chown UTILISATEUR FICHIER"]
        if self.user != "root": return [f"chown: modification du propriétaire de '{args[1]}': Opération non permise"]
        n = self.trouve(args[1])
        if n is None: return [f"chown: impossible d'accéder à '{args[1]}': Aucun fichier ou dossier de ce nom"]
        n["prop"] = args[0]
        return []

    def lancer(self, c):
        n = self.trouve(c)
        if n is None: return [f"bash: {c}: Aucun fichier ou dossier de ce nom"]
        if n["droits"][2] != "x" and self.user != "root": return [f"bash: {c}: Permission non accordée"]
        lignes = n["txt"].split("\n")
        return [l[5:] for l in lignes if l.startswith("echo ")] or ["(le script ne dit rien)"]

    def c_deverrouille(self, args, e):
        if not args: return ["usage: deverrouille CODE"]
        d = self.serrures.get(args[0].upper())
        if not d: return ["deverrouille: code incorrect. Les codes sont donnés à la fin des chapitres de l'Aventure Octet."]
        base = self.trouve("/home/octet/dossiers-camille")
        base["enfants"].pop(d["rep"] + ".verrou", None)
        if d["rep"] not in base["enfants"]: base["enfants"][d["rep"]] = noeud(d["arbre"])
        self.ouvert = d["code"]
        return ["Clic... clac ! Le cadenas saute.", f"Dossier ouvert : {d['rep']}/  ({d['nom']})"]

    def c_reponse(self, args, e):
        mots = [a for a in args if a not in ("NOMBRE", "CODE", "TON-RÉSULTAT", "RÉSULTAT")]   # « reponse NOMBRE 4 » compte comme « reponse 4 »
        self.reponse = " ".join(mots).strip().lower()
        return [f"Réponse notée : {' '.join(mots)}"]

    # ---------- réseau (faux, dans le jeu seulement) ----------
    def c_ip(self, args, e):
        if args[:1] not in (["a"], ["addr"]): return ["usage: ip a"]
        mon = self.reseau.get("moi", "192.168.1.20")
        return ["1: lo: <LOOPBACK,UP>", "    inet 127.0.0.1/8 scope host lo",
                "2: eth0: <BROADCAST,MULTICAST,UP>", f"    inet {mon}/24 brd 192.168.1.255 scope global eth0"]

    def c_ping(self, args, e):
        h = [a for a in args if not a.startswith("-")]
        if not h: return ["ping: il manque l'adresse"]
        if h[0] in self.reseau and h[0] != "moi" or h[0] in ("127.0.0.1", self.reseau.get("moi")):
            return [f"PING {h[0]} 56 octets de données."] + [f"64 octets de {h[0]} : icmp_seq={i} ttl=64 temps={0.4 + i / 10:.1f} ms" for i in (1, 2, 3)] + ["3 paquets transmis, 3 reçus, 0 % de perte"]
        return [f"PING {h[0]} 56 octets de données.", "3 paquets transmis, 0 reçus, 100 % de perte"]

    def c_nmap(self, args, e):
        h = [a for a in args if not a.startswith("-")]
        if not h: return ["usage: nmap ADRESSE   (seulement sur ton réseau ou un labo autorisé !)"]
        hotes = {k: v for k, v in self.reseau.items() if k != "moi"}
        if h[0].endswith("/24"):
            out = ["Starting Nmap ( https://nmap.org )"]
            for k, v in sorted(hotes.items(), key=lambda kv: int(kv[0].split(".")[-1])):
                out.append(f"Nmap scan report for {v['nom']} ({k})")
                out.append("Host is up.")
            return out + [f"Nmap done: 256 IP addresses ({len(hotes)} hosts up)"]
        v = hotes.get(h[0])
        if not v: return ["Starting Nmap ( https://nmap.org )", "Note: Host seems down."]
        out = ["Starting Nmap ( https://nmap.org )", f"Nmap scan report for {v['nom']} ({h[0]})", "PORT     STATE SERVICE"]
        out += [f"{p + '/tcp':<8} open  {s}" for p, s in v["ports"]]
        return out

    def c_ssh(self, args, e):
        if not args or "@" not in args[0]: return ["usage: ssh utilisateur@adresse"]
        u, _, h = args[0].partition("@")
        v = self.reseau.get(h)
        if not v or h == "moi": return [f"ssh: connect to host {h} port 22: No route to host"]
        if "22" not in [p for p, _ in v["ports"]]: return [f"ssh: connect to host {h} port 22: Connection refused"]
        if u != v.get("user", "octet"): return [f"{u}@{h}: Permission denied (publickey)."]
        self.pile.append((self.racine, self.cwd, self.hote, self.user))
        self.racine = noeud({"home": {u: v["arbre"]}})
        self.user, self.hote, self.cwd = u, v["nom"], "/home/" + u
        return [f"Bienvenue sur {v['nom']} !", "(tape exit pour revenir chez toi)"]

    def c_exit(self, args, e):
        if not self.pile: return ["(tu es déjà chez toi : pour quitter le jeu, tape menu)"]
        self.racine, self.cwd, self.hote, self.user = self.pile.pop()
        return ["Déconnexion. Retour chez toi."]

    # ---------- aides pour vérifier les missions ----------
    def a_tape(self, c, *mots):
        """Vrai si une commande c a été tapée (avec ces mots dans ses arguments)."""
        def present(m, a):   # « -l » est aussi accepté dans « -la » ou « -al », comme dans un vrai terminal
            return m in a or (len(m) == 2 and m[0] == "-" and any(x[:1] == "-" and x[1:2] != "-" and m[1] in x[1:] for x in a))
        erreur = lambda s: any(l.startswith((c + ":", "bash:", "usage")) for l in s)   # une commande qui a fait une erreur ne compte pas
        return any(x == c and all(present(m, a) for m in mots) and not erreur(s) for x, a, s, _ in self.journal)

    def a_montre(self, texte, c, *mots):
        """Vrai si c'est bien la commande c (avec ces mots) qui a montré ce texte : l'ordre et le dossier comptent."""
        essai = Monde.__new__(Monde)
        for ligne in self.journal:
            if any(texte in l for l in ligne[2]):
                essai.journal = [ligne]
                if essai.a_tape(c, *mots): return self.a_vu(texte)
        return False

    def a_vu(self, texte):
        """Vrai si ce texte est apparu à l'écran."""
        return any(texte in l for _, _, s, fin in self.journal if fin for l in s)
