// Règles du jeu : déplacements, collisions, pièges. Aucun dessin ici, pour pouvoir tester sans écran.
if (typeof require === 'function') require('./mondes/rue.js');
const Moteur = (() => {
  const T = 40;
  const LARG = 28,
    HAUT = 46,
    HAUT_GLISSE = 26;

  // Petits outils pour fabriquer un niveau dans une grille pleine
  function outils(L, H) {
    const g = Array.from({ length: H }, () => Array(L).fill('#'));
    const creuser = (x, y, w, h) => {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = '.';
    };
    const mur = (x, y, w, h) => {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = '#';
    };
    const mettre = (c, ...pts) =>
      pts.forEach(([x, y]) => {
        g[y][x] = c;
      });
    const colonne = (c, x, y1, y2) => {
      for (let j = y1; j <= y2; j++) g[j][x] = c;
    };
    const rangee = (c, x1, x2, y) => {
      for (let i = x1; i <= x2; i++) g[y][i] = c;
    };

    const zone = (c, x1, x2, y1, y2) => {
      for (let y = y1; y <= y2; y++) rangee(c, x1, x2, y);
    };
    return { g, creuser, mur, mettre, colonne, rangee, zone };
  }

  function chapitre1() {
    const { g, creuser, mur, mettre, colonne, rangee, zone } = outils(254, 22);
    // A. Réveil : marcher et sauter
    creuser(2, 8, 17, 7);
    mur(10, 14, 2, 1);
    mur(14, 13, 3, 2);
    mettre('S', [11, 12], [15, 11]);
    // B. Les trous : double saut
    creuser(19, 6, 21, 9);
    creuser(22, 15, 5, 7);
    creuser(30, 15, 7, 7);
    rangee('-', 33, 34, 13);
    mettre('S', [24, 11], [33, 10]);
    // C. Passage bas : glisser
    creuser(40, 14, 5, 1);
    mettre('S', [42, 14]);
    // D. Le puits : sauter de mur en mur
    creuser(45, 11, 2, 4);
    creuser(47, 1, 3, 14);
    mettre('C', [45, 14]);
    mettre('S', [48, 8]);
    // E. Les éclairs : attendre, puis foncer
    creuser(50, 1, 31, 5);
    mettre('C', [52, 5]);
    colonne('e', 56, 1, 5);
    colonne('e', 61, 1, 5);
    colonne('e', 62, 1, 5);
    colonne('E', 69, 1, 5);
    mettre('0', [71, 4]);
    zone('E', 74, 78, 1, 5);
    mettre('S', [65, 3], [66, 5]);
    // F. La grande salle : grimper jusqu'à la prise qui ouvre la porte
    creuser(81, 1, 20, 17);
    rangee('-', 84, 86, 15);
    rangee('c', 88, 90, 12);
    rangee('-', 93, 95, 9);
    rangee('-', 97, 99, 6);
    mettre('C', [82, 17]);
    mettre('L', [98, 5]);
    mettre('B', [89, 8], [95, 13]);
    mettre('S', [94, 6], [85, 4]);
    creuser(101, 14, 1, 4);
    colonne('D', 101, 14, 17);
    // G. Les plaques qui tombent
    creuser(102, 9, 27, 9);
    creuser(107, 18, 18, 4);
    rangee('F', 109, 110, 16);
    rangee('F', 114, 115, 16);
    rangee('F', 119, 120, 15);
    mettre('C', [104, 17]);
    mettre('B', [117, 11]);
    mettre('S', [112, 13]);
    // H. Le métro souterrain : flotter, figer une rame, lire une porte
    creuser(129, 9, 62, 9);
    mettre('C', [130, 17]);
    mettre('1', [132, 16]);
    creuser(136, 18, 18, 4);
    zone('E', 142, 147, 9, 11);
    mettre('S', [145, 15]);
    mettre('C', [155, 17]);
    mettre('2', [157, 16]);
    creuser(160, 18, 16, 4);
    zone('E', 163, 172, 9, 10);
    zone('E', 163, 172, 18, 21);
    zone('R', 161, 170, 16, 17);
    mettre('S', [168, 14]); // rame de 10 cases : figée au milieu, elle fait un pont jusqu'aux deux bords
    mettre('C', [177, 17]);
    zone('G', 182, 182, 9, 17);
    // I. Le Silence arrive : courir, et débrancher sans s'arrêter
    creuser(191, 10, 60, 8);
    mettre('C', [191, 17]);
    mur(199, 17, 2, 1);
    creuser(204, 18, 4, 4);
    mur(212, 10, 5, 7);
    zone('E', 220, 224, 10, 17);
    creuser(228, 18, 8, 4);
    rangee('c', 229, 234, 18);
    mur(240, 16, 2, 2);
    mettre('S', [205, 14], [231, 13]);
    mettre('X', [247, 17]);
    mettre('P', [4, 14]);
    return g;
  }

  const textes = [
    [0, 'Octet ? Tu bouges ! Flèches pour marcher, Espace pour sauter.'],
    [19, "Appuie encore sur Espace en l'air : double saut !"],
    [36, 'Trop bas ? Cours, puis flèche du bas pour glisser.'],
    [45, 'Colle-toi au mur, puis Espace. Encore. Et encore.'],
    [51, 'Ces éclairs clignotent. Attends le bon moment.'],
    [63, "Celui-là ne s'éteint jamais. Touche X : fonce à travers !"],
    [72, 'Ce mur est trop épais pour foncer. Débranche la couleur : touche C.'],
    [81, 'Branche-toi à la prise, tout en haut. X détruit les foreuses.'],
    [86, "Sans couleur, les plateformes colorées n'existent plus."],
    [103, 'Ne reste pas sur ces plaques, elles tombent.'],
    [133, 'Trop loin pour sauter. Débranche la gravité : V. Espace monte, ↓ descend.'],
    [
      158,
      'Débranche le temps : touche B. Débranche le temps (B) quand la rame est au milieu : elle fait un pont. En marche, son câble électrise tout au-dessus.',
    ],
    [178, "La porte veut 110. Dans l'ordre : couleur, gravité, temps."],
    [192, "Octet… le Silence t'a trouvé. COURS !", true],
  ];

  function creer(nom = 'chapitre1') {
    const monde = globalThis.Mondes?.[nom],
      g = monde ? monde.niveau(outils) : chapitre1(),
      H = g.length,
      L = g[0].length;
    const n = {
      nom,
      g,
      L,
      H,
      monde,
      trouvailles: [],
      rames: [],
      codes: [],
      disquettes: [],
      bornes: [],
      eclairs: [],
      plaques: [],
      foreuses: [],
      porte: null,
      prise: null,
      sortie: null,
      textes: monde ? monde.textes : textes,
    };
    monde?.preparer(n);
    let depart;
    const vu = new Set();
    for (let y = 0; y < H; y++)
      for (let x = 0; x < L; x++) {
        const c = g[y][x];
        if (c === '#' || c === '.' || vu.has(y * L + x)) continue;
        if (c === 'P') depart = { x: x * T + 6, y: (y + 1) * T - HAUT };
        if (c === 'S') n.disquettes.push({ x: x * T + 20, y: y * T + 20 });
        if (c === 'C') n.bornes.push({ x: x * T + 20, y: (y + 1) * T });
        if ('012'.includes(c)) n.trouvailles.push({ x: x * T + 20, y: y * T + 20, k: +c });
        if (c === 'B') n.foreuses.push({ x: x * T + 20, y: y * T + 20 });
        if (c === 'L') n.prise = { x: x * T + 20, y: y * T + 20 };
        if (c === 'X') n.sortie = { x: x * T + 20, y: (y + 1) * T };
        if ('eE-FDcRG'.includes(c)) {
          let w = 1,
            h = 1;
          while (g[y][x + w] === c) w++;
          while (y + h < H && g[y + h][x] === c) h++;
          for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) vu.add((y + j) * L + x + i);
          const r = { x: x * T, y: y * T, w: w * T, h: h * T };
          if (c === 'e' || c === 'E')
            n.eclairs.push({ ...r, fixe: c === 'E', phase: n.eclairs.length * 0.9 });
          else if (c === 'D') n.porte = r;
          else if (c === 'R') {
            let k = y - 1;
            while (k > 0 && !'#eE'.includes(g[k][x + 2])) k--; // la caténaire monte du toit jusqu'au plafond (ou aux éclairs)
            n.rames.push({ ...r, x1: 160 * T, x2: 176 * T, haut: (k + 1) * T });
          } else if (c === 'G') n.codes.push({ ...r, code: '110' });
          else n.plaques.push({ ...r, tombe: c === 'F', couleur: c === 'c' });
        }
        g[y][x] = '.';
      }
    const s = {
      t: 0,
      chrono: 0,
      morts: 0,
      fini: false,
      mort: 0,
      silence: null,
      ouverte: false,
      borne: -1,
      p: null,
      pris: n.disquettes.map(() => false),
      plaques: n.plaques.map(() => ({ t: 0, dy: 0 })),
      foreuses: [],
      av: {},
      ev: [],
      tm: 0,
      bits: [true, true, true],
      repart: 9,
      dispo: [false, false, false],
    };
    n.depart = depart;
    replacer(n, s);
    return { n, s };
  }

  function replacer(n, s) {
    const b = s.borne >= 0 ? n.bornes[s.borne] : null;
    s.p = {
      x: b ? b.x - LARG / 2 : n.depart.x,
      y: b ? b.y - HAUT : n.depart.y,
      vx: 0,
      vy: 0,
      h: HAUT,
      sens: 1,
      sol: false,
      mur: 0,
      sauts: 0,
      coyote: 0,
      tampon: 0,
      dash: 0,
      dashPret: true,
      repos: 0,
      glisse: 0,
      bloque: 0,
      invul: 0,
    };
    s.mort = 0;
    s.silence = null;
    s.bits = [true, true, true];
    s.repart = 9;
    s.plaques = n.plaques.map(() => ({ t: 0, dy: 0 }));
    s.foreuses = n.foreuses.map((f) => ({ x: f.x, y: f.y, mode: 0, t: 0, vie: true }));
    n.monde?.revenir(n, s);
  }
  // Copie complète d'une partie en cours (les robots de test essaient plusieurs suites possibles)
  const copier = (n, s) => ({
    ...s,
    p: { ...s.p },
    av: { ...s.av },
    ev: [],
    pris: s.pris.slice(),
    dispo: s.dispo.slice(),
    plaques: s.plaques.map((o) => ({ ...o })),
    foreuses: s.foreuses.map((o) => ({ ...o })),
    ...(n.monde && { [n.nom]: n.monde.copier(s[n.nom]) }),
  });

  const plein = (n, s, tx, ty) => {
    if (tx < 0 || tx >= n.L || ty < 0) return true;
    if (ty >= n.H) return false;
    if (n.g[ty][tx] === '#') return true;
    if (n.monde?.solide(n, s, tx, ty)) return true;
    for (const k of n.codes)
      if (tx * T === k.x && ty * T >= k.y && ty * T < k.y + k.h && code(s) !== k.code && !s.dansPorte)
        return true;
    const d = n.porte;
    return !!d && !s.ouverte && tx * T === d.x && ty * T >= d.y && ty * T < d.y + d.h;
  };
  const touche = (n, s, x, y, w, h) => {
    for (let ty = Math.floor(y / T); ty <= Math.floor((y + h - 0.01) / T); ty++)
      for (let tx = Math.floor(x / T); tx <= Math.floor((x + w - 0.01) / T); tx++)
        if (plein(n, s, tx, ty)) return true;
    return false;
  };
  const croise = (a, x, y, w, h) => a.x < x + w && a.x + LARG > x && a.y < y + h && a.y + a.h > y;

  const code = (s) => s.bits.map((b) => (b ? 1 : 0)).join('');
  // Une rame va et vient entre deux bords ; elle se fige quand le temps est débranché
  function placeRame(r, tm) {
    const l = r.x2 - r.x1 - r.w,
      q = (tm * 250) % (2 * l);
    return r.x1 + (q < l ? q : 2 * l - q);
  }

  // 0 = éteint, 1 = prévient, 2 = allumé
  function etatEclair(e, t) {
    if (e.fixe) return 2;
    const c = (t + e.phase) % 2.4;
    return c < 1.1 ? 0 : c < 1.4 ? 1 : 2;
  }

  function mourir(s) {
    if (s.mort > 0) return;
    s.mort = 1.2;
    s.morts++; // (26/12, Sica) 1,2 s au lieu de 0,6 : le temps de voir l'animation de mort
    s.ev.push(['mort', s.p.x + LARG / 2, s.p.y + s.p.h / 2]);
  }

  function pas(n, s, e, dt) {
    s.t += dt;
    const av = s.av,
      appui = (k) => e[k] && !av[k];
    const saute = appui('saut'),
      fonce = appui('dash');
    s.av = { saut: !!e.saut, dash: !!e.dash, b0: !!e.b0, b1: !!e.b1, b2: !!e.b2 };
    if (s.bits[2]) {
      s.tm += dt;
      s.repart += dt;
    }
    if (s.fini) return;
    s.chrono += dt;
    if (s.mort > 0) {
      s.mort -= dt;
      if (s.mort <= 0) {
        replacer(n, s);
        s.ev.push(['retour']);
      }
      return;
    }

    for (let k = 0; k < 3; k++)
      if (s.dispo[k] && e['b' + k] && !av['b' + k]) {
        const allumer = !s.bits[k],
          flottait = !s.bits[1],
          fige = !s.bits[2];
        s.bits = [true, true, true];
        if (!allumer) s.bits[k] = false;
        if (flottait && s.bits[1]) {
          s.p.sauts = 1;
          s.p.dashPret = true;
        }
        if (fige && s.bits[2]) s.repart = 0;
        s.ev.push(['bit', k, allumer]);
      }
    const flotte = !s.bits[1];
    s.dansPorte = n.codes.some((k) => croise(s.p, k.x, k.y, k.w, k.h)); // déjà dedans : la porte ne se referme pas sur lui

    n.monde?.avant(n, s, dt, pourMondes);
    const p = s.p,
      dir = (e.droite ? 1 : 0) - (e.gauche ? 1 : 0);
    for (const k of ['coyote', 'tampon', 'repos', 'bloque', 'invul', 'glisse']) p[k] = Math.max(0, p[k] - dt);
    if (saute) p.tampon = 0.12;
    if (dir && p.bloque <= 0 && p.dash <= 0) p.sens = dir;

    if (fonce && p.dashPret && p.repos <= 0) {
      p.dash = 0.17;
      p.dashPret = false;
      p.repos = 0.36;
      p.invul = 0.24;
      p.glisse = 0;
      if (dir) p.sens = dir;
      s.ev.push(['dash', p.x, p.y]);
    }

    // Glissade : la taille diminue, on ne se relève que s'il y a la place
    const peutSeLever = () => !touche(n, s, p.x, p.y - (HAUT - p.h), LARG, HAUT);
    if (e.bas && p.sol && p.h === HAUT && !flotte) {
      p.h = HAUT_GLISSE;
      p.y += HAUT - HAUT_GLISSE;
      if (Math.abs(p.vx) > 150) {
        p.glisse = 0.45;
        s.ev.push(['glisse', p.x, p.y + p.h]);
      }
    } else if (p.h === HAUT_GLISSE && !e.bas && p.glisse <= 0 && peutSeLever()) {
      p.y -= HAUT - HAUT_GLISSE;
      p.h = HAUT;
    }
    const bas = p.h === HAUT_GLISSE;

    if (p.dash > 0) {
      p.dash -= dt;
      p.vx = p.sens * 900;
      p.vy = 0;
      if (p.dash <= 0) p.vx = p.sens * 330;
    } else if (flotte) {
      const vers = (v, but, a) => v + Math.max(-a * dt, Math.min(a * dt, but - v)),
        haut = (e.bas ? 1 : 0) - (e.saut ? 1 : 0);
      p.vx = vers(p.vx, dir * 240, dir ? 1100 : 260);
      p.vy = vers(p.vy, haut * 200, haut ? 1000 : 260);
    } else {
      if (p.glisse > 0 && bas) p.vx = p.sens * 440;
      else if (p.bloque <= 0) {
        const but = dir * (bas ? 150 : 300),
          acc = (p.sol ? 3000 : 2100) * dt;
        p.vx += Math.max(-acc, Math.min(acc, but - p.vx));
      }
      p.vy += (p.vy < 0 && !e.saut ? 3900 : 2200) * dt;
      p.vy = Math.min(p.vy, p.mur && dir === p.mur && p.vy > 0 ? 130 : 860);
    }

    if (p.tampon > 0 && !flotte && (!bas || peutSeLever())) {
      let ok = true;
      if (p.coyote > 0) {
        p.vy = -765;
        p.sauts = 1;
        s.ev.push(['saut', p.x, p.y + p.h]);
      } else if (p.mur) {
        p.vy = -720;
        p.vx = -p.mur * 340;
        p.sens = -p.mur;
        p.bloque = 0.13;
        p.sauts = 1;
        p.dashPret = true;
        s.ev.push(['mur', p.x, p.y + 20]);
      } else if (p.sauts < 2) {
        p.vy = -680;
        p.sauts = 2;
        s.ev.push(['double', p.x, p.y + p.h]);
      } else ok = false;
      if (ok) {
        p.tampon = 0;
        p.coyote = 0;
        p.dash = 0;
        p.glisse = 0;
        if (bas) {
          p.y -= HAUT - HAUT_GLISSE;
          p.h = HAUT;
        }
      }
    }

    n.monde?.bouge(s);
    // Déplacement horizontal
    p.x += p.vx * dt;
    if (touche(n, s, p.x, p.y, LARG, p.h)) {
      p.x = p.vx > 0 ? Math.floor((p.x + LARG) / T) * T - LARG : Math.ceil(p.x / T) * T;
      p.vx = 0;
      p.dash = 0;
    }
    // Déplacement vertical
    const basAvant = p.y + p.h,
      etaitSol = p.sol,
      chute = p.vy;
    p.y += p.vy * dt;
    p.sol = false;
    if (touche(n, s, p.x, p.y, LARG, p.h)) {
      if (p.vy > 0) {
        p.y = Math.floor((p.y + p.h) / T) * T - p.h;
        p.sol = true;
      } else p.y = Math.ceil(p.y / T) * T;
      p.vy = 0;
    }
    n.plaques.forEach((q, i) => {
      const o = s.plaques[i];
      if (q.couleur && !s.bits[0]) return;
      if (o.t > 0) {
        o.t += dt;
        if (o.t > 0.5) o.dy += (200 + o.dy * 4) * dt;
        if (o.t > 2.8) {
          o.t = 0;
          o.dy = 0;
        }
      }
      if (
        o.dy === 0 &&
        p.vy >= 0 &&
        p.x + LARG > q.x &&
        p.x < q.x + q.w &&
        basAvant <= q.y + 0.5 &&
        p.y + p.h >= q.y
      ) {
        p.y = q.y - p.h;
        p.vy = 0;
        p.sol = true;
        if (q.tombe && o.t === 0) {
          o.t = dt;
          s.ev.push(['craque', q.x + q.w / 2, q.y]);
        }
      }
    });
    for (const r of n.rames) {
      const x = placeRame(r, s.tm);
      if (!s.bits[2] || s.repart < 0.35) {
        // figée : on peut monter dessus
        if (p.vy >= 0 && p.x + LARG > x && p.x < x + r.w && basAvant <= r.y + 0.5 && p.y + p.h >= r.y) {
          p.y = r.y - p.h;
          p.vy = 0;
          p.sol = true;
        }
      } else if (croise(p, x + 4, r.y + 4, r.w - 8, r.h - 4)) return mourir(s);
      else if (croise(p, x + 10, r.haut, r.w - 20, r.y - r.haut)) return mourir(s); // en marche, sa caténaire électrise tout au-dessus : on ne passe pas en flottant, il faut la figer
    }
    n.monde?.poser(s, basAvant, pourMondes);
    if (p.sol) {
      p.coyote = 0.09;
      p.sauts = 0;
      if (p.dash <= 0) p.dashPret = true;
      if (!etaitSol && chute > 250) s.ev.push(['pose', p.x + LARG / 2, p.y + p.h, chute]);
    } else if (p.coyote <= 0 && p.sauts === 0) p.sauts = 1;
    p.mur = p.sol
      ? 0
      : touche(n, s, p.x + 2, p.y + 6, LARG, p.h - 12)
        ? 1
        : touche(n, s, p.x - 2, p.y + 6, LARG, p.h - 12)
          ? -1
          : 0;

    const cx = p.x + LARG / 2,
      cy = p.y + p.h / 2;
    if (p.y > n.H * T) {
      if (!s.mort) s.ev.push(['tombe']);
      return mourir(s);
    } // (26/12, fiche de Sica) robot-chatter quand Octet tombe

    if (n.monde) {
      n.monde.apres(n, s, pourMondes);
      if (s.mort > 0) return;
    }
    if (s.bits[0])
      for (const ec of n.eclairs)
        if (p.invul <= 0 && etatEclair(ec, s.tm) === 2 && croise(p, ec.x + 10, ec.y, ec.w - 20, ec.h)) {
          s.ev.push(['eclair', p.x + LARG / 2, p.y + p.h / 2]);
          return mourir(s);
        }

    for (let i = 0; i < s.foreuses.length; i++) {
      const f = s.foreuses[i],
        m = n.foreuses[i];
      if (!f.vie) continue;
      f.t += dt;
      if (f.mode === 0) {
        f.x = m.x + Math.sin(f.t * 1.6) * 70;
        f.y = m.y + Math.sin(f.t * 3.1) * 9;
        if (Math.abs(cx - f.x) < 55 && cy > f.y + 20 && cy - f.y < 330) {
          f.mode = 1;
          f.t = 0;
          s.ev.push(['vise', f.x, f.y]);
        }
      } else if (f.mode === 1) {
        if (f.t > 0.42) {
          f.mode = 2;
          f.t = 0;
        }
      } else if (f.mode === 2) {
        f.y += 620 * dt;
        if (plein(n, s, Math.floor(f.x / T), Math.floor((f.y + 24) / T)) || f.t > 0.8) {
          f.mode = 3;
          f.t = 0;
          s.ev.push(['choc', f.x, f.y + 20]);
        }
      } else if (f.t > 0.5) {
        const dx = m.x - f.x,
          dy = m.y - f.y,
          d = Math.hypot(dx, dy);
        if (d < 6) {
          f.mode = 0;
          f.t = 0;
        } else {
          f.x += (dx / d) * 150 * dt;
          f.y += (dy / d) * 150 * dt;
        }
      }
      if (croise(p, f.x - 15, f.y - 17, 30, 36)) {
        const dessus = p.vy > 120 && p.y + p.h < f.y + 2;
        if (p.invul > 0 || dessus) {
          f.vie = false;
          p.dashPret = true;
          p.sauts = Math.min(p.sauts, 1);
          if (dessus) p.vy = -620;
          s.ev.push(['detruit', f.x, f.y]);
        } else return mourir(s);
      }
    }

    n.disquettes.forEach((d, i) => {
      if (!s.pris[i] && croise(p, d.x - 20, d.y - 20, 40, 40)) {
        s.pris[i] = true;
        s.ev.push(['disquette', d.x, d.y]);
      }
    });
    for (const q of n.trouvailles)
      if (!s.dispo[q.k] && croise(p, q.x - 22, q.y - 22, 44, 62)) {
        s.dispo[q.k] = true;
        s.ev.push(['trouve', q.x, q.y, q.k]);
      }
    n.bornes.forEach((b, i) => {
      if (i > s.borne && croise(p, b.x - 20, b.y - 60, 40, 60)) {
        s.borne = i;
        s.ev.push(['borne', b.x, b.y - 30]);
      }
    });
    if (n.prise && !s.ouverte && croise(p, n.prise.x - 20, n.prise.y - 20, 40, 40)) {
      s.ouverte = true;
      s.ev.push(['porte', n.prise.x, n.prise.y]);
    }

    if (!n.monde && s.silence === null && cx > 194 * T) {
      s.silence = cx - 400;
      s.ev.push(['silence']);
    }
    if (s.silence !== null) {
      s.silence += (cx - s.silence > 560 ? 300 : 225) * dt;
      if (cx < s.silence) return mourir(s);
    }
    if (croise(p, n.sortie.x - 22, n.sortie.y - 60, 44, 60)) {
      s.fini = true;
      s.ev.push(['fin', n.sortie.x, n.sortie.y - 40]);
    }
  }

  const pourMondes = { LARG, plein, touche, croise, mourir };
  return { T, copier, replacer, placeRame, code, LARG, HAUT, HAUT_GLISSE, creer, pas, plein, etatEclair };
})();
if (typeof module !== 'undefined') module.exports = Moteur;
