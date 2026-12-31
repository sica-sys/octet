// 🐧 Terminal Quest dans le navigateur : l'écran, les missions et la progression.
// Les textes viennent de tquest-donnees.js, le faux Linux de tquest-monde.js, les vérifications de tquest-tests.js.
{
  const $ = (i) => document.getElementById(i);
  const el = (n, t, c) => {
    const e = document.createElement(n);
    if (t != null) e.textContent = t;
    if (c) e.className = c;
    return e;
  };
  const bouton = (t, f, c) => {
    const b = el('button', t, c);
    b.type = 'button';
    b.onclick = f;
    return b;
  };
  const souris = matchMedia('(pointer: fine)').matches; // au doigt, on n'ouvre pas le clavier tout seul
  const vise = () => {
    if (souris) $('saisie').focus({ preventScroll: true });
  };

  // ---------- la progression, gardée dans ce navigateur
  const CLE = 'octet-tquest',
    CH = TQ.chapitres;
  const S = { avance: CH.map(() => 0), chapitre: 0, camille: [], carnet: [], defi: '' };
  try {
    const l = JSON.parse(localStorage.getItem(CLE)) || {};
    if (Array.isArray(l.avance))
      S.avance = CH.map((c, k) => Math.min(c.missions.length, Math.max(0, +l.avance[k] || 0)));
    if (CH[l.chapitre]) S.chapitre = l.chapitre;
    if (Array.isArray(l.camille))
      S.camille = TQ.dossiers.map((d) => d.code).filter((c) => l.camille.includes(c));
    if (Array.isArray(l.carnet)) S.carnet = Object.keys(TQ.carnet).filter((c) => l.carnet.includes(c));
    if (typeof l.defi === 'string') S.defi = l.defi;
  } catch (_) {}
  const garde = () => {
    try {
      localStorage.setItem(CLE, JSON.stringify(S));
    } catch (_) {}
  };
  const jour = () => {
    const d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 719163;
  }; // même calcul que la version Linux : même défi
  const fini = (k) => S.avance[k] >= CH[k].missions.length;
  const ouvert = (k) => k === 0 || fini(k - 1);

  // ---------- le dessin d'Octet (mêmes images que le compagnon)
  const teinte = (h, f) =>
    `rgb(${[1, 3, 5].map((i) => {
      const v = parseInt(h.slice(i, i + 2), 16);
      return Math.round(v + ((f > 0 ? 255 : 0) - v) * Math.abs(f));
    })})`;
  const [co, ec, ye, ac] = OCTET.palettes.Minitel;
  const PAL = [
    null,
    teinte(co, -0.8),
    teinte(co, 0.38),
    co,
    teinte(co, -0.22),
    '#fff',
    ec,
    teinte(ec, 0.14),
    ye,
    '#fff',
    '#ff7f9f',
    ac,
    teinte(ac, -0.28),
    '#dfe6ea',
    '#8b98a5',
  ];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let anim = 'repos',
    image = 0,
    minuteur;
  function dessine() {
    const suite = OCTET.anims[anim].images,
      g = suite[image].g,
      x = $('octet').getContext('2d');
    x.clearRect(0, 0, 64, 64);
    for (let k = 0; k < 4096; k++) {
      const c = PAL[parseInt(g[k], 16)];
      if (c) {
        x.fillStyle = c;
        x.fillRect(k % 64, k >> 6, 1, 1);
      }
    }
    clearTimeout(minuteur);
    if (calme) return;
    minuteur = setTimeout(() => {
      if (++image >= suite.length) {
        image = 0;
        anim = anim === 'repos' && Math.random() < 0.4 ? 'cligne' : 'repos';
      }
      dessine();
    }, suite[image].ms);
  }
  const dit = (texte, a) => {
    $('bulle').textContent = texte;
    if (a) {
      anim = a;
      image = 0;
      dessine();
    }
  };

  // ---------- l'écran
  let mode,
    ch,
    monde,
    missions,
    mi,
    reussi,
    termine,
    hist = [],
    hi = 0;
  const bas = () => {
    $('ecran').scrollTop = $('ecran').scrollHeight;
  };
  const ecris = (t, c) => {
    $('log').append(el('p', t === '' ? ' ' : t, c));
    bas();
  };
  const invite = () => {
    const [u, c] = monde.invite();
    return [el('span', u, 'u'), ':', el('span', c, 'd'), '$ '];
  };
  const tape = (l) => {
    const p = el('p');
    p.append(...invite(), l);
    $('log').append(p);
  };
  function montre(vue) {
    // 'jeu', 'chapitres' ou 'carnet', tous sur l'écran du Minitel
    for (const v of ['jeu', 'chapitres', 'carnet']) $(v).hidden = v !== vue;
    $('menu').textContent = vue === 'chapitres' ? 'Retour au jeu' : 'Chapitres';
    $('bouton-carnet').textContent = vue === 'carnet' ? 'Retour au jeu' : 'Carnet';
    if (vue === 'chapitres') listeChapitres();
    if (vue === 'carnet') pageCarnet();
    if (vue === 'jeu') {
      bas();
      vise();
    } else $('ecran').scrollTop = 0;
  }
  function listeChapitres() {
    const ul = el('ul', null, 'liste');
    const ligne = (nom, info, f, ferme) => {
      const li = el('li'),
        b = bouton(null, f);
      b.disabled = !!ferme;
      b.append(el('b', nom), el('span', info));
      li.append(b);
      ul.append(li);
    };
    CH.forEach((c, k) =>
      ligne(
        `${k + 1}. ${c.nom}`,
        ouvert(k)
          ? `${c.cmd.replace(/ +/g, ', ')} · ${S.avance[k]}/${c.missions.length}`
          : `finis d'abord « ${CH[k - 1].nom} »`,
        () => lanceChapitre(k),
        !ouvert(k),
      ),
    );
    ligne(
      'Défi du jour',
      S.defi === String(jour()) ? "réussi aujourd'hui" : 'une mission par jour',
      lanceDefi,
    );
    ligne('Les dossiers de Camille', `${S.camille.length}/${TQ.dossiers.length} ouverts`, lanceCamille);
    if (mode === 'chapitre' && (mi > 0 || termine))
      ligne(`Recommencer « ${CH[ch].nom} »`, 'depuis la mission 1', () => lanceChapitre(ch, true));
    $('chapitres').replaceChildren(el('p', 'Choisis un chapitre', 'ok'), ul);
  }
  function pageCarnet() {
    const dl = el('dl', null, 'carnet');
    for (const c of S.carnet) {
      const [quoi, ex] = TQ.carnet[c],
        dd = el('dd', quoi);
      dd.append(el('code', 'ex : ' + ex));
      dl.append(el('dt', c), dd);
    }
    $('carnet').replaceChildren(
      el('p', 'Mon carnet de commandes', 'ok'),
      S.carnet.length
        ? dl
        : el('p', "Il est vide pour l'instant : chaque mission réussie y ajoute ses commandes.", 'info'),
    );
  }

  // les touches sous l'écran : celles du chapitre en cours
  const TOUCHES = {
    0: ['pwd', 'ls', 'ls -a', 'cd', 'cd ..', 'cat'],
    1: ['ls -l', 'cd', 'cat', 'chmod', './', 'sudo', 'chown'],
    2: ['ls', 'cd', 'head -n', 'grep', 'grep -r', 'find', '|', 'wc -l', 'reponse'],
    3: ['ip a', 'ping', 'nmap', 'ssh', 'ls', 'find', 'cat', 'exit'],
    defi: ['ls', 'ls -a', 'cd', 'cat', 'mkdir', 'mv', 'touch', 'grep -r', 'wc -l', 'reponse'],
    camille: [
      'deverrouille',
      'ls',
      'ls -a',
      'cd',
      'cat',
      'head -n',
      'tail -n',
      'grep',
      'find',
      'wc -l',
      'chmod',
      'ssh',
      'reponse',
      'exit',
    ],
  };
  const SEULES = ['pwd', 'ls', 'ls -a', 'ls -l', 'cd ..', 'ip a', 'exit', './']; // rien à écrire après
  function touches() {
    const t = (nom, f, c) =>
      bouton(
        nom,
        () => {
          montre('jeu');
          f();
        },
        c,
      );
    $('touches').replaceChildren(
      ...TOUCHES[mode === 'chapitre' ? ch : mode].map((c) =>
        t(c, () => {
          const s = $('saisie'),
            v = s.value.trimEnd();
          s.value =
            (v && (c === '|' || /(\||;|&|sudo)$/.test(v)) ? v + ' ' : c === '|' ? v : '') +
            c +
            (SEULES.includes(c) ? '' : ' ');
        }),
      ),
      t('Compléter', complete),
      t('Indice', () => {
        indice();
      }),
      t('Envoi', valide, 'go'),
    );
  }

  // ---------- les 8 photos de Camille : floues sous cadenas, nettes quand le code est tapé. Son histoire et sa voix sont sur SA page.
  const photoOuverte = (d) => S.camille.includes(d.code) || monde.ouvert === d.code;
  const chezCamille = (d) =>
    `${Aventure.avecProgres('camille.html', 'plus')}&tq=${TQ.dossiers
      .filter((x) => S.camille.includes(x.code))
      .map((x) => x.n)
      .join('')}#${d.n}`;
  const lien = (t, url, c) => {
    const a = el('a', t, c);
    a.href = url;
    return a;
  };
  function photo(d, ouverte) {
    const f = el('figure', null, 'photo' + (ouverte ? '' : ' ferme')),
      cv = el('canvas');
    Photos.tirage(cv, d.n - 1);
    f.append(cv, el('figcaption', ouverte ? d.nom : '???'));
    return f;
  }
  function album() {
    $('album').hidden = mode !== 'camille';
    if (mode !== 'camille') return;
    const grille = el('div', null, 'grille');
    for (const d of TQ.dossiers) {
      const o = photoOuverte(d),
        lue = S.camille.includes(d.code),
        m = lue ? lien(null, chezCamille(d), 'mini') : el('span', null, 'mini' + (o ? '' : ' cadenas'));
      m.title = lue
        ? `Écouter Camille : ${d.nom}`
        : o
          ? 'Finis sa mission pour écouter Camille'
          : `Photo ${d.n} : il te faut son code`;
      if (lue) m.setAttribute('aria-label', m.title);
      m.append(photo(d, o));
      grille.append(m);
    }
    $('album').replaceChildren(
      el('h2', `Photos de Camille : ${TQ.dossiers.filter(photoOuverte).length} sur 8`),
      grille,
    );
  }
  function revele(d) {
    const f = photo(d, true);
    f.classList.add('grande');
    $('log').append(f);
    bas();
  }

  // (29/12) fin de chapitre : la prochaine photo de Camille, floue, pour donner envie d'aller chercher son code (d'abord une dont on a déjà le code)
  function promesse(avecBouton) {
    const reste = TQ.dossiers.filter((d) => !S.camille.includes(d.code)),
      pret = reste.find((d) => Aventure.fini(d.n)),
      d = pret || reste[0];
    if (!d) return [];
    const z = el('div', null, 'aide promesse'),
      cadre = el('div', null, 'mini cadenas'),
      mots = el('div');
    cadre.append(photo(d, false));
    mots.append(
      el('p', 'Camille a caché une photo.'),
      el(
        'p',
        pret ? `Tu as déjà son code : ${d.code}` : "Il te faut son code : finis un chapitre de l'Aventure.",
      ),
    );
    z.append(cadre, mots);
    if (avecBouton) z.append(bouton('Ouvrir ses dossiers ▸', lanceCamille, 'second'));
    return [z];
  }

  // le bilan d'un chapitre : ses commandes, et ce que fait celle qu'on touche
  function commandes(liste) {
    const z = el('div', null, 'aide'),
      rang = el('div', null, 'puces'),
      quoi = el('p'),
      ex = el('code', null, 'ex');
    const choisit = (c) => {
      for (const b of rang.children) b.setAttribute('aria-pressed', b.textContent === c);
      quoi.textContent = TQ.carnet[c][0];
      ex.textContent = 'ex : ' + TQ.carnet[c][1];
    };
    rang.append(...liste.map((c) => bouton(c, () => choisit(c))));
    z.append(el('p', 'Tu as appris :'), rang, quoi, ex);
    choisit(liste[0]);
    return z;
  }

  // ---------- les missions
  function commence(m, liste, debut, titre) {
    monde = m;
    missions = liste;
    mi = debut;
    termine = false;
    hist = [];
    hi = 0;
    $('log').replaceChildren();
    $('saisie').value = '';
    ecris(titre, 'ok');
    touches();
    debutMission();
    montre('jeu');
    if (!S.avance[0] && mode === 'chapitre')
      ecris(
        souris
          ? "Tape une commande puis Entrée, ou sers-toi des touches sous l'écran."
          : "Sers-toi des touches sous l'écran, ou touche la ligne pour écrire.",
        'info',
      );
  }
  function lanceChapitre(k, zero) {
    mode = 'chapitre';
    ch = k;
    S.chapitre = k;
    garde();
    const c = CH[k],
      debut = zero || fini(k) ? 0 : S.avance[k],
      m = new Monde(c.arbre, c);
    c.missions.slice(0, debut).forEach((x) => x.solution.forEach((l) => m.executer(l))); // on reprend là où on s'était arrêté, dans le bon dossier
    commence(m, c.missions, debut, `Chapitre ${k + 1} : ${c.nom}`);
  }
  function lanceDefi() {
    mode = 'defi';
    commence(new Monde(TQ.sac, { hote: 'defi' }), [TQ.defis[jour() % TQ.defis.length]], 0, 'Défi du jour');
  }
  function lanceCamille() {
    mode = 'camille';
    commence(mondeCamille(TQ, S.camille), [TQ.missionCode], 0, 'Les dossiers de Camille');
    const codes = Aventure.DOSSIERS.filter((d) => Aventure.fini(d.n)).map((d) => d.code);
    ecris(
      codes.length
        ? "Tes codes gagnés dans l'Aventure : " + codes.join('  ')
        : "Tu n'as pas encore de code : finis un chapitre de l'Aventure pour en gagner un.",
      'info',
    );
  }
  function debutMission() {
    reussi = false;
    monde.journal = [];
    monde.reponse = null;
    monde.ouvert = mode === 'camille' && mi > 0 ? monde.ouvert : null;
    dit(missions[mi].octet, 'regarde');
    panneau();
  }
  function suivante() {
    if (mode === 'camille' && mi === 0)
      missions = [TQ.missionCode, TQ.dossiers.find((d) => d.code === monde.ouvert).mission];
    if (mi + 1 < missions.length) {
      mi++;
      debutMission();
    } else {
      termine = true;
      reussi = false;
      dit(
        mode === 'chapitre' && ch === CH.length - 1
          ? "Tu sais te servir d'un terminal, maintenant. Merci !"
          : 'Bien joué ! On continue ?',
        'content',
      );
      panneau();
    }
    bas();
    vise();
  }
  function gagne() {
    const m = missions[mi];
    reussi = true;
    for (const c of m.apprend) if (TQ.carnet[c] && !S.carnet.includes(c)) S.carnet.push(c);
    if (mode === 'chapitre') S.avance[ch] = Math.max(S.avance[ch], mi + 1);
    if (mode === 'defi') S.defi = String(jour());
    if (mode === 'camille' && mi > 0 && !S.camille.includes(monde.ouvert)) S.camille.push(monde.ouvert);
    garde();
    ecris('✓ ' + m.bravo, 'ok');
    dit(m.bravo, 'content');
    panneau();
  }
  // « ls = la liste, - = une option, l = long » : chaque morceau et son sens
  function morceaux(titre, liste) {
    const d = el('dl', null, 'sens');
    for (const [c, quoi] of liste) d.append(el('dt', c), el('dd', quoi));
    return [el('p', titre, 'sous'), d];
  }
  function panneau() {
    const m = missions[mi],
      z = $('mission'),
      a = el('div', null, 'aide');
    z.replaceChildren();
    if (termine) {
      const suite = mode === 'chapitre' && CH[ch + 1];
      if (mode === 'chapitre') {
        z.append(
          el('h2', `« ${CH[ch].nom} » : terminé`),
          commandes([...new Set(CH[ch].missions.flatMap((x) => x.apprend))].filter((c) => TQ.carnet[c])),
          ...promesse(!!suite),
        );
      } else if (mode === 'defi')
        z.append(el('h2', 'Défi réussi'), el('p', "Un nouveau défi t'attend demain."));
      else {
        const d = TQ.dossiers.find((x) => x.code === monde.ouvert);
        z.append(
          el('h2', `« ${d.nom} » : ouvert`),
          el('p', 'Camille a écrit quelque chose au dos de la photo.'),
          lien('Écouter Camille ▸', chezCamille(d), 'suite'),
        );
      }
      if (suite) z.append(bouton(`Chapitre ${ch + 2} : ${suite.nom}`, () => lanceChapitre(ch + 1), 'suite'));
      else if (mode === 'camille' && S.camille.length < TQ.dossiers.length)
        z.append(bouton('Ouvrir un autre dossier', lanceCamille, 'second'));
      else if (mode === 'chapitre') z.append(bouton('Les dossiers de Camille', lanceCamille, 'suite'));
      if (mode === 'chapitre')
        z.append(bouton(`Voir mes ${S.carnet.length} commandes`, () => montre('carnet'), 'second'));
      z.append(bouton('Tous les chapitres', () => montre('chapitres'), 'second'));
    } else {
      z.append(el('h2', m.titre), el('p', m.but));
      if (reussi) {
        const appris = m.apprend.filter((c) => TQ.carnet[c]);
        if (appris.length) {
          a.append(el('p', 'Ce que tu as appris'));
          for (const c of appris) {
            a.append(el('code', c), el('p', TQ.carnet[c][0]));
            if (TQ.lire[c]) a.append(...morceaux('Comment lire une ligne', TQ.lire[c]));
          }
          z.append(a);
        }
        z.append(
          bouton(
            mi + 1 < missions.length || (mode === 'camille' && mi === 0) ? 'Mission suivante' : 'Terminer',
            suivante,
            'suite',
          ),
        );
      } else {
        const modeles = TQ.ecrire[m.titre]
          ? [...TQ.ecrire[m.titre]]
          : m.apprend
              .filter((c) => TQ.syntaxe[c])
              .slice(0, 2)
              .map((c) => [TQ.syntaxe[c], TQ.exemple[c]]);
        if (m === TQ.missionCode) modeles.push(['deverrouille CODE']);
        if (m.solution.some((x) => x.startsWith('reponse')))
          modeles.push([TQ.syntaxe.reponse, TQ.exemple.reponse]);
        if (modeles.length) {
          a.append(el('p', "Comment l'écrire"));
          for (const [s, ex] of modeles) {
            a.append(el('code', s));
            if (ex && ex !== s) a.append(el('code', 'ex : ' + ex, 'ex'));
          }
          const sens = TQ.detail[m.titre] || m.apprend.flatMap((c) => TQ.detail[c] || []);
          if (sens.length) a.append(...morceaux('Ce que ça veut dire', sens));
          z.append(a);
        }
      }
    }
    z.closest('aside').classList.toggle('bilan', termine && mode === 'chapitre');
    album();
    const nb = mode === 'camille' ? 2 : missions.length;
    $('avance').replaceChildren(
      ...Array.from({ length: nb }, (_, k) =>
        el('i', null, termine || k < mi || (k === mi && reussi) ? 'fait' : k === mi ? 'ici' : ''),
      ),
      el('span', termine ? 'Terminé' : `Mission ${mi + 1} sur ${nb}`),
    );
    $('invite').replaceChildren(...invite());
  }
  function indice() {
    if (termine) return;
    const t = missions[mi].indice;
    dit(t, 'examine');
    ecris('Indice : ' + t, 'info');
  }

  // ---------- une commande tapée
  const ERREURS = [
    'introuvable',
    'Aucun fichier',
    'Permission',
    'non permise',
    'incorrect',
    'usage:',
    "N'est pas",
    'est un dossier',
    'guillemet',
    'erreur de syntaxe',
    "trop d'arguments",
  ];
  function valide() {
    const l = $('saisie').value.trim();
    $('saisie').value = '';
    if (!l) {
      if (reussi) suivante();
      return;
    }
    if (reussi) suivante();
    tape(l);
    if (hist[hist.length - 1] !== l) hist.push(l);
    hi = hist.length;
    const mot = l.split(/\s+/)[0];
    if (mot === 'menu' || mot === 'quitter' || mot === 'quit') return montre('chapitres');
    if (mot === 'carnet') return montre('carnet');
    if (mot === 'clear') return $('log').replaceChildren();
    if (mot === 'indice') return indice();
    if (mot === 'aide' || mot === 'help') {
      ecris('Commandes du jeu : ' + Monde.commandes.join('  '), 'info');
      return ecris(
        'Spéciales : aide  indice  carnet  menu. Tab complète les noms, ↑ ↓ rappellent les commandes.',
        'info',
      );
    }
    const avant = monde.ouvert,
      s = monde.executer(l);
    for (const x of s) ecris(x, ERREURS.some((e) => x.includes(e)) ? 'err' : '');
    if (monde.ouvert && monde.ouvert !== avant) revele(TQ.dossiers.find((d) => d.code === monde.ouvert)); // le cadenas a sauté : la photo tombe sur l'écran
    if (s.length && s[s.length - 1].includes('introuvable'))
      dit(`Je ne connais pas « ${mot} ». Tape aide pour la liste, ou indice si tu bloques.`, 'regarde');
    if (!termine && !reussi) {
      const m = missions[mi];
      if (REUSSI[m.titre](monde)) gagne();
      else {
        const c = (TQ.conseils[m.titre] || []).find(([motif]) => new RegExp(motif).test(l));
        if (c) dit(c[1], 'examine');
      } // presque : Octet dit ce qui manque
    }
    $('invite').replaceChildren(...invite());
    bas();
  }
  function complete() {
    const s = $('saisie'),
      ms = s.value.split(' '),
      der = ms.pop(),
      k = der.lastIndexOf('/') + 1,
      pre = der.slice(k);
    let cand;
    if (!ms.length && !k)
      cand = [...new Set([...Monde.commandes, 'aide', 'indice', 'menu', 'carnet'])].sort();
    else {
      const d = monde.trouve(der.slice(0, k) || '.');
      if (!d || d.type !== 'd') return;
      cand = Object.keys(d.enfants)
        .sort()
        .filter((n) => (pre[0] === '.' || n[0] !== '.') && (ms[0] !== 'cd' || d.enfants[n].type === 'd'))
        .map((n) => n + (d.enfants[n].type === 'd' ? '/' : ''));
    }
    cand = cand.filter((n) => n.startsWith(pre));
    if (!cand.length) return;
    let commun = cand[0];
    for (const n of cand) while (!n.startsWith(commun)) commun = commun.slice(0, -1);
    if (cand.length === 1 && !commun.endsWith('/')) commun += ' ';
    if (commun.length > pre.length) s.value = [...ms, der.slice(0, k) + commun].join(' ');
    else if (cand.length > 1) {
      tape(s.value);
      ecris(cand.join('  '));
    }
  }

  $('form').onsubmit = (e) => {
    e.preventDefault();
    valide();
  };
  $('saisie').onkeydown = (e) => {
    if (e.key === 'Tab' && !e.shiftKey && $('saisie').value) {
      e.preventDefault();
      complete();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      hi = Math.max(0, Math.min(hist.length, hi + (e.key === 'ArrowUp' ? -1 : 1)));
      $('saisie').value = hist[hi] || '';
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      $('log').replaceChildren();
    }
  };
  $('ecran').onclick = () => {
    if (!$('jeu').hidden && !String(getSelection())) $('saisie').focus({ preventScroll: true });
  };
  $('menu').onclick = () => montre($('chapitres').hidden ? 'chapitres' : 'jeu');
  $('bouton-carnet').onclick = () => montre($('carnet').hidden ? 'carnet' : 'jeu');
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') montre($('jeu').hidden ? 'jeu' : 'chapitres');
  });
  if (location.hash === '#camille') lanceCamille();
  else lanceChapitre(ouvert(S.chapitre) ? S.chapitre : 0);
}
