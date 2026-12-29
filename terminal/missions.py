"""Les chapitres, les missions et le carnet de commandes de Terminal Quest."""

# (27/12) Comment s'écrit chaque commande, avec des trous en MAJUSCULES : affiché sous « À APPRENDRE » (aide sans donner la réponse).
SYNTAXE = {
    "pwd": "pwd", "ls": "ls", "ls -a": "ls -a", "ls -l": "ls -l", "cd": "cd DOSSIER   (cd .. pour remonter)",
    "cat": "cat FICHIER", "chmod": "chmod +x FICHIER", "./": "./SCRIPT", "sudo": "sudo COMMANDE", "chown": "chown NOM FICHIER",
    "head": "head -n NOMBRE FICHIER", "grep": 'grep "MOT" FICHIER', "grep -r": 'grep -r "MOT" DOSSIER', "find": 'find . -name "MOTIF"',
    "wc -l": "wc -l FICHIER", "|": "COMMANDE1 | COMMANDE2", "ip a": "ip a", "ping": "ping ADRESSE", "nmap": "nmap ADRESSE",
    "ssh": "ssh NOM@ADRESSE", "mkdir": "mkdir DOSSIER", "mv": "mv FICHIER DOSSIER/", "touch": "touch FICHIER", "tail": "tail -n NOMBRE FICHIER", "reponse": "reponse TON-RÉSULTAT",
}
# missions où il faut combiner : le modèle complet à recopier (titre de la mission → [(syntaxe, exemple)])
ECRIRE_MISSION = {
    "Compter les visites": [('grep "MOT" FICHIER | wc -l', 'grep "pomme" liste.txt | wc -l')],
    # (29/12, trouvé par Sica) l'aide doit parler du droit demandé par la mission : r pour lire, x pour lancer
    "Lire le secret": [("chmod +DROIT FICHIER", "chmod +r photo.txt")],
    "Le premier dessin": [("chmod +DROIT FICHIER", "chmod +r photo.txt")],
    "Lancer le script": [("chmod +DROIT FICHIER", "chmod +x jouer.sh"), ("./SCRIPT", "./jouer.sh")],
    "Qui est là ?": [("nmap RÉSEAU/24", "nmap 10.0.0.0/24")],
    "Les portes du phare": [("nmap ADRESSE", "nmap 10.0.0.5")],
}

# Un exemple à recopier et adapter, toujours sur D'AUTRES fichiers que ceux de la mission (on ne donne pas la réponse).
EXEMPLE = {
    "pwd": "pwd", "ls": "ls", "ls -a": "ls -a", "ls -l": "ls -l", "cd": "cd musique", "cat": "cat courses.txt",
    "chmod": "chmod +x lancer.sh", "./": "./lancer.sh", "sudo": "sudo ls /root", "chown": "sudo chown lea photo.png",
    "head": "head -n 5 recette.txt", "grep": 'grep "chat" histoire.txt', "grep -r": 'grep -r "bleu" photos',
    "find": 'find . -name "*.jpg"', "wc -l": "wc -l liste.txt", "|": "cat liste.txt | grep pomme", "ip a": "ip a",
    "ping": "ping 10.0.0.1", "nmap": "nmap 10.0.0.5", "ssh": "ssh lea@10.0.0.7", "mkdir": "mkdir photos",
    "mv": "mv photo.png photos/", "touch": "touch notes.txt", "tail": "tail -n 2 journal.txt", "reponse": "reponse 12",
}

# (29/12, idée de Sica) Ce que veut dire chaque morceau d'une commande, affiché à côté de la mission.
DETAIL = {
    "pwd": [("pwd", "print working directory : affiche le dossier où tu es")],
    "ls": [("ls", "list : la liste")],
    "ls -a": [("ls", "list : la liste"), ("-", "annonce une option"), ("a", "all : tout, même les fichiers cachés")],
    "ls -l": [("ls", "list : la liste"), ("-", "annonce une option"), ("l", "long : avec les détails (la lettre L, pas le chiffre 1)")],
    "cd": [("cd", "change directory : change de dossier"), ("..", "le dossier du dessus")],
    "cat": [("cat", "affiche le contenu du fichier")],
    "chmod": [("ch", "change : changer"), ("mod", "mode : les droits"), ("+", "ajoute un droit (- l'enlève)"), ("r", "read : lire"), ("w", "write : écrire"), ("x", "execute : lancer")],
    "./": [(".", "le dossier où tu es"), ("/", "puis le nom du script à lancer")],
    "sudo": [("sudo", "fais-le en administrateur (root)")],
    "chown": [("ch", "change : changer"), ("own", "owner : le propriétaire")],
    "head": [("head", "la tête : le début du fichier"), ("-n", "number : le nombre de lignes")],
    "tail": [("tail", "la queue : la fin du fichier"), ("-n", "number : le nombre de lignes")],
    "grep": [("grep", "cherche un mot dans du texte"), ('" "', "entourent le mot cherché")],
    "grep -r": [("grep", "cherche un mot dans du texte"), ("-r", "recursive : dans tous les sous-dossiers")],
    "find": [("find", "trouve des fichiers"), (".", "à partir du dossier où tu es"), ("-name", "le nom à chercher"), ("*", "n'importe quoi")],
    "wc -l": [("wc", "word count : compte"), ("-l", "lines : les lignes")],
    "|": [("|", "le tuyau : donne le résultat à la commande suivante")],
    "ip a": [("ip", "les réglages du réseau"), ("a", "address : les adresses")],
    "ping": [("ping", "envoie un petit message et attend la réponse")],
    "nmap": [("nmap", "network map : la carte du réseau"), ("/24", "les 256 adresses du quartier")],
    "ssh": [("ssh", "secure shell : un terminal à distance"), ("@", "« chez » : quelqu'un @ une machine")],
    "mkdir": [("mkdir", "make directory : crée un dossier")],
    "mv": [("mv", "move : déplace")],
    "touch": [("touch", "crée un fichier vide")],
    # par mission (titre), quand il faut parler de plusieurs commandes
    "Lancer le script": [("+", "ajoute un droit"), ("x", "execute : lancer"), (".", "le dossier où tu es"), ("/", "puis le nom du script")],
    "Les portes du phare": [("nmap", "une seule adresse : montre ses portes (ports)")],
}
# Ce qu'Octet dit quand on se trompe de peu : titre → [(ce qui a été tapé, conseil)]. Motifs lus pareil par Python et JavaScript.
CONSEILS = {
    "Les droits": [(r"^ls +-\S*l", "Là, tu vois le dossier coffre, mais pas ce qu'il y a dedans. Entre d'abord dedans avec cd.")],
    "Lire le secret": [(r"chmod.*(ouvrir|tresor)", "Presque ! Mais le fichier à lire, c'est secret.txt."),
                       (r"chmod +[ugoa]*[+=][wx]*r[wx]* +secret", "C'est bon, tu as le droit r ! Maintenant, lis secret.txt."),
                       (r"chmod +[ugoa]*[+=][rw]*x", "x donne le droit de lancer. Pour lire, il faut une autre lettre : r.")],
    "Lancer le script": [(r"chmod.*(secret|tresor)", "Presque ! Mais le script à lancer, c'est ouvrir.sh."),
                         (r"chmod +[ugoa]*[+=][rw]*x[rw]* +ouvrir", "C'est bon, tu as le droit x ! Maintenant, lance-le avec ./ devant son nom."),
                         (r"chmod +[ugoa]*[+=][rw]+ ", "Pour lancer un script, il faut la lettre x."), (r"^(sh |bash )?ouvrir\.sh", "Mets ./ devant : ça veut dire « ici, dans ce dossier ».")],
    "Le premier dessin": [(r"chmod +[ugoa]*[+=][wx]*r[wx]* +dessin", "C'est bon, tu as le droit r ! Maintenant, lis dessin.txt."),
                          (r"chmod +[ugoa]*[+=][rw]*x", "x donne le droit de lancer. Pour lire, il faut une autre lettre : r.")],
}
# Comment lire ce que la commande affiche (montré une fois la mission réussie).
LIRE = {
    "ls -l": [("-", "au début : un fichier (d = un dossier)"), ("rw-", "tes droits à toi : lire, écrire"), ("r--", "puis ceux de ton groupe"), ("r--", "puis ceux des autres"), ("octet", "le propriétaire"), ("62", "la taille")],
}

# Le carnet : chaque commande apprise, avec ce qu'elle fait et un exemple.
CARNET = {
    "pwd": ("affiche le dossier où tu es", "pwd"),
    "ls": ("liste ce qu'il y a dans un dossier", "ls"),
    "ls -a": ("liste aussi les fichiers cachés (ceux qui commencent par un point)", "ls -a"),
    "cd": ("entre dans un dossier ; cd .. remonte d'un cran, cd ~ rentre à la maison", "cd cave"),
    "cat": ("affiche le contenu d'un fichier", "cat note.txt"),
    "ls -l": ("liste avec les détails : droits, propriétaire, taille", "ls -l"),
    "chmod": ("change les droits d'un fichier (r lire, w écrire, x exécuter)", "chmod +x ouvrir.sh"),
    "./": ("lance un script qui est dans le dossier où tu es", "./ouvrir.sh"),
    "sudo": ("lance une commande en tant qu'administrateur (root)", "sudo chown octet tresor.txt"),
    "chown": ("change le propriétaire d'un fichier (il faut être root)", "sudo chown octet tresor.txt"),
    "head": ("affiche le début d'un fichier (10 lignes, ou -n 3)", "head -n 3 livre.txt"),
    "grep": ("cherche un mot dans un fichier", 'grep "clé" livre.txt'),
    "grep -r": ("cherche un mot dans tous les fichiers d'un dossier", 'grep -r "rouge" .'),
    "find": ("cherche des fichiers par leur nom", 'find . -name "*.carte"'),
    "wc -l": ("compte les lignes d'un fichier", "wc -l registre.txt"),
    "|": ("le tuyau : envoie la sortie d'une commande dans la suivante", "cat registre.txt | grep Camille"),
    "ip a": ("montre tes adresses réseau", "ip a"),
    "ping": ("vérifie qu'une machine répond", "ping 192.168.1.1"),
    "nmap": ("liste les machines et les ports ouverts (seulement sur ton réseau !)", "nmap 192.168.1.0/24"),
    "ssh": ("se connecte à une autre machine", "ssh octet@192.168.1.42"),
    "mkdir": ("crée un dossier", "mkdir sac"),
    "mv": ("déplace ou renomme un fichier", "mv cle.txt sac/"),
    "touch": ("crée un fichier vide", "touch journal.txt"),
}


def mission(titre, octet, but, indice, solution, test, apprend=(), bravo="Bravo !"):
    return {"titre": titre, "octet": octet, "but": but, "indice": indice, "solution": solution,
            "test": test, "apprend": list(apprend), "bravo": bravo}


# ---------------------------------------------------------------- chapitre 1
CAVE = {
    "lisez-moi.txt": "Bienvenue dans la cave d'Octet.\nIci, tout se fait au clavier.",
    "cave": {
        "etagere": {"note.txt": "Le mot du coffre est : MINITEL\n(ne le dis à personne)", "bocal.txt": "Un vieux bocal de bits."},
        "caisse": {"cables.txt": "Des câbles, des câbles, encore des câbles."},
        ".cle": "Clé cachée n°1 : bravo, tu as trouvé le fichier caché !",
    },
}

CH1 = [
    mission("Où suis-je ?",
            "Salut ! Moi c'est Octet. Je suis perdu dans ma propre cave... Tu peux m'aider ? D'abord : où sommes-nous ?",
            "Affiche le dossier où tu es.", "La commande s'appelle pwd (print working directory).",
            ["pwd"], lambda m: m.a_tape("pwd"), ["pwd"],
            "On est dans /home/octet : c'est ma maison !"),
    mission("Regarde autour",
            "Bon, on est chez moi. Mais qu'est-ce qu'il y a ici ?",
            "Liste ce qu'il y a dans le dossier.", "Deux lettres : ls (list).",
            ["ls"], lambda m: m.a_tape("ls"), ["ls"],
            "Un fichier et un dossier : cave/. Le / veut dire dossier."),
    mission("Descends à la cave",
            "La cave, c'est par là. Tu entres ?",
            "Entre dans le dossier cave.", "cd veut dire change directory : cd cave",
            ["cd cave"], lambda m: m.cwd == "/home/octet/cave", ["cd"],
            "Regarde ton invite : elle dit maintenant ~/cave."),
    mission("Le mot du coffre",
            "Quelque part sur une étagère, j'ai noté le mot du coffre. Tu peux le lire ?",
            "Trouve la note et lis-la.", "Va dans etagere avec cd, regarde avec ls, puis lis avec cat note.txt",
            ["cd etagere", "cat note.txt"], lambda m: m.a_vu("MINITEL"), ["cat"],
            "MINITEL ! Évidemment, je suis né dedans."),
    mission("Le fichier caché",
            "Il paraît qu'une clé est cachée dans la cave. Les fichiers cachés commencent par un point.",
            "Remonte dans cave, trouve le fichier caché et lis-le.",
            "cd .. remonte d'un cran. ls -a montre les fichiers cachés. Puis cat .cle",
            ["cd ..", "ls -a", "cat .cle"], lambda m: m.a_vu("Clé cachée n°1"), ["ls -a"],
            "Tu as la clé ! Prochaine étape : le coffre."),
]

# ---------------------------------------------------------------- chapitre 2
COFFRE = {
    "coffre": {
        "ouvrir.sh": ("echo Clic... clac...\necho Le coffre s'ouvre !\necho Code : CLAC", "rw-r--r--"),
        "secret.txt": ("Le secret d'Octet : j'ai peur des aimants.", "-w-------"),
        "tresor.txt": ("Le trésor : une disquette dorée de 1984.", "rw-------", "root"),
    },
}

CH2 = [
    mission("Les droits",
            "Voici mon coffre. Chaque fichier a des droits : qui peut lire, écrire, lancer. Regardons-les.",
            "Entre d'abord dans le dossier coffre. Ensuite, affiche les détails des fichiers.",
            "cd coffre, puis ls -l. Les lettres r w x = lire, écrire, exécuter.",
            ["cd coffre", "ls -l"], lambda m: m.a_montre("secret.txt", "ls", "-l"), ["ls -l"],
            "Tu vois les rw- et r-- ? Ce sont les droits."),
    mission("Lire le secret",
            "Mon secret.txt ne se laisse pas lire... il manque le r !",
            "Donne-toi le droit de lire secret.txt, puis lis-le.",
            "chmod +r secret.txt (+ = ajouter, r = lire), puis cat secret.txt",
            ["chmod +r secret.txt", "cat secret.txt"], lambda m: m.a_vu("peur des aimants"), ["chmod"],
            "Chut ! Ne le répète pas aux aimants."),
    mission("Lancer le script",
            "ouvrir.sh est un petit programme. Mais il n'a pas le droit d'être lancé.",
            "Rends ouvrir.sh exécutable puis lance-le.",
            "chmod +x ouvrir.sh, puis ./ouvrir.sh (le ./ veut dire : ici)",
            ["chmod +x ouvrir.sh", "./ouvrir.sh"], lambda m: m.a_vu("Le coffre s'ouvre"), ["./"],
            "Clic clac ! Le coffre est ouvert."),
    mission("Le trésor de root",
            "Le trésor appartient à root, l'administrateur. Même chmod ne marche pas pour nous...",
            "Deviens propriétaire de tresor.txt, puis lis-le.",
            "Seul root peut changer le propriétaire : sudo chown octet tresor.txt, puis cat tresor.txt",
            ["sudo chown octet tresor.txt", "cat tresor.txt"], lambda m: m.a_vu("disquette dorée"), ["sudo", "chown"],
            "Une disquette dorée ! Avec sudo, fais toujours attention : c'est le mode tout-puissant."),
]

# ---------------------------------------------------------------- chapitre 3
LIVRE = "\n".join([
    "Le grand livre du terminal", "Chapitre premier : le prompt", "Tout commence par un dollar.",
    "Le dollar attend tes ordres.", "Il ne juge jamais tes fautes de frappe.", "Sous la troisième dalle, la clé de la bibliothèque.",
    "Les commandes sont de petits mots.", "Chaque mot fait une seule chose.", "Mais il la fait bien.", "Fin du chapitre premier.",
    "Chapitre deux : les tuyaux", "Un tuyau relie deux commandes.",
])
REGISTRE = "\n".join(f"{j:02d}/12 - {n}" for j, n in enumerate(
    ["Camille", "Octet", "Sica", "Camille", "Noé", "Octet", "Lina", "Camille", "Yanis", "Octet", "Sica", "Camille", "Inès", "Octet"], 1))
BIBLIO = {
    "bibliotheque": {
        "livre.txt": LIVRE,
        "registre.txt": REGISTRE,
        "rayons": {
            "histoire": {"minitel.txt": "En 1984, le Minitel parlait en 3615.", "plan.carte": "Carte : sortie par le nord."},
            "sciences": {"bits.txt": "Un octet vaut huit bits.\nLe livre rouge est au rayon poesie.", "atome.txt": "Rien à voir ici."},
            "poesie": {"rouge.txt": "Le livre rouge dit : le mot final est TUYAU.", "vers.txt": "Le curseur clignote, la nuit est douce.", "tresor.carte": "Carte : le trésor est derrière le livre rouge."},
        },
    },
}

CH3 = [
    mission("Juste le début",
            "Bienvenue à la bibliothèque. Le grand livre est trop long, regardons seulement le début.",
            "Entre dans bibliotheque et affiche les 3 premières lignes de livre.txt.",
            "cd bibliotheque, puis head -n 3 livre.txt",
            ["cd bibliotheque", "head -n 3 livre.txt"], lambda m: any(m.a_montre("Tout commence par un dollar", "head", *x, "livre.txt") for x in (("-n", "3"), ("-3",))),
            ["head"], "head = la tête du fichier. tail montre la queue."),
    mission("Chercher un mot",
            "Le livre parle d'une clé quelque part. Pas envie de tout lire !",
            "Trouve la ligne qui contient le mot clé dans livre.txt.",
            'grep "clé" livre.txt (grep cherche un mot et montre seulement les lignes qui le contiennent)',
            ['grep "clé" livre.txt'], lambda m: m.a_montre("Sous la troisième dalle", "grep"), ["grep"],
            "Une seule ligne au lieu de tout le livre : c'est ça, grep."),
    mission("Dans tous les rayons",
            "Quelqu'un parle d'un livre rouge, mais dans quel rayon ?",
            "Cherche le mot rouge dans tous les fichiers des rayons.",
            'grep -r "rouge" rayons   (-r = dans tous les sous-dossiers)',
            ['grep -r "rouge" rayons'], lambda m: m.a_montre("le mot final est TUYAU", "grep", "-r"), ["grep -r"],
            "Le mot final est TUYAU. Retiens-le bien !"),
    mission("Les cartes",
            "Il y a des cartes au trésor cachées dans les rayons. Leur nom finit par .carte",
            "Trouve tous les fichiers qui finissent par .carte",
            'find . -name "*.carte"   (l\'étoile veut dire : n\'importe quoi)',
            ['find . -name "*.carte"'], lambda m: m.a_montre("tresor.carte", "find"), ["find"],
            "Deux cartes trouvées !"),
    mission("Compter les visites",
            "Combien de fois Camille est venue à la bibliothèque ? Le registre le sait.",
            "Compte les lignes qui contiennent le mot Camille dans registre.txt. Puis tape reponse suivi du nombre trouvé (ex : reponse 7).",
            "grep Camille registre.txt | wc -l   (le | envoie le résultat de grep dans wc). Puis reponse 4",
            ["grep Camille registre.txt | wc -l", "reponse 4"], lambda m: m.reponse == "4", ["wc -l", "|"],
            "4 visites ! Tu viens d'utiliser ton premier tuyau."),
]

# ---------------------------------------------------------------- chapitre 4
RESEAU = {
    "moi": "192.168.1.20",
    "192.168.1.1": {"nom": "box", "ports": [("53", "domain"), ("80", "http")], "arbre": {}},
    "192.168.1.15": {"nom": "imprimante", "ports": [("631", "ipp")], "arbre": {}},
    "192.168.1.42": {"nom": "phare", "ports": [("22", "ssh"), ("80", "http")], "user": "octet",
                     "arbre": {"bienvenue.txt": "Tu es sur le phare.", "lanterne": {"drapeau.txt": "DRAPEAU{octet-a-trouve-le-phare}"}}},
}
PORT = {"carnet-de-bord.txt": "Le phare du port garde le dernier drapeau.\nIl écoute sur le port 22 (ssh)."}

CH4 = [
    mission("Mon adresse",
            "On arrive au port ! Sur un réseau, chaque machine a une adresse. Quelle est la tienne ?",
            "Affiche tes adresses réseau.", "ip a (a = address). Cherche la ligne inet de eth0.",
            ["ip a"], lambda m: m.a_tape("ip"), ["ip a"],
            "192.168.1.20 : c'est toi sur le réseau."),
    mission("Toc toc",
            "La box du port est à l'adresse 192.168.1.1. Est-ce qu'elle répond ?",
            "Vérifie que 192.168.1.1 répond.", "ping 192.168.1.1",
            ["ping 192.168.1.1"], lambda m: m.a_vu(" 0 % de perte"), ["ping"],
            "Elle répond ! 0 % de perte, la ligne est bonne."),
    mission("Qui est là ?",
            "Quelles autres machines y a-t-il dans le port ? Attention : ça se fait seulement sur ton réseau ou un labo autorisé.",
            "Liste les machines du réseau 192.168.1.0/24.", "nmap 192.168.1.0/24  (/24 = les 256 adresses du quartier)",
            ["nmap 192.168.1.0/24"], lambda m: m.a_vu("phare (192.168.1.42)"), ["nmap"],
            "Une box, une imprimante... et un phare !"),
    mission("Les portes du phare",
            "Regardons quelles portes (ports) sont ouvertes sur le phare.",
            "Scanne la machine 192.168.1.42.", "nmap 192.168.1.42",
            ["nmap 192.168.1.42"], lambda m: m.a_montre("22/tcp", "nmap", "192.168.1.42"), [],
            "Le port 22 est ouvert : c'est ssh, la porte pour se connecter."),
    mission("Monter au phare",
            "Connecte-toi au phare avec l'utilisateur octet, et trouve le drapeau.",
            "Connecte-toi en ssh, trouve drapeau.txt et lis-le.",
            "ssh octet@192.168.1.42, puis find . -name drapeau.txt, puis cat lanterne/drapeau.txt",
            ["ssh octet@192.168.1.42", "find . -name drapeau.txt", "cat lanterne/drapeau.txt"],
            lambda m: m.a_vu("DRAPEAU{octet-a-trouve-le-phare}"), ["ssh"],
            "DRAPEAU trouvé ! Tu as fait ton premier mini-CTF. Tape exit pour rentrer."),
]

CHAPITRES = [
    {"nom": "La cave", "cmd": "ls  cd  pwd  cat", "arbre": CAVE, "hote": "cave", "missions": CH1, "code": "BIT-CAVE"},
    {"nom": "Le coffre", "cmd": "chmod  chown  sudo", "arbre": COFFRE, "hote": "coffre", "missions": CH2, "code": "CLAC-84"},
    {"nom": "La bibliothèque", "cmd": "head  grep  find  wc", "arbre": BIBLIO, "hote": "biblio", "missions": CH3, "code": "TUYAU-3"},
    {"nom": "Le port", "cmd": "ip  ping  nmap  ssh", "arbre": PORT, "hote": "port", "missions": CH4, "code": "PHARE-42", "reseau": RESEAU},
]

# ---------------------------------------------------------------- défis du jour
SAC = {"defi": {"cle.txt": "une clé", "journal.txt": "\n".join(f"ligne {i}" for i in range(1, 18)),
                "notes": {"a.txt": "rien", "b.txt": "le code est 7351", "c.txt": "rien non plus"},
                ".surprise": "Surprise ! Tu connais ls -a."}}
DEFIS = [
    mission("Défi : le sac", "Défi du jour ! Range la clé dans un sac.", "Dans defi, crée un dossier sac et mets-y cle.txt.",
            "cd defi, mkdir sac, mv cle.txt sac/", ["cd defi", "mkdir sac", "mv cle.txt sac/"],
            lambda m: m.trouve("/home/octet/defi/sac/cle.txt") is not None, ["mkdir", "mv"], "Clé rangée !"),
    mission("Défi : compter", "Défi du jour ! Combien de lignes dans le journal ?", "Compte les lignes de defi/journal.txt. Puis tape reponse suivi du nombre trouvé (ex : reponse 7).",
            "wc -l defi/journal.txt puis reponse 17", ["wc -l defi/journal.txt", "reponse 17"],
            lambda m: m.reponse == "17", ["wc -l"], "17, c'est ça !"),
    mission("Défi : le code", "Défi du jour ! Un code se cache dans les notes.", "Trouve le code dans defi/notes. Puis tape reponse suivi du code trouvé (ex : reponse 1234).",
            'grep -r "code" defi/notes puis reponse 7351', ['grep -r "code" defi/notes', "reponse 7351"],
            lambda m: m.reponse == "7351", ["grep -r"], "7351 ! Bien cherché."),
    mission("Défi : la surprise", "Défi du jour ! Il y a une surprise cachée dans defi.", "Trouve la surprise et lis-la.",
            "ls -a defi puis cat defi/.surprise", ["ls -a defi", "cat defi/.surprise"],
            lambda m: m.a_vu("Surprise !"), ["ls -a"], "Surprise trouvée !"),
    mission("Défi : le journal", "Défi du jour ! Crée ton propre journal.", "Dans defi, crée un fichier vide nommé mon-journal.txt",
            "touch defi/mon-journal.txt", ["touch defi/mon-journal.txt"],
            lambda m: m.trouve("/home/octet/defi/mon-journal.txt") is not None, ["touch"], "Journal créé !"),
]

# ---------------------------------------------------------------- les dossiers de Camille (24/12)
# Chaque chapitre de l'Aventure Octet donne un code (affiché sous les bits). Ici : deverrouille CODE ouvre un dossier,
# puis une petite mission apprend une commande pour lire ce qu'il cache. L'ordre suit le journal de Camille, 1984.
CARNET["tail"] = ("affiche la fin d'un fichier (10 lignes, ou -n 1)", "tail -n 1 journal.txt")
CENTRAL = {"10.0.0.7": {"nom": "central", "user": "camille", "ports": [("22", "ssh")],
                        "arbre": {"message.txt": "Message laissé sur le serveur du central PTT, 13 nov. 1984 :\nLe Silence grossit dans le réseau. Il efface tout ce qui parle.\nOctet est le seul programme qu'il n'arrive pas à faire taire."}}}

def dossier(n, code, nom, rep, arbre, titre, but, indice, solution, test, apprend, bravo):
    return {"n": n, "code": code, "nom": nom, "rep": rep, "arbre": arbre,
            "mission": mission(titre, f"Dossier {n} : {nom}. " + but, but, indice, solution, test, apprend, bravo)}

DOSSIERS_CAMILLE = [
    dossier(1, "MINITEL-84", "Le Minitel", "1-minitel",
            {"photo.txt": "[photo] Un Minitel beige posé sur la toile cirée de la cuisine.",
             ".dos-photo.txt": "Au dos, au crayon : « 3 sept. 1984. Papa a ramené le Minitel. Je vais lui apprendre à parler. »"},
            "Le dos de la photo", "Le dos de la photo est caché. Entre dans 1-minitel et lis-le.",
            "cd 1-minitel, puis ls -a (les fichiers cachés commencent par un point), puis cat .dos-photo.txt",
            ["cd 1-minitel", "ls -a", "cat .dos-photo.txt"], lambda m: m.a_vu("Papa a ramené le Minitel"), ["ls -a"],
            "Le 3 septembre 1984 : tout commence là."),
    dossier(2, "CAFE-7H", "La cuisine", "2-cuisine",
            {"journal.txt": "12 sept. 1984, 7 h. Café de maman, et je code avant l'école.\nJ'ai trouvé un nom : Octet. Huit bits, comme une lettre.\nIl ne sait dire que « O » pour l'instant.\n" + "\n".join(f"(ligne {i} : des calculs, des ratures)" for i in range(4, 31))},
            "Le début du journal", "Le journal fait 30 lignes. Lis seulement les 3 premières.",
            "cd 2-cuisine, puis head -n 3 journal.txt",
            ["cd 2-cuisine", "head -n 3 journal.txt"], lambda m: m.a_montre("Il ne sait dire que", "head"), ["head"],
            "Octet ne savait dire que « O »... comme son code de réveil !"),
    dossier(3, "CRAYON-8", "Premier dessin d'Octet", "3-dessin",
            {"dessin.txt": ("   .---.\n  | o o |   OCTET v0.1\n  |  -  |   (dessiné le 20 sept.)\n   '---'\n    |_|", "-w-------")},
            "Le premier dessin", "Le dessin ne se laisse pas lire : il manque le droit r.",
            "cd 3-dessin, puis chmod +r dessin.txt, puis cat dessin.txt",
            ["cd 3-dessin", "chmod +r dessin.txt", "cat dessin.txt"], lambda m: m.a_vu("OCTET v0.1"), ["chmod"],
            "C'est moi ! Enfin... la toute première version."),
    dossier(4, "ECOLE-11", "Rue de l'école", "4-ecole",
            {"cahier.txt": "\n".join(["Dictée du 4 oct. : les feuilles tombent.", "Récré : on a joué aux billes.", "Calcul : 12 x 8 = 96.",
                                      "Dans la marge : Octet a dit son premier mot, « MAMAN ». J'ai tout montré à Mme Robert.",
                                      "Histoire : les rois de France.", "Devoir : apprendre la poésie."])},
            "La marge du cahier", "Dans le cahier d'école, une ligne parle d'Octet. Trouve-la sans tout lire.",
            'cd 4-ecole, puis grep "Octet" cahier.txt',
            ["cd 4-ecole", 'grep "Octet" cahier.txt'], lambda m: m.a_montre("premier mot", "grep", "Octet"), ["grep"],
            "Mon premier mot... je ne m'en souvenais plus."),
    dossier(5, "PORT-3615", "Station Port 3615", "5-station",
            {"quai": {"banc": {"aller.ticket": "Ticket de métro, 2 nov. 1984. Au dos : « Le signal vient du serveur 3615. J'y vais ce soir. »"},
                      "poubelle": {"journal-gratuit.txt": "Rien d'intéressant."}},
             "plan.txt": "Plan de la station : quai, banc, poubelle."},
            "Le ticket perdu", "Un ticket de métro est caché quelque part dans la station. Cherche-le par son nom, puis lis-le.",
            'cd 5-station, puis find . -name "*.ticket", puis cat avec le chemin trouvé',
            ["cd 5-station", 'find . -name "*.ticket"', "cat quai/banc/aller.ticket"], lambda m: m.a_vu("Le signal vient du serveur 3615"), ["find"],
            "Camille savait déjà d'où venait le signal."),
    dossier(6, "SEINE-23", "Bord de Seine", "6-seine",
            {"bouteilles.txt": "\n".join(["Bouteille 1 : je suis passée par ici.", "Bouteille 2 : l'eau est froide.", "Bouteille 3 : Octet, suis la Seine.",
                                          "Bouteille 4 : le pont Neuf.", "Bouteille 5 : le courant est fort.", "Bouteille 6 : presque arrivée.", "Bouteille 7 : le serveur est là-bas."])},
            "Les bouteilles", "Camille a jeté des messages en bouteille. Combien ? Compte les lignes, puis tape reponse suivi du nombre trouvé (ex : reponse 12).",
            "cd 6-seine, puis wc -l bouteilles.txt, puis reponse 7",
            ["cd 6-seine", "wc -l bouteilles.txt", "reponse 7"], lambda m: m.reponse == "7", ["wc -l"],
            "7 bouteilles : je les ai toutes trouvées dans la Seine !"),
    dossier(7, "PTT-1984", "Le central PTT", "7-central",
            {"photo.txt": "[photo] La grande salle du central téléphonique, des rangées de fiches.",
             "dos-photo.txt": "Au dos : « Le central répond à l'adresse 10.0.0.7. Là-bas, mon nom est camille. »"},
            "Le serveur du central", "Lis le dos de la photo, puis connecte-toi au central et lis le message.",
            "cd 7-central, cat dos-photo.txt, puis ssh camille@10.0.0.7, puis cat message.txt",
            ["cd 7-central", "cat dos-photo.txt", "ssh camille@10.0.0.7", "cat message.txt"], lambda m: m.a_vu("le seul programme"), ["ssh"],
            "Le seul programme que le Silence ne peut pas faire taire... c'est moi. Tape exit pour rentrer."),
    dossier(8, "NUIT-2340", "14 nov. 23 h 40", "8-nuit",
            {"journal-1984.txt": "\n".join(["3 sept. : le Minitel arrive.", "12 sept. : Octet a un nom.", "20 sept. : premier dessin.", "4 oct. : premier mot.",
                                            "2 nov. : le Silence efface les messages.", "13 nov. : il approche du réseau de la maison.",
                                            "14 nov. 1984, 23 h 40 : je cache Octet dans la prise. S'il se réveille un jour, qu'il me retrouve."])},
            "La dernière page", "Le journal de 1984 s'arrête une nuit de novembre. Lis seulement la dernière ligne.",
            "cd 8-nuit, puis tail -n 1 journal-1984.txt",
            ["cd 8-nuit", "tail -n 1 journal-1984.txt"], lambda m: m.a_montre("je cache Octet dans la prise", "tail"), ["tail"],
            "Elle m'a caché pour me protéger. Et tu m'as retrouvé."),
]

MISSION_CODE = mission("Le cadenas", "Camille a laissé 8 dossiers sous cadenas. Chaque chapitre de l'Aventure Octet t'a donné un code : il est sous les bits, à la fin du chapitre.",
                       "Tape deverrouille suivi d'un code de l'Aventure.", "Par exemple : deverrouille MINITEL-84. ls montre les dossiers encore fermés (.verrou).",
                       ["deverrouille MINITEL-84"], lambda m: m.ouvert is not None, [], "Clic ! Le cadenas saute.")

def monde_camille(ouverts):
    """Le dossier de Camille : les dossiers déjà ouverts, les autres en fichiers .verrou."""
    from monde import Monde
    arbre = {"lisez-moi.txt": "Les dossiers de Camille, 1984.\nUn code par chapitre de l'Aventure Octet. Tape : deverrouille CODE"}
    for d in DOSSIERS_CAMILLE:
        if d["code"] in ouverts: arbre[d["rep"]] = d["arbre"]
        else: arbre[d["rep"] + ".verrou"] = f"🔒 Dossier {d['n']} verrouillé. Son code est donné à la fin du chapitre {d['n']} de l'Aventure."
    m = Monde({"dossiers-camille": arbre}, cwd="/home/octet/dossiers-camille", hote="camille", reseau=CENTRAL)
    m.serrures = {d["code"]: d for d in DOSSIERS_CAMILLE}
    return m
