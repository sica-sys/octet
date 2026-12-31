// Le chef d'orchestre : touches, caméra, effets, écrans.
(() => {
  const { VW, VH } = Dessin,
    { T, LARG } = Moteur,
    $ = (id) => document.getElementById(id);
  const toile = $('jeu'),
    c = toile.getContext('2d', { alpha: false }),
    PAS = 1 / 60;
  // Chaque niveau : son bouton, son titre de fin, sa phrase
  const NIVEAUX = {
    chapitre1: {
      bouton: 'jouer',
      court: '1 · Circuits',
      suivant: 'rue',
      nom: 'CHAPITRE 1 — LA PRISE',
      fin: "Octet s'est échappé !",
      souvenir: "« Je m'appelle Camille. Si tu lis ça, c'est qu'il t'a choisi. »",
    },
    rue: {
      bouton: 'jouer-rue',
      court: '3 · Rue de Paris',
      suivant: 'jeux/metro.html',
      nom: 'MONDE 3 — LA RUE AUX TAUREAUX',
      fin: 'Grand Taureau débranché !',
      souvenir: "« Je courais toujours dans cette rue pour ne pas rater l'école. — Camille »",
    },
  };
  let mode = NIVEAUX[location.hash.slice(1)] ? location.hash.slice(1) : 'chapitre1',
    n,
    s,
    v,
    etat = 'accueil',
    texte = -1,
    finTexte = 0,
    gel = 0;

  const neuf = () => {
    ({ n, s } = Moteur.creer(mode));
    texte = -1;
    Dessin.preparer(n);
    $('bits').hidden = false;
    $('scene').dataset.monde = mode;
    Sons.monde(mode);
    v = {
      camX: 0,
      camY: 200,
      sx: 0,
      sy: 0,
      secousse: 0,
      particules: [],
      fantomes: [],
      ex: 1,
      ey: 1,
      pas: 0,
      porte: 0,
      flash: 0,
      joie: 0,
    };
    Sons.danger(false);
  };
  const taille = () => {
    const k = Math.min(1.34, Math.max(0.5, (toile.clientWidth / VW) * devicePixelRatio));
    toile.width = Math.round(VW * k);
    toile.height = Math.round(VH * k);
  };
  addEventListener('resize', taille);

  // Touches : les codes physiques marchent pareil en AZERTY et QWERTY
  const carte = {
    ArrowLeft: 'gauche',
    KeyA: 'gauche',
    ArrowRight: 'droite',
    KeyD: 'droite',
    ArrowDown: 'bas',
    KeyS: 'bas',
    Space: 'saut',
    ArrowUp: 'saut',
    KeyW: 'saut',
    KeyX: 'dash',
    ShiftLeft: 'dash',
    ShiftRight: 'dash',
    KeyC: 'b0',
    KeyV: 'b1',
    KeyB: 'b2',
  };
  const clavier = {},
    frappes = new Set();
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key.toLowerCase() === 'm' && !e.repeat) Sons.muet();
    if (e.code === 'Escape' && !e.repeat && (etat === 'jeu' || etat === 'pause'))
      ecran(etat === 'jeu' ? 'pause' : 'jeu');
    if (etat !== 'jeu') return;
    if (e.code === 'KeyR' && !e.repeat && s.mort <= 0) {
      s.mort = 0.3;
      s.morts++;
    }
    const k = carte[e.code];
    if (k) {
      clavier[e.code] = true;
      if (!e.repeat) frappes.add(k);
      e.preventDefault();
    }
  });
  addEventListener('keyup', (e) => {
    delete clavier[e.code];
  });
  addEventListener('blur', () => {
    for (const k in clavier) delete clavier[k];
    if (etat === 'jeu') ecran('pause');
  });

  function commandes() {
    const e = {};
    for (const k in clavier) e[carte[k]] = true;
    for (const k of frappes) e[k] = true; // une frappe très courte compte quand même
    frappes.clear();
    for (const m of navigator.getGamepads?.() || [])
      if (m) {
        const b = (i) => m.buttons[i]?.pressed;
        if (m.axes[0] < -0.35 || b(14)) e.gauche = true;
        if (m.axes[0] > 0.35 || b(15)) e.droite = true;
        if (m.axes[1] > 0.55 || b(13)) e.bas = true;
        if (b(0)) e.saut = true;
        if (b(2) || b(1) || b(7)) e.dash = true;
      }
    return e;
  }

  const eclats = (x, y, nb, coul, force = 200, o = {}) => {
    for (let i = 0; i < nb; i++) {
      const a = Math.random() * 6.28,
        f = force * (0.3 + Math.random());
      v.particules.push({
        x,
        y,
        vx: Math.cos(a) * f,
        vy: Math.sin(a) * f + (o.haut || 0),
        r: 2 + Math.random() * 4,
        vie: 0.3 + Math.random() * 0.4,
        coul: Array.isArray(coul) ? coul[i % coul.length] : coul,
        g: o.g ?? 500,
        rond: o.rond,
      });
    }
  };
  const reactions = {
    saut: (x, y) => {
      eclats(x + 14, y, 7, '#fff', 90, { g: -60, rond: true });
      v.ex = 0.78;
      v.ey = 1.25;
    },
    double: (x, y) => {
      eclats(x + 14, y, 12, '#8ffcf2', 150, { rond: true });
      v.ex = 0.75;
      v.ey = 1.28;
    },
    mur: (x, y) => {
      eclats(x + 14, y, 8, '#fff', 120, { rond: true });
      v.ex = 0.8;
      v.ey = 1.2;
    },
    dash: () => {
      v.secousse = 5;
      v.ex = 1.4;
      v.ey = 0.75;
    },
    glisse: (x, y) => eclats(x + 14, y, 10, '#ffce6b', 130),
    pose: (x, y, f) => {
      eclats(x, y, Math.min(14, (f / 55) | 0), '#fff', 120, { haut: -40, g: 100, rond: true });
      v.ex = 1.28;
      v.ey = 0.75;
    },
    craque: (x, y) => eclats(x, y + 10, 8, '#ff8a5c', 80),
    choc: (x, y) => {
      eclats(x, y, 12, '#ffce6b', 200);
      v.secousse = 6;
    },
    detruit: (x, y) => {
      eclats(x, y, 26, ['#f29a2e', '#ff4d5e', '#fff', '#e9eef0'], 330);
      v.secousse = 10;
      gel = 0.06;
      v.joie = 0.6;
    },
    mort: (x, y) => {
      eclats(x, y, 34, ['#f4e3bd', '#5ffbee', '#ff6b4a'], 360);
      v.secousse = 14;
      v.flash = 0.45;
      gel = 0.08;
      Sons.danger(false);
    },
    disquette: (x, y) => {
      eclats(x, y, 18, ['#ff5fa2', '#fff'], 210, { g: 0 });
      v.joie = 0.9;
    },
    borne: (x, y) => eclats(x, y, 14, '#5ffbee', 150, { g: -100 }),
    porte: (x, y) => {
      eclats(x, y, 26, '#7dff9c', 260);
      v.secousse = 8;
      v.joie = 1;
      dire('Porte déverrouillée : elle est en bas, à droite !');
    },
    trouve: (x, y, k) => {
      eclats(x, y, 34, ['#5ffbee', '#ffce6b', '#fff'], 300, { g: 0 });
      v.joie = 1.2;
      v.secousse = 8;
      dire(
        [
          'Bit trouvé : la COULEUR. Touche C pour la débrancher.',
          'Bit trouvé : la GRAVITÉ. Touche V pour la débrancher.',
          'Bit trouvé : le TEMPS. Touche B pour le débrancher.',
        ][k],
      );
    },
    bit: (k) => {
      v.secousse = 7;
      v.flash = 0.18;
      eclats(s.p.x + 14, s.p.y + 20, 16, ['#ffce6b', '#5ffbee', '#ff5fa2'][k], 240, { g: 0 });
    },
    alerte: () => {},
    monte: (x, y) => {
      eclats(x, y, 8, '#fff6dc', 120, { g: 60, rond: true });
      v.ey = 0.8;
      v.joie = 0.5;
    },
    caisse: (x, y) => {
      eclats(x, y, 14, ['#d99c5c', '#b97840', '#ffb03a'], 320);
      v.secousse = Math.max(v.secousse, 5);
    },
    charge: (x, y) => {
      eclats(x, y, 12, '#fff6dc', 160, { g: 0, rond: true });
      v.secousse = 6;
    },
    coince: (x, y) => {
      eclats(x, y, 16, ['#fff', '#dfe6ea', '#ffcf6b'], 260);
      v.secousse = 11;
    },
    touche: (x, y) => {
      eclats(x, y, 24, ['#4a3a78', '#f0b429', '#fff'], 340);
      v.secousse = 14;
      gel = 0.1;
      v.joie = 0.6;
    },
    horde: () => {
      v.secousse = 16;
      Sons.danger(true);
    },
    fracas: (x, y) => {
      eclats(x, y, 60, ['#c8383f', '#f0b429', '#fff6dc', '#d99c5c'], 480);
      v.secousse = 24;
      gel = 0.08;
      Sons.danger(false);
      dire("Le troupeau s'est écrasé dans la barricade ! Monte par-dessus.");
    },
    grand: () => {
      v.secousse = 12;
      Sons.danger(true);
    },
    victoire: (x, y) => {
      eclats(x, y, 70, ['#4a3a78', '#f0b429', '#ff5f4a', '#fff'], 520);
      v.secousse = 24;
      v.flash = 0.4;
      gel = 0.18;
      v.joie = 2;
      Sons.danger(false);
      dire('Grand Taureau battu ! La grille est ouverte.');
    },
    grille: () => {},
    silence: () => {
      v.secousse = 18;
      Sons.danger(true);
    },
    fin: (x, y) => {
      eclats(x, y, 50, ['#5ffbee', '#ffce6b', '#ff5fa2'], 360);
      setTimeout(() => etat === 'jeu' && ecran('fin'), 900);
    },
  };

  // effets animés pixelfx : événement du moteur -> [effet, taille, vitesse, décalage vertical]
  const EFFET = {
    mort: ['malediction', 2.6, 1.2, -10],
    eclair: ['eclair-appel', 1, 1.4, -30],
    encorne: ['pouf', 1.2, 1.3],
    foreuse: ['pow', 0.9, 1.4],
    disquette: ['disquette', 1.3, 1.4],
    trouve: ['apparition', 1, 1.6],
    dash: ['dash', 1, 1.2, 20],
    pose: ['atterrit', 0.8, 1.4, -14],
    choc: ['choc', 0.7, 1.6],
    detruit: ['explose', 0.7, 1.8],
    porte: ['etincelle', 1.2, 1.2],
    borne: ['retour', 1, 1.3],
    fin: ['apparition', 1.4, 1.2],
    touche: ['zap', 1, 1.3],
    caisse: ['fumee', 0.6, 1.8],
    fracas: ['grosse-explosion', 1.2, 1.6],
    victoire: ['grosse-explosion', 1, 1.5],
    craque: ['choc', 0.4, 2],
  };
  // (26/12) sons choisis par Sica (fiche ennemis-sons-animations.md) : événement du moteur -> fichier de sons/
  const SON = { vise: 'alarme', encorne: 'feu-artifice', tombe: 'robot', eclair: '' };
  const son = (nom) => (mode === 'rue' && nom === 'detruit' ? 'explosion' : (SON[nom] ?? nom));
  function effet(nom, x, y) {
    if (nom === 'detruit' && mode !== 'rue') nom = 'foreuse'; // la foreuse détruite : Cartoon-pow (le taureau garde son explosion)
    if (nom === 'retour' && self.Effets)
      return Effets.jouer('vol-vie', s.p.x + LARG / 2, s.p.y + s.p.h / 2, 1.1, { vitesse: 1.3 });
    const e = EFFET[nom];
    if (!e || !self.Effets || typeof x !== 'number') return;
    Effets.jouer(e[0], nom === 'dash' ? x + LARG / 2 : x, y + (e[3] || 0), e[1], {
      vitesse: e[2],
      miroir: nom === 'dash' && s.p.sens > 0,
    });
  }

  function dire(m, danger) {
    const z = $('message');
    z.textContent = m;
    z.classList.toggle('danger', !!danger);
    z.hidden = false;
    finTexte = s.t + 5.5;
  }
  const duree = (x) => `${(x / 60) | 0}:${String((x % 60) | 0).padStart(2, '0')}`;

  function avancer(e) {
    if (gel > 0) {
      gel -= PAS;
      if (e.saut) frappes.add('saut');
      if (e.dash) frappes.add('dash');
      for (const k of ['b0', 'b1', 'b2']) if (e[k]) frappes.add(k);
      return;
    }
    Moteur.pas(n, s, e, PAS);
    for (const [nom, ...arg] of s.ev) {
      reactions[nom]?.(...arg);
      effet(nom, ...arg);
      Sons.jouer(son(nom));
      if (nom === 'silence') Sons.jouer('frisson');
    }
    s.ev.length = 0;
    if (self.Effets) Effets.avancer(PAS);
    const p = s.p,
      cx = p.x + LARG / 2;
    while (texte + 1 < n.textes.length && cx >= n.textes[texte + 1][0] * T) {
      texte++;
      dire(n.textes[texte][1], n.textes[texte][2]);
    }
    if (s.t > finTexte) $('message').hidden = true;
    const mx = Math.max(0, Math.min(n.L * T - VW, cx - VW / 2 + p.sens * 90 + (s.silence !== null ? 60 : 0))),
      my = Math.max(0, Math.min(n.H * T - VH, p.y - VH * 0.56));
    v.camX += (mx - v.camX) * 0.085;
    v.camY += (my - v.camY) * 0.11;
    v.secousse *= 0.86;
    v.sx = (Math.random() - 0.5) * v.secousse;
    v.sy = (Math.random() - 0.5) * v.secousse;
    v.ex += (1 - v.ex) * 0.18;
    v.ey += (1 - v.ey) * 0.18;
    v.pas += Math.abs(p.vx) * PAS * 0.045;
    v.joie -= PAS;
    v.flash = Math.max(0, v.flash - PAS * 2);
    if (s.ouverte || s.rue?.grille) v.porte = Math.min(1, v.porte + PAS * 2);
    if (p.dash > 0) v.fantomes.push({ x: cx, y: p.y + p.h, sens: p.sens, vie: 0.3, t: s.t });
    v.fantomes = v.fantomes.filter((f) => (f.vie -= PAS) > 0);
    v.particules = v.particules.filter((q) => {
      q.vie -= PAS;
      q.vy += q.g * PAS;
      q.x += q.vx * PAS;
      q.y += q.vy * PAS;
      return q.vie > 0;
    });
  }
  let avantBarre = '';
  function barre() {
    const d = s.pris.filter(Boolean).length + '/' + s.pris.length,
      t = duree(s.chrono),
      k = d + t + s.p.dashPret + Moteur.code(s) + s.dispo;
    if (k === avantBarre) return;
    avantBarre = k;
    $('nb-disquettes').textContent = d;
    $('chrono').textContent = t;
    $('nb-morts').textContent = s.morts;
    $('nom-monde').textContent = NIVEAUX[mode].court;
    $('dash').classList.toggle('pret', s.p.dashPret);
    [...$('bits').children].forEach((b, i) => {
      b.hidden = !s.dispo[i];
      b.classList.toggle('coupe', !s.bits[i]);
      b.querySelector('b').textContent = s.bits[i] ? '1' : '0';
    });
  }
  function route() {
    // la route : où en est Octet dans le niveau
    const p = Math.max(0, Math.min(1, (s.p.x + LARG / 2) / (n.L * T))) * 100;
    $('route-fait').style.width = p + '%';
    $('route-octet').style.left = p + '%';
  }
  const rendu = () => {
    c.setTransform(toile.width / VW, 0, 0, toile.height / VH, 0, 0);
    Dessin.dessiner(c, n, s, v);
    if (self.Effets) {
      c.save();
      c.translate(-Math.round(v.camX + v.sx), -Math.round(v.camY + v.sy));
      Effets.dessiner(c);
      c.restore();
    }
    barre();
    if (etat === 'jeu') route();
  };

  function ecran(nom) {
    etat = nom;
    for (const k of ['accueil', 'pause', 'fin']) $(k).hidden = k !== nom;
    $('barre').hidden = $('route').hidden = nom === 'accueil' || nom === 'fin';
    if (nom !== 'jeu') $('message').hidden = true;
    Sons.pause(nom === 'pause');
    if (nom === 'fin') {
      const d = s.pris.filter(Boolean).length,
        tout = s.pris.length,
        i = NIVEAUX[mode];
      Sons.danger(false);
      const et = 1 + (d === tout) + (s.morts === 0);
      $('titre-fin').textContent = i.fin;
      $('nom-niveau').textContent = i.nom;
      $('etoiles-fin').textContent = Progres.texte(et);
      $('f-disq').textContent = `${d}/${tout}`;
      $('f-temps').textContent = duree(s.chrono);
      $('f-morts').textContent = s.morts;
      $('f-morts-nom').textContent = 'fois touché';
      $('f-taureaux-case').hidden = !s.rue;
      if (s.rue) $('f-taureaux').textContent = s.rue.battus;
      $('conseil').textContent =
        et === 3
          ? 'Les 3 étoiles : bravo !'
          : d < tout
            ? `Pour une étoile de plus : ramasse les ${tout} disquettes.`
            : 'Pour une étoile de plus : finis sans être touché une seule fois.';
      Progres.garder(mode, et);
      $('souvenir').textContent = i.phrase
        ? i.phrase
        : d === tout
          ? i.souvenir
          : `Souvenir abîmé : il manque ${tout - d} ${tout - d > 1 ? 'disquettes' : 'disquette'} pour le lire en entier.`;
      $('suivant').hidden = !i.suivant || !!Aventure.actif();
      Aventure.terminer(document.querySelector('#fin .carte-fin'), 'jeux/aventure.html');
    }
    document.querySelector(nom === 'accueil' ? '#vers-aventure' : `#${nom} button`)?.focus();
  }
  const jouer = () => {
    Sons.demarrer();
    document.activeElement?.blur();
    ecran('jeu');
  };
  const lancer = (m) => {
    mode = m;
    neuf();
    jouer();
  };
  for (const k in NIVEAUX) $(NIVEAUX[k].bouton).onclick = () => lancer(k);
  for (const b of document.querySelectorAll('.menu'))
    b.onclick = () => {
      neuf();
      ecran('accueil');
    };
  $('suivant').onclick = () => {
    const x = NIVEAUX[mode].suivant;
    if (NIVEAUX[x]) lancer(x);
    else location.href = x;
  };
  $('bouton-pause').onclick = () => ecran('pause');
  $('reprendre').onclick = jouer;
  $('recommencer').onclick = $('rejouer').onclick = () => {
    neuf();
    jouer();
  };

  neuf();
  taille();
  v.camY = Math.max(0, s.p.y - VH * 0.56);
  $('vers-aventure').focus();
  if (Aventure.actif()) {
    Aventure.habiller();
    lancer(mode);
  } // mode Aventure : on joue tout de suite, en style Minitel
  let avant = performance.now(),
    reste = 0;
  function boucle(m) {
    const dt = Math.min(0.1, (m - avant) / 1000);
    avant = m;
    if (etat === 'jeu') {
      reste += dt;
      while (reste >= PAS) {
        avancer(commandes());
        reste -= PAS;
      }
    }
    if (etat !== 'accueil') rendu(); // le menu cache tout le décor : rien à dessiner derrière
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
  window.OctetTest = { etat: () => ({ n, s, v }), avancer, rendu, ecran };
})();
