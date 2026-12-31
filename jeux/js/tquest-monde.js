// 🐧 Le faux Linux de Terminal Quest, version navigateur (même comportement que terminal/monde.py).
// Tout est en mémoire : rien ne touche l'ordinateur ni le réseau du joueur.
const { Monde, mondeCamille } = (() => {
  const PERSO = 'octet',
    ABSENT = 'Aucun fichier ou dossier de ce nom';
  const a = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const tri = (o) => Object.keys(o).sort();
  const long = (t) => [...t].length;

  // un texte = un fichier, un objet = un dossier, une liste = [contenu, droits, propriétaire]
  function noeud(spec, prop = PERSO) {
    if (Array.isArray(spec)) {
      const n = noeud(spec[0], spec[2] || PERSO);
      n.droits = spec[1];
      return n;
    }
    if (typeof spec === 'object') {
      const enfants = Object.create(null);
      for (const k of Object.keys(spec)) enfants[k] = noeud(spec[k]);
      return { type: 'd', droits: 'rwxr-xr-x', prop, enfants };
    }
    return { type: 'f', droits: 'rw-r--r--', prop, txt: spec };
  }
  const copie = (n) =>
    n.type === 'f'
      ? { ...n }
      : {
          ...n,
          enfants: Object.assign(
            Object.create(null),
            ...Object.keys(n.enfants).map((k) => ({ [k]: copie(n.enfants[k]) })),
          ),
        };

  // coupe une commande en mots, en respectant les guillemets ; null = guillemet non fermé
  function mots(l) {
    const r = [];
    let m = null,
      q = '';
    for (let i = 0; i < l.length; i++) {
      const c = l[i];
      if (q) {
        if (c === q) q = '';
        else if (c === '\\' && q === '"' && '"\\'.includes(l[i + 1] || ' ')) m += l[++i];
        else m += c;
      } else if (c === '"' || c === "'") {
        q = c;
        m ??= '';
      } else if (c === '\\') {
        if (++i >= l.length) return null;
        m = (m ?? '') + l[i];
      } else if (/\s/.test(c)) {
        if (m !== null) r.push(m);
        m = null;
      } else m = (m ?? '') + c;
    }
    if (q) return null;
    if (m !== null) r.push(m);
    return r;
  }
  const motif = (p) =>
    new RegExp(
      '^' +
        p
          .replace(/[.+^${}()|\\]/g, '\\$&')
          .replace(/\*/g, '.*')
          .replace(/\?/g, '.')
          .replace(/\[(?![^\]]+\])/g, '\\[') +
        '$',
      's',
    );

  class Monde {
    constructor(arbre, { cwd = '/home/octet', hote = 'cave', reseau = {} } = {}) {
      this.racine = noeud({ home: { octet: arbre } });
      Object.assign(this, {
        cwd,
        hote,
        user: PERSO,
        reseau,
        pile: [],
        journal: [],
        reponse: null,
        serrures: {},
        ouvert: null,
      });
    }
    // ---------- chemins
    absolu(p) {
      if (p === '~' || p.startsWith('~/')) p = '/home/' + this.user + p.slice(1);
      if (!p.startsWith('/')) p = this.cwd + '/' + p;
      const r = [];
      for (const x of p.split('/')) {
        if (x === '' || x === '.') continue;
        if (x === '..') r.pop();
        else r.push(x);
      }
      return '/' + r.join('/');
    }
    trouve(p) {
      let n = this.racine;
      for (const x of this.absolu(p).split('/').filter(Boolean)) {
        if (n.type !== 'd' || !(x in n.enfants)) return null;
        n = n.enfants[x];
      }
      return n;
    }
    parent(p) {
      const s = this.absolu(p),
        i = s.lastIndexOf('/'),
        d = this.trouve(s.slice(0, i) || '/');
      return [d && d.type === 'd' ? d : null, s.slice(i + 1)];
    }
    invite() {
      const m = '/home/' + this.user,
        c = this.cwd;
      return [`${this.user}@${this.hote}`, c === m || c.startsWith(m + '/') ? '~' + c.slice(m.length) : c];
    }
    lisible(n) {
      return (n.droits[0] === 'r' && (n.prop === this.user || n.droits[6] === 'r')) || this.user === 'root';
    }

    // ---------- exécution : « a ; b », « a && b » et « a | b », comme dans bash
    executer(ligne) {
      if (!/[&;]/.test(ligne)) return this.executerUn(ligne);
      const tout = [];
      let ok = true;
      for (const [, sep, bout] of ligne.matchAll(/(^|&&|&|;)\s*([^;&]+)/g)) {
        if (sep === '&&' && !ok) break;
        const s = this.executerUn(bout.trim());
        tout.push(...s);
        ok = !(s.length && /^(bash:|usage)/.test(s[0]));
      }
      return tout;
    }
    executerUn(ligne) {
      const morceaux = ligne.split('|').map(mots);
      if (morceaux.includes(null)) return ['bash: guillemet non fermé'];
      let entree = null,
        sortie = [];
      for (let i = 0; i < morceaux.length; i++) {
        const m = morceaux[i];
        if (!m.length) return ['bash: erreur de syntaxe près du symbole inattendu « | »'];
        sortie = this.commande(m, entree);
        this.journal.push([m[0], m.slice(1), sortie, i === morceaux.length - 1]);
        entree = sortie;
      }
      return sortie;
    }
    commande([c, ...args], entree) {
      if (c === 'sudo') {
        if (!args.length) return ['usage: sudo commande'];
        const ancien = this.user;
        this.user = 'root';
        try {
          return this.commande(args, entree);
        } finally {
          this.user = ancien;
        }
      }
      if (c.startsWith('./')) return this.lancer(c);
      return a(COMMANDES, c) ? COMMANDES[c].call(this, args, entree) : [`${c} : commande introuvable`];
    }
    textes(nom, fichiers, entree) {
      if (!fichiers.length) return [entree || [], []];
      const l = [],
        err = [];
      for (const p of fichiers) {
        const n = this.trouve(p);
        if (!n) err.push(`${nom}: ${p}: ${ABSENT}`);
        else if (n.type === 'd') err.push(`${nom}: ${p}: est un dossier`);
        else if (!this.lisible(n)) err.push(`${nom}: ${p}: Permission non accordée`);
        else l.push(...n.txt.split('\n'));
      }
      return [l, err];
    }
    parcours(p) {
      const n = this.trouve(p);
      if (!n) return [];
      const base = p.replace(/\/+$/, '') || '/',
        r = [[base, n]];
      if (n.type === 'd' && (n.droits[2] === 'x' || this.user === 'root'))
        for (const k of tri(n.enfants)) r.push(...this.parcours(base + '/' + k));
      return r;
    }
    lancer(c) {
      const n = this.trouve(c);
      if (!n) return [`bash: ${c}: ${ABSENT}`];
      if (n.type === 'd') return [`bash: ${c}: est un dossier`];
      if (n.droits[2] !== 'x' && this.user !== 'root') return [`bash: ${c}: Permission non accordée`];
      const r = n.txt
        .split('\n')
        .filter((l) => l.startsWith('echo '))
        .map((l) => l.slice(5));
      return r.length ? r : ['(le script ne dit rien)'];
    }
    // ---------- pour vérifier les missions
    aTape(c, ...cherches) {
      const present = (m, args) =>
        args.includes(m) ||
        (m.length === 2 &&
          m[0] === '-' &&
          args.some((x) => x[0] === '-' && x[1] !== '-' && x.slice(1).includes(m[1])));
      const erreur = (s) =>
        s.some((l) => l.startsWith(c + ':') || l.startsWith('bash:') || l.startsWith('usage'));
      return this.journal.some(
        ([x, args, s]) => x === c && cherches.every((m) => present(m, args)) && !erreur(s),
      );
    }
    // vrai si c'est bien la commande c (avec ces mots) qui a montré ce texte : l'ordre et le dossier comptent
    aMontre(t, c, ...cherches) {
      return (
        this.aVu(t) &&
        this.journal.some(
          (j) =>
            j[2].some((l) => l.includes(t)) && Monde.prototype.aTape.call({ journal: [j] }, c, ...cherches),
        )
      );
    }
    aVu(t) {
      return this.journal.some(([, , s, fin]) => fin && s.some((l) => l.includes(t)));
    }
  }

  const options = (args) => {
    const o = new Set(),
      reste = [];
    for (const x of args)
      if (x.startsWith('-') && x.length > 1 && !/^\d+$/.test(x.slice(1)))
        [...x.slice(1)].forEach((l) => o.add(l));
      else reste.push(x);
    return [o, reste];
  };
  const debutFin = (nom) =>
    function (args, e) {
      let k = 10;
      const f = [];
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-n' && i + 1 < args.length) {
          i++;
          k = /^\d+$/.test(args[i]) ? +args[i] : 10;
        } else if (/^-\d+$/.test(args[i])) k = +args[i].slice(1);
        else f.push(args[i]);
      }
      const [l, err] = this.textes(nom, f, e);
      return [...err, ...(nom === 'head' ? l.slice(0, k) : k ? l.slice(-k) : [])];
    };
  const deplace = (nomC) =>
    function (args) {
      if (args.length !== 2) return [`${nomC}: il faut une source et une destination`];
      const [src, dst] = args,
        [d, nom] = this.parent(src),
        n = d && d.enfants[nom];
      if (!n) return [`${nomC}: impossible d'évaluer '${src}': ${ABSENT}`];
      const cible = this.trouve(dst),
        [dd, nn] = cible && cible.type === 'd' ? [cible, nom] : this.parent(dst);
      if (!dd) return [`${nomC}: impossible de créer '${dst}': ${ABSENT}`];
      if (n.type === 'd' && (this.absolu(dst) + '/').startsWith(this.absolu(src) + '/'))
        return [`${nomC}: impossible de mettre '${src}' dans lui-même`];
      dd.enfants[nn] = nomC === 'mv' ? n : copie(n);
      if (nomC === 'mv' && !(dd === d && nn === nom)) delete d.enfants[nom];
      return [];
    };
  const adresses = (args) => args.filter((x) => !x.startsWith('-'));

  const COMMANDES = {
    pwd() {
      return [this.cwd];
    },
    whoami() {
      return [this.user];
    },
    hostname() {
      return [this.hote];
    },
    echo(args) {
      return [args.join(' ')];
    },
    clear() {
      return [];
    },
    ls(args) {
      const [o, c] = options(args),
        out = [];
      for (const p of c.length ? c : ['.']) {
        const n = this.trouve(p);
        if (!n) {
          out.push(`ls: impossible d'accéder à '${p}': ${ABSENT}`);
          continue;
        }
        let items =
          n.type === 'f'
            ? [[p.slice(p.lastIndexOf('/') + 1), n]]
            : tri(n.enfants).map((k) => [k, n.enfants[k]]);
        if (!o.has('a')) items = items.filter(([k]) => !k.startsWith('.'));
        const nom = ([k, v]) => k + (v.type === 'd' ? '/' : '');
        if (o.has('l'))
          for (const x of items) {
            const v = x[1];
            out.push(
              `${v.type === 'd' ? 'd' : '-'}${v.droits} ${v.prop.padEnd(6)} ${String(v.type === 'f' ? long(v.txt) : 4096).padStart(5)}  ${nom(x)}`,
            );
          }
        else out.push(items.map(nom).join('  '));
      }
      return out;
    },
    cd(args) {
      if (args.length > 1)
        return ["bash: cd: trop d'arguments (une commande par ligne, ou sépare-les par ;)"];
      const p = args.length ? args[0] : '~',
        n = this.trouve(p);
      if (!n) return [`bash: cd: ${p}: ${ABSENT}`];
      if (n.type !== 'd') return [`bash: cd: ${p}: N'est pas un dossier`];
      if (n.droits[2] !== 'x' && this.user !== 'root') return [`bash: cd: ${p}: Permission non accordée`];
      this.cwd = this.absolu(p);
      return [];
    },
    cat(args, e) {
      const [l, err] = this.textes('cat', args, e);
      return [...err, ...l];
    },
    less(args, e) {
      return COMMANDES.cat.call(this, args, e);
    },
    head: debutFin('head'),
    tail: debutFin('tail'),
    wc(args, e) {
      const [o, f] = options(args),
        [l, err] = this.textes('wc', f, e);
      if (err.length) return err;
      if (o.has('l')) return [`${l.length} ${f[0] || ''}`.trim()];
      const somme = (g) => l.reduce((t, x) => t + g(x), 0);
      return [
        `${l.length} ${somme((x) => x.split(/\s+/).filter(Boolean).length)} ${somme((x) => long(x) + 1)} ${f[0] || ''}`.trim(),
      ];
    },
    grep(args, e) {
      const [o, [m, ...cibles]] = options(args);
      if (m === undefined) return ['usage: grep [-i] [-r] [-n] MOTIF [FICHIER]'];
      const cherche = (s) => (o.has('i') ? s.toLowerCase().includes(m.toLowerCase()) : s.includes(m)),
        num = (j) => (o.has('n') ? `${j + 1}:` : ''),
        out = [];
      if (o.has('r') || o.has('R')) {
        for (const [chemin, n] of this.parcours(cibles[0] || '.'))
          if (n.type === 'f' && this.lisible(n))
            n.txt.split('\n').forEach((s, j) => {
              if (cherche(s)) out.push(`${chemin}:${num(j)}${s}`);
            });
        return out;
      }
      const [l, err] = this.textes('grep', cibles, e);
      l.forEach((s, j) => {
        if (cherche(s)) out.push(num(j) + s);
      });
      return [...err, ...out];
    },
    find(args) {
      let cible = '.',
        nom = null,
        typ = null,
        i = 0;
      if (args.length && !args[0].startsWith('-')) {
        cible = args[0];
        i = 1;
      }
      for (; i < args.length; i += 2) {
        if (args[i] === '-name' && i + 1 < args.length) nom = motif(args[i + 1]);
        else if (args[i] === '-type' && i + 1 < args.length) typ = args[i + 1];
        else return [`find: prédicat inconnu « ${args[i]} »`];
      }
      if (!this.trouve(cible)) return [`find: '${cible}': ${ABSENT}`];
      return this.parcours(cible)
        .filter(
          ([c, n]) => (!nom || nom.test(c.slice(c.lastIndexOf('/') + 1))) && (typ === null || n.type === typ),
        )
        .map((x) => x[0]);
    },
    mkdir(args) {
      const out = [];
      for (const p of args) {
        const [d, nom] = this.parent(p),
          debut = `mkdir: impossible de créer le répertoire « ${p} »: `;
        if (!d) out.push(debut + ABSENT);
        else if (!nom || nom in d.enfants) out.push(debut + 'Le fichier existe');
        else d.enfants[nom] = noeud({}, this.user);
      }
      return out;
    },
    touch(args) {
      for (const p of args) {
        const [d, nom] = this.parent(p);
        if (!d) return [`touch: impossible de faire un touch '${p}': ${ABSENT}`];
        if (nom && !(nom in d.enfants)) d.enfants[nom] = noeud('', this.user);
      }
      return [];
    },
    rm(args) {
      const [o, c] = options(args),
        out = [];
      for (const p of c) {
        const [d, nom] = this.parent(p),
          n = d && d.enfants[nom],
          debut = `rm: impossible de supprimer '${p}': `;
        if (!n) out.push(debut + ABSENT);
        else if (n.type === 'd' && !o.has('r')) out.push(debut + 'est un dossier');
        else if ((this.cwd + '/').startsWith(this.absolu(p) + '/')) out.push(debut + 'tu es dedans');
        else delete d.enfants[nom];
      }
      return out;
    },
    mv: deplace('mv'),
    cp: deplace('cp'),
    chmod(args) {
      if (args.length < 2) return ['usage: chmod +x FICHIER   ou   chmod 755 FICHIER'];
      const [mode, ...cibles] = args,
        out = [];
      for (const p of cibles) {
        const n = this.trouve(p);
        if (!n) {
          out.push(`chmod: impossible d'accéder à '${p}': ${ABSENT}`);
          continue;
        }
        if (n.prop !== this.user && this.user !== 'root') {
          out.push(`chmod: modification des droits de '${p}': Opération non permise`);
          continue;
        }
        let d = [...n.droits];
        if (/^\d{3}$/.test(mode))
          d = [...mode].flatMap((x) => [+x & 4 ? 'r' : '-', +x & 2 ? 'w' : '-', +x & 1 ? 'x' : '-']);
        else {
          const m = mode.match(/^([ugoa]*)([-+=])([rwx]+)$/);
          if (!m) return [`chmod: mode incorrect : « ${mode} »`];
          for (const q of m[1].replace(/a/g, '') || 'ugo')
            for (let j = 0; j < 3; j++) {
              const l = 'rwx'[j],
                k = 'ugo'.indexOf(q) * 3 + j;
              if (m[2] === '=') d[k] = m[3].includes(l) ? l : '-';
              else if (m[3].includes(l)) d[k] = m[2] === '+' ? l : '-';
            }
        }
        n.droits = d.join('');
      }
      return out;
    },
    chown(args) {
      if (args.length < 2) return ['usage: chown UTILISATEUR FICHIER'];
      if (this.user !== 'root')
        return [`chown: modification du propriétaire de '${args[1]}': Opération non permise`];
      const n = this.trouve(args[1]);
      if (!n) return [`chown: impossible d'accéder à '${args[1]}': ${ABSENT}`];
      n.prop = args[0];
      return [];
    },
    deverrouille(args) {
      if (!args.length) return ['usage: deverrouille CODE'];
      const c = args[0].toUpperCase(),
        base = this.trouve('/home/octet/dossiers-camille');
      if (!a(this.serrures, c) || !base)
        return [
          "deverrouille: code incorrect. Les codes sont donnés à la fin des chapitres de l'Aventure Octet.",
        ];
      const d = this.serrures[c];
      delete base.enfants[d.rep + '.verrou'];
      if (!(d.rep in base.enfants)) base.enfants[d.rep] = noeud(d.arbre);
      this.ouvert = d.code;
      return ['Clic... clac ! Le cadenas saute.', `Dossier ouvert : ${d.rep}/  (${d.nom})`];
    },
    reponse(args) {
      const m = args.filter((x) => !['NOMBRE', 'CODE', 'TON-RÉSULTAT', 'RÉSULTAT'].includes(x)).join(' ');
      this.reponse = m.trim().toLowerCase();
      return [`Réponse notée : ${m}`];
    },
    // ---------- réseau inventé, dans le jeu seulement
    ip(args) {
      if (args[0] !== 'a' && args[0] !== 'addr') return ['usage: ip a'];
      return [
        '1: lo: <LOOPBACK,UP>',
        '    inet 127.0.0.1/8 scope host lo',
        '2: eth0: <BROADCAST,MULTICAST,UP>',
        `    inet ${this.reseau.moi || '192.168.1.20'}/24 brd 192.168.1.255 scope global eth0`,
      ];
    },
    ping(args) {
      const [h] = adresses(args);
      if (!h) return ["ping: il manque l'adresse"];
      const debut = `PING ${h} 56 octets de données.`;
      if ((h !== 'moi' && a(this.reseau, h)) || h === '127.0.0.1' || h === this.reseau.moi)
        return [
          debut,
          ...[1, 2, 3].map(
            (i) => `64 octets de ${h} : icmp_seq=${i} ttl=64 temps=${(0.4 + i / 10).toFixed(1)} ms`,
          ),
          '3 paquets transmis, 3 reçus, 0 % de perte',
        ];
      return [debut, '3 paquets transmis, 0 reçus, 100 % de perte'];
    },
    nmap(args) {
      const [h] = adresses(args);
      if (!h) return ['usage: nmap ADRESSE   (seulement sur ton réseau ou un labo autorisé !)'];
      const debut = 'Starting Nmap ( https://nmap.org )',
        hotes = Object.keys(this.reseau).filter((k) => k !== 'moi');
      if (h.endsWith('/24'))
        return [
          debut,
          ...hotes
            .sort((x, y) => x.split('.').pop() - y.split('.').pop())
            .flatMap((k) => [`Nmap scan report for ${this.reseau[k].nom} (${k})`, 'Host is up.']),
          `Nmap done: 256 IP addresses (${hotes.length} hosts up)`,
        ];
      if (!hotes.includes(h)) return [debut, 'Note: Host seems down.'];
      return [
        debut,
        `Nmap scan report for ${this.reseau[h].nom} (${h})`,
        'PORT     STATE SERVICE',
        ...this.reseau[h].ports.map(([p, s]) => `${(p + '/tcp').padEnd(8)} open  ${s}`),
      ];
    },
    ssh(args) {
      if (!args.length || !args[0].includes('@')) return ['usage: ssh utilisateur@adresse'];
      const i = args[0].indexOf('@'),
        u = args[0].slice(0, i),
        h = args[0].slice(i + 1);
      if (h === 'moi' || !a(this.reseau, h)) return [`ssh: connect to host ${h} port 22: No route to host`];
      const v = this.reseau[h];
      if (!v.ports.some(([p]) => p === '22'))
        return [`ssh: connect to host ${h} port 22: Connection refused`];
      if (u !== (v.user || 'octet')) return [`${u}@${h}: Permission denied (publickey).`];
      this.pile.push([this.racine, this.cwd, this.hote, this.user]);
      this.racine = noeud({ home: { [u]: v.arbre } });
      this.user = u;
      this.hote = v.nom;
      this.cwd = '/home/' + u;
      return [`Bienvenue sur ${v.nom} !`, '(tape exit pour revenir chez toi)'];
    },
    exit() {
      if (!this.pile.length) return ['(tu es déjà chez toi : pour voir les chapitres, tape menu)'];
      [this.racine, this.cwd, this.hote, this.user] = this.pile.pop();
      return ['Déconnexion. Retour chez toi.'];
    },
  };
  Monde.commandes = Object.keys(COMMANDES).concat('sudo').sort();

  // Les dossiers de Camille : ceux déjà ouverts, les autres sous .verrou
  function mondeCamille(TQ, ouverts) {
    const arbre = {
        'lisez-moi.txt':
          "Les dossiers de Camille, 1984.\nUn code par chapitre de l'Aventure Octet. Tape : deverrouille CODE",
      },
      serrures = {};
    for (const d of TQ.dossiers) {
      serrures[d.code] = d;
      if (ouverts.includes(d.code)) arbre[d.rep] = d.arbre;
      else
        arbre[d.rep + '.verrou'] =
          `🔒 Dossier ${d.n} verrouillé. Son code est donné à la fin du chapitre ${d.n} de l'Aventure.`;
    }
    const m = new Monde(
      { 'dossiers-camille': arbre },
      { cwd: '/home/octet/dossiers-camille', hote: 'camille', reseau: TQ.central },
    );
    m.serrures = serrures;
    return m;
  }
  return { Monde, mondeCamille };
})();
if (typeof module !== 'undefined') module.exports = { Monde, mondeCamille };
