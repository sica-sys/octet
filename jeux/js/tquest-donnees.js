// Fabriqué par terminal/exporte-web.py à partir de terminal/missions.py : ne pas modifier à la main.
const TQ = {
 "carnet": {
  "pwd": [
   "affiche le dossier où tu es",
   "pwd"
  ],
  "ls": [
   "liste ce qu'il y a dans un dossier",
   "ls"
  ],
  "ls -a": [
   "liste aussi les fichiers cachés (ceux qui commencent par un point)",
   "ls -a"
  ],
  "cd": [
   "entre dans un dossier ; cd .. remonte d'un cran, cd ~ rentre à la maison",
   "cd cave"
  ],
  "cat": [
   "affiche le contenu d'un fichier",
   "cat note.txt"
  ],
  "ls -l": [
   "liste avec les détails : droits, propriétaire, taille",
   "ls -l"
  ],
  "chmod": [
   "change les droits d'un fichier (r lire, w écrire, x exécuter)",
   "chmod +x ouvrir.sh"
  ],
  "./": [
   "lance un script qui est dans le dossier où tu es",
   "./ouvrir.sh"
  ],
  "sudo": [
   "lance une commande en tant qu'administrateur (root)",
   "sudo chown octet tresor.txt"
  ],
  "chown": [
   "change le propriétaire d'un fichier (il faut être root)",
   "sudo chown octet tresor.txt"
  ],
  "head": [
   "affiche le début d'un fichier (10 lignes, ou -n 3)",
   "head -n 3 livre.txt"
  ],
  "grep": [
   "cherche un mot dans un fichier",
   "grep \"clé\" livre.txt"
  ],
  "grep -r": [
   "cherche un mot dans tous les fichiers d'un dossier",
   "grep -r \"rouge\" ."
  ],
  "find": [
   "cherche des fichiers par leur nom",
   "find . -name \"*.carte\""
  ],
  "wc -l": [
   "compte les lignes d'un fichier",
   "wc -l registre.txt"
  ],
  "|": [
   "le tuyau : envoie la sortie d'une commande dans la suivante",
   "cat registre.txt | grep Camille"
  ],
  "ip a": [
   "montre tes adresses réseau",
   "ip a"
  ],
  "ping": [
   "vérifie qu'une machine répond",
   "ping 192.168.1.1"
  ],
  "nmap": [
   "liste les machines et les ports ouverts (seulement sur ton réseau !)",
   "nmap 192.168.1.0/24"
  ],
  "ssh": [
   "se connecte à une autre machine",
   "ssh octet@192.168.1.42"
  ],
  "mkdir": [
   "crée un dossier",
   "mkdir sac"
  ],
  "mv": [
   "déplace ou renomme un fichier",
   "mv cle.txt sac/"
  ],
  "touch": [
   "crée un fichier vide",
   "touch journal.txt"
  ],
  "tail": [
   "affiche la fin d'un fichier (10 lignes, ou -n 1)",
   "tail -n 1 journal.txt"
  ]
 },
 "syntaxe": {
  "pwd": "pwd",
  "ls": "ls",
  "ls -a": "ls -a",
  "ls -l": "ls -l",
  "cd": "cd DOSSIER   (cd .. pour remonter)",
  "cat": "cat FICHIER",
  "chmod": "chmod +x FICHIER",
  "./": "./SCRIPT",
  "sudo": "sudo COMMANDE",
  "chown": "chown NOM FICHIER",
  "head": "head -n NOMBRE FICHIER",
  "grep": "grep \"MOT\" FICHIER",
  "grep -r": "grep -r \"MOT\" DOSSIER",
  "find": "find . -name \"MOTIF\"",
  "wc -l": "wc -l FICHIER",
  "|": "COMMANDE1 | COMMANDE2",
  "ip a": "ip a",
  "ping": "ping ADRESSE",
  "nmap": "nmap ADRESSE",
  "ssh": "ssh NOM@ADRESSE",
  "mkdir": "mkdir DOSSIER",
  "mv": "mv FICHIER DOSSIER/",
  "touch": "touch FICHIER",
  "tail": "tail -n NOMBRE FICHIER",
  "reponse": "reponse TON-RÉSULTAT"
 },
 "exemple": {
  "pwd": "pwd",
  "ls": "ls",
  "ls -a": "ls -a",
  "ls -l": "ls -l",
  "cd": "cd musique",
  "cat": "cat courses.txt",
  "chmod": "chmod +x lancer.sh",
  "./": "./lancer.sh",
  "sudo": "sudo ls /root",
  "chown": "sudo chown lea photo.png",
  "head": "head -n 5 recette.txt",
  "grep": "grep \"chat\" histoire.txt",
  "grep -r": "grep -r \"bleu\" photos",
  "find": "find . -name \"*.jpg\"",
  "wc -l": "wc -l liste.txt",
  "|": "cat liste.txt | grep pomme",
  "ip a": "ip a",
  "ping": "ping 10.0.0.1",
  "nmap": "nmap 10.0.0.5",
  "ssh": "ssh lea@10.0.0.7",
  "mkdir": "mkdir photos",
  "mv": "mv photo.png photos/",
  "touch": "touch notes.txt",
  "tail": "tail -n 2 journal.txt",
  "reponse": "reponse 12"
 },
 "detail": {
  "pwd": [
   [
    "pwd",
    "print working directory : affiche le dossier où tu es"
   ]
  ],
  "ls": [
   [
    "ls",
    "list : la liste"
   ]
  ],
  "ls -a": [
   [
    "ls",
    "list : la liste"
   ],
   [
    "-",
    "annonce une option"
   ],
   [
    "a",
    "all : tout, même les fichiers cachés"
   ]
  ],
  "ls -l": [
   [
    "ls",
    "list : la liste"
   ],
   [
    "-",
    "annonce une option"
   ],
   [
    "l",
    "long : avec les détails (la lettre L, pas le chiffre 1)"
   ]
  ],
  "cd": [
   [
    "cd",
    "change directory : change de dossier"
   ],
   [
    "..",
    "le dossier du dessus"
   ]
  ],
  "cat": [
   [
    "cat",
    "affiche le contenu du fichier"
   ]
  ],
  "chmod": [
   [
    "ch",
    "change : changer"
   ],
   [
    "mod",
    "mode : les droits"
   ],
   [
    "+",
    "ajoute un droit (- l'enlève)"
   ],
   [
    "r",
    "read : lire"
   ],
   [
    "w",
    "write : écrire"
   ],
   [
    "x",
    "execute : lancer"
   ]
  ],
  "./": [
   [
    ".",
    "le dossier où tu es"
   ],
   [
    "/",
    "puis le nom du script à lancer"
   ]
  ],
  "sudo": [
   [
    "sudo",
    "fais-le en administrateur (root)"
   ]
  ],
  "chown": [
   [
    "ch",
    "change : changer"
   ],
   [
    "own",
    "owner : le propriétaire"
   ]
  ],
  "head": [
   [
    "head",
    "la tête : le début du fichier"
   ],
   [
    "-n",
    "number : le nombre de lignes"
   ]
  ],
  "tail": [
   [
    "tail",
    "la queue : la fin du fichier"
   ],
   [
    "-n",
    "number : le nombre de lignes"
   ]
  ],
  "grep": [
   [
    "grep",
    "cherche un mot dans du texte"
   ],
   [
    "\" \"",
    "entourent le mot cherché"
   ]
  ],
  "grep -r": [
   [
    "grep",
    "cherche un mot dans du texte"
   ],
   [
    "-r",
    "recursive : dans tous les sous-dossiers"
   ]
  ],
  "find": [
   [
    "find",
    "trouve des fichiers"
   ],
   [
    ".",
    "à partir du dossier où tu es"
   ],
   [
    "-name",
    "le nom à chercher"
   ],
   [
    "*",
    "n'importe quoi"
   ]
  ],
  "wc -l": [
   [
    "wc",
    "word count : compte"
   ],
   [
    "-l",
    "lines : les lignes"
   ]
  ],
  "|": [
   [
    "|",
    "le tuyau : donne le résultat à la commande suivante"
   ]
  ],
  "ip a": [
   [
    "ip",
    "les réglages du réseau"
   ],
   [
    "a",
    "address : les adresses"
   ]
  ],
  "ping": [
   [
    "ping",
    "envoie un petit message et attend la réponse"
   ]
  ],
  "nmap": [
   [
    "nmap",
    "network map : la carte du réseau"
   ],
   [
    "/24",
    "les 256 adresses du quartier"
   ]
  ],
  "ssh": [
   [
    "ssh",
    "secure shell : un terminal à distance"
   ],
   [
    "@",
    "« chez » : quelqu'un @ une machine"
   ]
  ],
  "mkdir": [
   [
    "mkdir",
    "make directory : crée un dossier"
   ]
  ],
  "mv": [
   [
    "mv",
    "move : déplace"
   ]
  ],
  "touch": [
   [
    "touch",
    "crée un fichier vide"
   ]
  ],
  "Lancer le script": [
   [
    "+",
    "ajoute un droit"
   ],
   [
    "x",
    "execute : lancer"
   ],
   [
    ".",
    "le dossier où tu es"
   ],
   [
    "/",
    "puis le nom du script"
   ]
  ],
  "Les portes du phare": [
   [
    "nmap",
    "une seule adresse : montre ses portes (ports)"
   ]
  ]
 },
 "lire": {
  "ls -l": [
   [
    "-",
    "au début : un fichier (d = un dossier)"
   ],
   [
    "rw-",
    "tes droits à toi : lire, écrire"
   ],
   [
    "r--",
    "puis ceux de ton groupe"
   ],
   [
    "r--",
    "puis ceux des autres"
   ],
   [
    "octet",
    "le propriétaire"
   ],
   [
    "62",
    "la taille"
   ]
  ]
 },
 "conseils": {
  "Les droits": [
   [
    "^ls +-\\S*l",
    "Là, tu vois le dossier coffre, mais pas ce qu'il y a dedans. Entre d'abord dedans avec cd."
   ]
  ],
  "Lire le secret": [
   [
    "chmod.*(ouvrir|tresor)",
    "Presque ! Mais le fichier à lire, c'est secret.txt."
   ],
   [
    "chmod +[ugoa]*[+=][wx]*r[wx]* +secret",
    "C'est bon, tu as le droit r ! Maintenant, lis secret.txt."
   ],
   [
    "chmod +[ugoa]*[+=][rw]*x",
    "x donne le droit de lancer. Pour lire, il faut une autre lettre : r."
   ]
  ],
  "Lancer le script": [
   [
    "chmod.*(secret|tresor)",
    "Presque ! Mais le script à lancer, c'est ouvrir.sh."
   ],
   [
    "chmod +[ugoa]*[+=][rw]*x[rw]* +ouvrir",
    "C'est bon, tu as le droit x ! Maintenant, lance-le avec ./ devant son nom."
   ],
   [
    "chmod +[ugoa]*[+=][rw]+ ",
    "Pour lancer un script, il faut la lettre x."
   ],
   [
    "^(sh |bash )?ouvrir\\.sh",
    "Mets ./ devant : ça veut dire « ici, dans ce dossier »."
   ]
  ],
  "Le premier dessin": [
   [
    "chmod +[ugoa]*[+=][wx]*r[wx]* +dessin",
    "C'est bon, tu as le droit r ! Maintenant, lis dessin.txt."
   ],
   [
    "chmod +[ugoa]*[+=][rw]*x",
    "x donne le droit de lancer. Pour lire, il faut une autre lettre : r."
   ]
  ]
 },
 "ecrire": {
  "Compter les visites": [
   [
    "grep \"MOT\" FICHIER | wc -l",
    "grep \"pomme\" liste.txt | wc -l"
   ]
  ],
  "Lire le secret": [
   [
    "chmod +DROIT FICHIER",
    "chmod +r photo.txt"
   ]
  ],
  "Le premier dessin": [
   [
    "chmod +DROIT FICHIER",
    "chmod +r photo.txt"
   ]
  ],
  "Lancer le script": [
   [
    "chmod +DROIT FICHIER",
    "chmod +x jouer.sh"
   ],
   [
    "./SCRIPT",
    "./jouer.sh"
   ]
  ],
  "Qui est là ?": [
   [
    "nmap RÉSEAU/24",
    "nmap 10.0.0.0/24"
   ]
  ],
  "Les portes du phare": [
   [
    "nmap ADRESSE",
    "nmap 10.0.0.5"
   ]
  ]
 },
 "sac": {
  "defi": {
   "cle.txt": "une clé",
   "journal.txt": "ligne 1\nligne 2\nligne 3\nligne 4\nligne 5\nligne 6\nligne 7\nligne 8\nligne 9\nligne 10\nligne 11\nligne 12\nligne 13\nligne 14\nligne 15\nligne 16\nligne 17",
   "notes": {
    "a.txt": "rien",
    "b.txt": "le code est 7351",
    "c.txt": "rien non plus"
   },
   ".surprise": "Surprise ! Tu connais ls -a."
  }
 },
 "central": {
  "10.0.0.7": {
   "nom": "central",
   "user": "camille",
   "ports": [
    [
     "22",
     "ssh"
    ]
   ],
   "arbre": {
    "message.txt": "Message laissé sur le serveur du central PTT, 13 nov. 1984 :\nLe Silence grossit dans le réseau. Il efface tout ce qui parle.\nOctet est le seul programme qu'il n'arrive pas à faire taire."
   }
  }
 },
 "chapitres": [
  {
   "nom": "La cave",
   "cmd": "ls  cd  pwd  cat",
   "arbre": {
    "lisez-moi.txt": "Bienvenue dans la cave d'Octet.\nIci, tout se fait au clavier.",
    "cave": {
     "etagere": {
      "note.txt": "Le mot du coffre est : MINITEL\n(ne le dis à personne)",
      "bocal.txt": "Un vieux bocal de bits."
     },
     "caisse": {
      "cables.txt": "Des câbles, des câbles, encore des câbles."
     },
     ".cle": "Clé cachée n°1 : bravo, tu as trouvé le fichier caché !"
    }
   },
   "hote": "cave",
   "missions": [
    {
     "titre": "Où suis-je ?",
     "octet": "Salut ! Moi c'est Octet. Je suis perdu dans ma propre cave... Tu peux m'aider ? D'abord : où sommes-nous ?",
     "but": "Affiche le dossier où tu es.",
     "indice": "La commande s'appelle pwd (print working directory).",
     "solution": [
      "pwd"
     ],
     "apprend": [
      "pwd"
     ],
     "bravo": "On est dans /home/octet : c'est ma maison !"
    },
    {
     "titre": "Regarde autour",
     "octet": "Bon, on est chez moi. Mais qu'est-ce qu'il y a ici ?",
     "but": "Liste ce qu'il y a dans le dossier.",
     "indice": "Deux lettres : ls (list).",
     "solution": [
      "ls"
     ],
     "apprend": [
      "ls"
     ],
     "bravo": "Un fichier et un dossier : cave/. Le / veut dire dossier."
    },
    {
     "titre": "Descends à la cave",
     "octet": "La cave, c'est par là. Tu entres ?",
     "but": "Entre dans le dossier cave.",
     "indice": "cd veut dire change directory : cd cave",
     "solution": [
      "cd cave"
     ],
     "apprend": [
      "cd"
     ],
     "bravo": "Regarde ton invite : elle dit maintenant ~/cave."
    },
    {
     "titre": "Le mot du coffre",
     "octet": "Quelque part sur une étagère, j'ai noté le mot du coffre. Tu peux le lire ?",
     "but": "Trouve la note et lis-la.",
     "indice": "Va dans etagere avec cd, regarde avec ls, puis lis avec cat note.txt",
     "solution": [
      "cd etagere",
      "cat note.txt"
     ],
     "apprend": [
      "cat"
     ],
     "bravo": "MINITEL ! Évidemment, je suis né dedans."
    },
    {
     "titre": "Le fichier caché",
     "octet": "Il paraît qu'une clé est cachée dans la cave. Les fichiers cachés commencent par un point.",
     "but": "Remonte dans cave, trouve le fichier caché et lis-le.",
     "indice": "cd .. remonte d'un cran. ls -a montre les fichiers cachés. Puis cat .cle",
     "solution": [
      "cd ..",
      "ls -a",
      "cat .cle"
     ],
     "apprend": [
      "ls -a"
     ],
     "bravo": "Tu as la clé ! Prochaine étape : le coffre."
    }
   ],
   "code": "BIT-CAVE"
  },
  {
   "nom": "Le coffre",
   "cmd": "chmod  chown  sudo",
   "arbre": {
    "coffre": {
     "ouvrir.sh": [
      "echo Clic... clac...\necho Le coffre s'ouvre !\necho Code : CLAC",
      "rw-r--r--"
     ],
     "secret.txt": [
      "Le secret d'Octet : j'ai peur des aimants.",
      "-w-------"
     ],
     "tresor.txt": [
      "Le trésor : une disquette dorée de 1984.",
      "rw-------",
      "root"
     ]
    }
   },
   "hote": "coffre",
   "missions": [
    {
     "titre": "Les droits",
     "octet": "Voici mon coffre. Chaque fichier a des droits : qui peut lire, écrire, lancer. Regardons-les.",
     "but": "Entre d'abord dans le dossier coffre. Ensuite, affiche les détails des fichiers.",
     "indice": "cd coffre, puis ls -l. Les lettres r w x = lire, écrire, exécuter.",
     "solution": [
      "cd coffre",
      "ls -l"
     ],
     "apprend": [
      "ls -l"
     ],
     "bravo": "Tu vois les rw- et r-- ? Ce sont les droits."
    },
    {
     "titre": "Lire le secret",
     "octet": "Mon secret.txt ne se laisse pas lire... il manque le r !",
     "but": "Donne-toi le droit de lire secret.txt, puis lis-le.",
     "indice": "chmod +r secret.txt (+ = ajouter, r = lire), puis cat secret.txt",
     "solution": [
      "chmod +r secret.txt",
      "cat secret.txt"
     ],
     "apprend": [
      "chmod"
     ],
     "bravo": "Chut ! Ne le répète pas aux aimants."
    },
    {
     "titre": "Lancer le script",
     "octet": "ouvrir.sh est un petit programme. Mais il n'a pas le droit d'être lancé.",
     "but": "Rends ouvrir.sh exécutable puis lance-le.",
     "indice": "chmod +x ouvrir.sh, puis ./ouvrir.sh (le ./ veut dire : ici)",
     "solution": [
      "chmod +x ouvrir.sh",
      "./ouvrir.sh"
     ],
     "apprend": [
      "./"
     ],
     "bravo": "Clic clac ! Le coffre est ouvert."
    },
    {
     "titre": "Le trésor de root",
     "octet": "Le trésor appartient à root, l'administrateur. Même chmod ne marche pas pour nous...",
     "but": "Deviens propriétaire de tresor.txt, puis lis-le.",
     "indice": "Seul root peut changer le propriétaire : sudo chown octet tresor.txt, puis cat tresor.txt",
     "solution": [
      "sudo chown octet tresor.txt",
      "cat tresor.txt"
     ],
     "apprend": [
      "sudo",
      "chown"
     ],
     "bravo": "Une disquette dorée ! Avec sudo, fais toujours attention : c'est le mode tout-puissant."
    }
   ],
   "code": "CLAC-84"
  },
  {
   "nom": "La bibliothèque",
   "cmd": "head  grep  find  wc",
   "arbre": {
    "bibliotheque": {
     "livre.txt": "Le grand livre du terminal\nChapitre premier : le prompt\nTout commence par un dollar.\nLe dollar attend tes ordres.\nIl ne juge jamais tes fautes de frappe.\nSous la troisième dalle, la clé de la bibliothèque.\nLes commandes sont de petits mots.\nChaque mot fait une seule chose.\nMais il la fait bien.\nFin du chapitre premier.\nChapitre deux : les tuyaux\nUn tuyau relie deux commandes.",
     "registre.txt": "01/12 - Camille\n02/12 - Octet\n03/12 - Sica\n04/12 - Camille\n05/12 - Noé\n06/12 - Octet\n07/12 - Lina\n08/12 - Camille\n09/12 - Yanis\n10/12 - Octet\n11/12 - Sica\n12/12 - Camille\n13/12 - Inès\n14/12 - Octet",
     "rayons": {
      "histoire": {
       "minitel.txt": "En 1984, le Minitel parlait en 3615.",
       "plan.carte": "Carte : sortie par le nord."
      },
      "sciences": {
       "bits.txt": "Un octet vaut huit bits.\nLe livre rouge est au rayon poesie.",
       "atome.txt": "Rien à voir ici."
      },
      "poesie": {
       "rouge.txt": "Le livre rouge dit : le mot final est TUYAU.",
       "vers.txt": "Le curseur clignote, la nuit est douce.",
       "tresor.carte": "Carte : le trésor est derrière le livre rouge."
      }
     }
    }
   },
   "hote": "biblio",
   "missions": [
    {
     "titre": "Juste le début",
     "octet": "Bienvenue à la bibliothèque. Le grand livre est trop long, regardons seulement le début.",
     "but": "Entre dans bibliotheque et affiche les 3 premières lignes de livre.txt.",
     "indice": "cd bibliotheque, puis head -n 3 livre.txt",
     "solution": [
      "cd bibliotheque",
      "head -n 3 livre.txt"
     ],
     "apprend": [
      "head"
     ],
     "bravo": "head = la tête du fichier. tail montre la queue."
    },
    {
     "titre": "Chercher un mot",
     "octet": "Le livre parle d'une clé quelque part. Pas envie de tout lire !",
     "but": "Trouve la ligne qui contient le mot clé dans livre.txt.",
     "indice": "grep \"clé\" livre.txt (grep cherche un mot et montre seulement les lignes qui le contiennent)",
     "solution": [
      "grep \"clé\" livre.txt"
     ],
     "apprend": [
      "grep"
     ],
     "bravo": "Une seule ligne au lieu de tout le livre : c'est ça, grep."
    },
    {
     "titre": "Dans tous les rayons",
     "octet": "Quelqu'un parle d'un livre rouge, mais dans quel rayon ?",
     "but": "Cherche le mot rouge dans tous les fichiers des rayons.",
     "indice": "grep -r \"rouge\" rayons   (-r = dans tous les sous-dossiers)",
     "solution": [
      "grep -r \"rouge\" rayons"
     ],
     "apprend": [
      "grep -r"
     ],
     "bravo": "Le mot final est TUYAU. Retiens-le bien !"
    },
    {
     "titre": "Les cartes",
     "octet": "Il y a des cartes au trésor cachées dans les rayons. Leur nom finit par .carte",
     "but": "Trouve tous les fichiers qui finissent par .carte",
     "indice": "find . -name \"*.carte\"   (l'étoile veut dire : n'importe quoi)",
     "solution": [
      "find . -name \"*.carte\""
     ],
     "apprend": [
      "find"
     ],
     "bravo": "Deux cartes trouvées !"
    },
    {
     "titre": "Compter les visites",
     "octet": "Combien de fois Camille est venue à la bibliothèque ? Le registre le sait.",
     "but": "Compte les lignes qui contiennent le mot Camille dans registre.txt. Puis tape reponse suivi du nombre trouvé (ex : reponse 7).",
     "indice": "grep Camille registre.txt | wc -l   (le | envoie le résultat de grep dans wc). Puis reponse 4",
     "solution": [
      "grep Camille registre.txt | wc -l",
      "reponse 4"
     ],
     "apprend": [
      "wc -l",
      "|"
     ],
     "bravo": "4 visites ! Tu viens d'utiliser ton premier tuyau."
    }
   ],
   "code": "TUYAU-3"
  },
  {
   "nom": "Le port",
   "cmd": "ip  ping  nmap  ssh",
   "arbre": {
    "carnet-de-bord.txt": "Le phare du port garde le dernier drapeau.\nIl écoute sur le port 22 (ssh)."
   },
   "hote": "port",
   "missions": [
    {
     "titre": "Mon adresse",
     "octet": "On arrive au port ! Sur un réseau, chaque machine a une adresse. Quelle est la tienne ?",
     "but": "Affiche tes adresses réseau.",
     "indice": "ip a (a = address). Cherche la ligne inet de eth0.",
     "solution": [
      "ip a"
     ],
     "apprend": [
      "ip a"
     ],
     "bravo": "192.168.1.20 : c'est toi sur le réseau."
    },
    {
     "titre": "Toc toc",
     "octet": "La box du port est à l'adresse 192.168.1.1. Est-ce qu'elle répond ?",
     "but": "Vérifie que 192.168.1.1 répond.",
     "indice": "ping 192.168.1.1",
     "solution": [
      "ping 192.168.1.1"
     ],
     "apprend": [
      "ping"
     ],
     "bravo": "Elle répond ! 0 % de perte, la ligne est bonne."
    },
    {
     "titre": "Qui est là ?",
     "octet": "Quelles autres machines y a-t-il dans le port ? Attention : ça se fait seulement sur ton réseau ou un labo autorisé.",
     "but": "Liste les machines du réseau 192.168.1.0/24.",
     "indice": "nmap 192.168.1.0/24  (/24 = les 256 adresses du quartier)",
     "solution": [
      "nmap 192.168.1.0/24"
     ],
     "apprend": [
      "nmap"
     ],
     "bravo": "Une box, une imprimante... et un phare !"
    },
    {
     "titre": "Les portes du phare",
     "octet": "Regardons quelles portes (ports) sont ouvertes sur le phare.",
     "but": "Scanne la machine 192.168.1.42.",
     "indice": "nmap 192.168.1.42",
     "solution": [
      "nmap 192.168.1.42"
     ],
     "apprend": [],
     "bravo": "Le port 22 est ouvert : c'est ssh, la porte pour se connecter."
    },
    {
     "titre": "Monter au phare",
     "octet": "Connecte-toi au phare avec l'utilisateur octet, et trouve le drapeau.",
     "but": "Connecte-toi en ssh, trouve drapeau.txt et lis-le.",
     "indice": "ssh octet@192.168.1.42, puis find . -name drapeau.txt, puis cat lanterne/drapeau.txt",
     "solution": [
      "ssh octet@192.168.1.42",
      "find . -name drapeau.txt",
      "cat lanterne/drapeau.txt"
     ],
     "apprend": [
      "ssh"
     ],
     "bravo": "DRAPEAU trouvé ! Tu as fait ton premier mini-CTF. Tape exit pour rentrer."
    }
   ],
   "code": "PHARE-42",
   "reseau": {
    "moi": "192.168.1.20",
    "192.168.1.1": {
     "nom": "box",
     "ports": [
      [
       "53",
       "domain"
      ],
      [
       "80",
       "http"
      ]
     ],
     "arbre": {}
    },
    "192.168.1.15": {
     "nom": "imprimante",
     "ports": [
      [
       "631",
       "ipp"
      ]
     ],
     "arbre": {}
    },
    "192.168.1.42": {
     "nom": "phare",
     "ports": [
      [
       "22",
       "ssh"
      ],
      [
       "80",
       "http"
      ]
     ],
     "user": "octet",
     "arbre": {
      "bienvenue.txt": "Tu es sur le phare.",
      "lanterne": {
       "drapeau.txt": "DRAPEAU{octet-a-trouve-le-phare}"
      }
     }
    }
   }
  }
 ],
 "defis": [
  {
   "titre": "Défi : le sac",
   "octet": "Défi du jour ! Range la clé dans un sac.",
   "but": "Dans defi, crée un dossier sac et mets-y cle.txt.",
   "indice": "cd defi, mkdir sac, mv cle.txt sac/",
   "solution": [
    "cd defi",
    "mkdir sac",
    "mv cle.txt sac/"
   ],
   "apprend": [
    "mkdir",
    "mv"
   ],
   "bravo": "Clé rangée !"
  },
  {
   "titre": "Défi : compter",
   "octet": "Défi du jour ! Combien de lignes dans le journal ?",
   "but": "Compte les lignes de defi/journal.txt. Puis tape reponse suivi du nombre trouvé (ex : reponse 7).",
   "indice": "wc -l defi/journal.txt puis reponse 17",
   "solution": [
    "wc -l defi/journal.txt",
    "reponse 17"
   ],
   "apprend": [
    "wc -l"
   ],
   "bravo": "17, c'est ça !"
  },
  {
   "titre": "Défi : le code",
   "octet": "Défi du jour ! Un code se cache dans les notes.",
   "but": "Trouve le code dans defi/notes. Puis tape reponse suivi du code trouvé (ex : reponse 1234).",
   "indice": "grep -r \"code\" defi/notes puis reponse 7351",
   "solution": [
    "grep -r \"code\" defi/notes",
    "reponse 7351"
   ],
   "apprend": [
    "grep -r"
   ],
   "bravo": "7351 ! Bien cherché."
  },
  {
   "titre": "Défi : la surprise",
   "octet": "Défi du jour ! Il y a une surprise cachée dans defi.",
   "but": "Trouve la surprise et lis-la.",
   "indice": "ls -a defi puis cat defi/.surprise",
   "solution": [
    "ls -a defi",
    "cat defi/.surprise"
   ],
   "apprend": [
    "ls -a"
   ],
   "bravo": "Surprise trouvée !"
  },
  {
   "titre": "Défi : le journal",
   "octet": "Défi du jour ! Crée ton propre journal.",
   "but": "Dans defi, crée un fichier vide nommé mon-journal.txt",
   "indice": "touch defi/mon-journal.txt",
   "solution": [
    "touch defi/mon-journal.txt"
   ],
   "apprend": [
    "touch"
   ],
   "bravo": "Journal créé !"
  }
 ],
 "dossiers": [
  {
   "n": 1,
   "code": "MINITEL-84",
   "nom": "Le Minitel",
   "rep": "1-minitel",
   "arbre": {
    "photo.txt": "[photo] Un Minitel beige posé sur la toile cirée de la cuisine.",
    ".dos-photo.txt": "Au dos, au crayon : « 3 sept. 1984. Papa a ramené le Minitel. Je vais lui apprendre à parler. »"
   },
   "mission": {
    "titre": "Le dos de la photo",
    "octet": "Dossier 1 : Le Minitel. Le dos de la photo est caché. Entre dans 1-minitel et lis-le.",
    "but": "Le dos de la photo est caché. Entre dans 1-minitel et lis-le.",
    "indice": "cd 1-minitel, puis ls -a (les fichiers cachés commencent par un point), puis cat .dos-photo.txt",
    "solution": [
     "cd 1-minitel",
     "ls -a",
     "cat .dos-photo.txt"
    ],
    "apprend": [
     "ls -a"
    ],
    "bravo": "Le 3 septembre 1984 : tout commence là."
   }
  },
  {
   "n": 2,
   "code": "CAFE-7H",
   "nom": "La cuisine",
   "rep": "2-cuisine",
   "arbre": {
    "journal.txt": "12 sept. 1984, 7 h. Café de maman, et je code avant l'école.\nJ'ai trouvé un nom : Octet. Huit bits, comme une lettre.\nIl ne sait dire que « O » pour l'instant.\n(ligne 4 : des calculs, des ratures)\n(ligne 5 : des calculs, des ratures)\n(ligne 6 : des calculs, des ratures)\n(ligne 7 : des calculs, des ratures)\n(ligne 8 : des calculs, des ratures)\n(ligne 9 : des calculs, des ratures)\n(ligne 10 : des calculs, des ratures)\n(ligne 11 : des calculs, des ratures)\n(ligne 12 : des calculs, des ratures)\n(ligne 13 : des calculs, des ratures)\n(ligne 14 : des calculs, des ratures)\n(ligne 15 : des calculs, des ratures)\n(ligne 16 : des calculs, des ratures)\n(ligne 17 : des calculs, des ratures)\n(ligne 18 : des calculs, des ratures)\n(ligne 19 : des calculs, des ratures)\n(ligne 20 : des calculs, des ratures)\n(ligne 21 : des calculs, des ratures)\n(ligne 22 : des calculs, des ratures)\n(ligne 23 : des calculs, des ratures)\n(ligne 24 : des calculs, des ratures)\n(ligne 25 : des calculs, des ratures)\n(ligne 26 : des calculs, des ratures)\n(ligne 27 : des calculs, des ratures)\n(ligne 28 : des calculs, des ratures)\n(ligne 29 : des calculs, des ratures)\n(ligne 30 : des calculs, des ratures)"
   },
   "mission": {
    "titre": "Le début du journal",
    "octet": "Dossier 2 : La cuisine. Le journal fait 30 lignes. Lis seulement les 3 premières.",
    "but": "Le journal fait 30 lignes. Lis seulement les 3 premières.",
    "indice": "cd 2-cuisine, puis head -n 3 journal.txt",
    "solution": [
     "cd 2-cuisine",
     "head -n 3 journal.txt"
    ],
    "apprend": [
     "head"
    ],
    "bravo": "Octet ne savait dire que « O »... comme son code de réveil !"
   }
  },
  {
   "n": 3,
   "code": "CRAYON-8",
   "nom": "Premier dessin d'Octet",
   "rep": "3-dessin",
   "arbre": {
    "dessin.txt": [
     "   .---.\n  | o o |   OCTET v0.1\n  |  -  |   (dessiné le 20 sept.)\n   '---'\n    |_|",
     "-w-------"
    ]
   },
   "mission": {
    "titre": "Le premier dessin",
    "octet": "Dossier 3 : Premier dessin d'Octet. Le dessin ne se laisse pas lire : il manque le droit r.",
    "but": "Le dessin ne se laisse pas lire : il manque le droit r.",
    "indice": "cd 3-dessin, puis chmod +r dessin.txt, puis cat dessin.txt",
    "solution": [
     "cd 3-dessin",
     "chmod +r dessin.txt",
     "cat dessin.txt"
    ],
    "apprend": [
     "chmod"
    ],
    "bravo": "C'est moi ! Enfin... la toute première version."
   }
  },
  {
   "n": 4,
   "code": "ECOLE-11",
   "nom": "Rue de l'école",
   "rep": "4-ecole",
   "arbre": {
    "cahier.txt": "Dictée du 4 oct. : les feuilles tombent.\nRécré : on a joué aux billes.\nCalcul : 12 x 8 = 96.\nDans la marge : Octet a dit son premier mot, « MAMAN ». J'ai tout montré à Mme Robert.\nHistoire : les rois de France.\nDevoir : apprendre la poésie."
   },
   "mission": {
    "titre": "La marge du cahier",
    "octet": "Dossier 4 : Rue de l'école. Dans le cahier d'école, une ligne parle d'Octet. Trouve-la sans tout lire.",
    "but": "Dans le cahier d'école, une ligne parle d'Octet. Trouve-la sans tout lire.",
    "indice": "cd 4-ecole, puis grep \"Octet\" cahier.txt",
    "solution": [
     "cd 4-ecole",
     "grep \"Octet\" cahier.txt"
    ],
    "apprend": [
     "grep"
    ],
    "bravo": "Mon premier mot... je ne m'en souvenais plus."
   }
  },
  {
   "n": 5,
   "code": "PORT-3615",
   "nom": "Station Port 3615",
   "rep": "5-station",
   "arbre": {
    "quai": {
     "banc": {
      "aller.ticket": "Ticket de métro, 2 nov. 1984. Au dos : « Le signal vient du serveur 3615. J'y vais ce soir. »"
     },
     "poubelle": {
      "journal-gratuit.txt": "Rien d'intéressant."
     }
    },
    "plan.txt": "Plan de la station : quai, banc, poubelle."
   },
   "mission": {
    "titre": "Le ticket perdu",
    "octet": "Dossier 5 : Station Port 3615. Un ticket de métro est caché quelque part dans la station. Cherche-le par son nom, puis lis-le.",
    "but": "Un ticket de métro est caché quelque part dans la station. Cherche-le par son nom, puis lis-le.",
    "indice": "cd 5-station, puis find . -name \"*.ticket\", puis cat avec le chemin trouvé",
    "solution": [
     "cd 5-station",
     "find . -name \"*.ticket\"",
     "cat quai/banc/aller.ticket"
    ],
    "apprend": [
     "find"
    ],
    "bravo": "Camille savait déjà d'où venait le signal."
   }
  },
  {
   "n": 6,
   "code": "SEINE-23",
   "nom": "Bord de Seine",
   "rep": "6-seine",
   "arbre": {
    "bouteilles.txt": "Bouteille 1 : je suis passée par ici.\nBouteille 2 : l'eau est froide.\nBouteille 3 : Octet, suis la Seine.\nBouteille 4 : le pont Neuf.\nBouteille 5 : le courant est fort.\nBouteille 6 : presque arrivée.\nBouteille 7 : le serveur est là-bas."
   },
   "mission": {
    "titre": "Les bouteilles",
    "octet": "Dossier 6 : Bord de Seine. Camille a jeté des messages en bouteille. Combien ? Compte les lignes, puis tape reponse suivi du nombre trouvé (ex : reponse 12).",
    "but": "Camille a jeté des messages en bouteille. Combien ? Compte les lignes, puis tape reponse suivi du nombre trouvé (ex : reponse 12).",
    "indice": "cd 6-seine, puis wc -l bouteilles.txt, puis reponse 7",
    "solution": [
     "cd 6-seine",
     "wc -l bouteilles.txt",
     "reponse 7"
    ],
    "apprend": [
     "wc -l"
    ],
    "bravo": "7 bouteilles : je les ai toutes trouvées dans la Seine !"
   }
  },
  {
   "n": 7,
   "code": "PTT-1984",
   "nom": "Le central PTT",
   "rep": "7-central",
   "arbre": {
    "photo.txt": "[photo] La grande salle du central téléphonique, des rangées de fiches.",
    "dos-photo.txt": "Au dos : « Le central répond à l'adresse 10.0.0.7. Là-bas, mon nom est camille. »"
   },
   "mission": {
    "titre": "Le serveur du central",
    "octet": "Dossier 7 : Le central PTT. Lis le dos de la photo, puis connecte-toi au central et lis le message.",
    "but": "Lis le dos de la photo, puis connecte-toi au central et lis le message.",
    "indice": "cd 7-central, cat dos-photo.txt, puis ssh camille@10.0.0.7, puis cat message.txt",
    "solution": [
     "cd 7-central",
     "cat dos-photo.txt",
     "ssh camille@10.0.0.7",
     "cat message.txt"
    ],
    "apprend": [
     "ssh"
    ],
    "bravo": "Le seul programme que le Silence ne peut pas faire taire... c'est moi. Tape exit pour rentrer."
   }
  },
  {
   "n": 8,
   "code": "NUIT-2340",
   "nom": "14 nov. 23 h 40",
   "rep": "8-nuit",
   "arbre": {
    "journal-1984.txt": "3 sept. : le Minitel arrive.\n12 sept. : Octet a un nom.\n20 sept. : premier dessin.\n4 oct. : premier mot.\n2 nov. : le Silence efface les messages.\n13 nov. : il approche du réseau de la maison.\n14 nov. 1984, 23 h 40 : je cache Octet dans la prise. S'il se réveille un jour, qu'il me retrouve."
   },
   "mission": {
    "titre": "La dernière page",
    "octet": "Dossier 8 : 14 nov. 23 h 40. Le journal de 1984 s'arrête une nuit de novembre. Lis seulement la dernière ligne.",
    "but": "Le journal de 1984 s'arrête une nuit de novembre. Lis seulement la dernière ligne.",
    "indice": "cd 8-nuit, puis tail -n 1 journal-1984.txt",
    "solution": [
     "cd 8-nuit",
     "tail -n 1 journal-1984.txt"
    ],
    "apprend": [
     "tail"
    ],
    "bravo": "Elle m'a caché pour me protéger. Et tu m'as retrouvé."
   }
  }
 ],
 "missionCode": {
  "titre": "Le cadenas",
  "octet": "Camille a laissé 8 dossiers sous cadenas. Chaque chapitre de l'Aventure Octet t'a donné un code : il est sous les bits, à la fin du chapitre.",
  "but": "Tape deverrouille suivi d'un code de l'Aventure.",
  "indice": "Par exemple : deverrouille MINITEL-84. ls montre les dossiers encore fermés (.verrou).",
  "solution": [
   "deverrouille MINITEL-84"
  ],
  "apprend": [],
  "bravo": "Clic ! Le cadenas saute."
 }
};
if (typeof module !== 'undefined') module.exports = TQ;
