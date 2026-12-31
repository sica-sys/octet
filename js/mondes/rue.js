// Monde 3 : la rue aux taureaux. Les règles seulement (le dessin est dans rue-dessin.js).
(globalThis.Mondes ||= {}).rue = (() => {
  const T = 40,
    SOL = 15 * T,
    ARENE = [197 * T, 220 * T],
    GRILLE = 220;
  const TAUREAU = { w: 84, h: 58, v: 490 },
    GRAND = { w: 132, h: 88, v: 520 };

  const textes = [
    [0, 'Une rue de Paris, en plein soleil. Cours vers la droite !'],
    [27, 'Un « ! » rouge ? Un taureau arrive par derrière. Saute !'],
    [46, 'Retombe sur son dos : il te porte ! Espace pour descendre.'],
    [79, "Place-toi devant la colonne, puis saute : il va s'y coincer. X pour le battre !"],
    [109, "Un câble est tombé dans l'eau ! Traverse à dos de taureau."],
    [151, 'Tout le troupeau est lâché… COURS !', true],
    [199, "Le Grand Taureau ! Monte sur son dos : s'il cogne le mur, il perd une vie. Ou coince-le, puis X."],
  ];

  function niveau(outils) {
    const { g, creuser, mur, mettre, rangee, zone } = outils(236, 18);
    creuser(2, 0, 232, 15);
    mettre('P', [5, 14]);
    // A. Premier taureau
    mettre('K', [17, 14]);
    rangee('-', 22, 26, 12);
    mettre('S', [24, 10]);
    // B. Monter sur un dos : la disquette est trop haute sans taureau
    mettre('C', [44, 14]);
    rangee('-', 36, 39, 12);
    mettre('S', [62, 9]); // (24/12) descendue de 3 cases : trop haute même depuis un dos de taureau creuser(67, 15, 4, 3); mettre('K', [56, 14]);
    // C. La colonne : cornes coincées
    mettre('C', [77, 14]);
    rangee('-', 84, 87, 12);
    mur(93, 12, 2, 3);
    mettre('S', [94, 8]);
    rangee('-', 99, 102, 12);
    // D. L'eau électrique : il faut un taureau pour passer
    mettre('C', [107, 14]);
    zone('W', 117, 140, 14, 14);
    mettre('S', [139, 10]);
    // E. Le troupeau
    mettre('C', [147, 14]);
    mettre('K', [160, 14], [171, 14], [171, 13]);
    creuser(164, 15, 3, 3);
    creuser(179, 15, 4, 3);
    rangee('-', 174, 177, 12);
    mettre('S', [165, 12], [181, 11]);
    mur(194, 10, 3, 5);
    // F. L'arène du Grand Taureau
    mettre('C', [198, 14]);
    rangee('-', 204, 207, 11);
    rangee('-', 211, 214, 11);
    mettre('S', [209, 7]);
    mettre('X', [229, 14]);
    return g;
  }

  // Lire la grille : caisses, eau, trous, murs dessinés à part
  function preparer(n) {
    Object.assign(n, {
      caisses: [],
      caisseA: {},
      eau: [],
      trous: [],
      sol: SOL,
      arene: ARENE,
      grille: GRILLE,
      vagues: [{ x: 28 }, { x: 73, sens: -1, v: 380 }, { x: 101 }],
      // Dans ces zones, il revient toujours un taureau : un essai raté ne bloque jamais
      sources: [
        { x1: 47 * T, x2: 61 * T, v: 430 },
        { x1: 80 * T, x2: 92 * T, v: 430 },
        { x1: 109 * T, x2: 138 * T, v: 410 },
      ],
      murs: [
        { x: 93, y: 12, w: 2, h: 3 },
        { x: 194, y: 10, w: 3, h: 5 },
      ],
    });
    for (let y = 0; y < n.H; y++)
      for (let x = 0; x < n.L; x++) {
        const c = n.g[y][x];
        if (c === 'K') {
          n.caisseA[y * n.L + x] = n.caisses.length;
          n.caisses.push({ x: x * T, y: y * T });
          n.g[y][x] = '.';
        }
        if (c === 'W') {
          const d = n.eau[n.eau.length - 1];
          if (d && d.x + d.w === x * T) d.w += T;
          else n.eau.push({ x: x * T, w: T });
          n.g[y][x] = '.';
        }
      }
    for (let x = 0; x < n.L; x++)
      if (n.g[15][x] === '.') {
        const d = n.trous[n.trous.length - 1];
        if (d && d.x + d.w === x * T) d.w += T;
        else n.trous.push({ x: x * T, w: T });
      }
  }

  // Après une chute ou au départ : la rue est remise en ordre à partir de la borne
  function revenir(n, s) {
    const gagne = s.rue?.boss?.mode === 'mort';
    s.rue = {
      taureaux: [],
      attente: [],
      vagues: n.vagues.map((v) => v.x * T < s.p.x),
      caisses: n.caisses.map(() => true),
      monte: null,
      descend: 0,
      horde: null,
      hordeFinie: s.p.x > 190 * T,
      source: 0.2,
      boss: gagne ? { ...s.rue.boss } : null,
      grille: gagne,
      battus: s.rue?.battus || 0,
      alerte: null,
    };
  }
  function copier(r) {
    const c = {
      ...r,
      taureaux: r.taureaux.map((b) => ({ ...b })),
      attente: r.attente.map((a) => ({ ...a })),
      vagues: r.vagues.slice(),
      caisses: r.caisses.slice(),
      boss: r.boss && { ...r.boss },
      alerte: r.alerte && { ...r.alerte },
    };
    if (r.monte) c.monte = r.monte === r.boss ? c.boss : c.taureaux[r.taureaux.indexOf(r.monte)] || null;
    return c;
  }
  const solide = (n, s, tx, ty) => {
    const i = n.caisseA[ty * n.L + tx];
    return (i !== undefined && s.rue.caisses[i]) || (tx === GRILLE && ty < 15 && !s.rue.grille);
  };

  // Les taureaux sautent tout seuls par-dessus les trous
  function bond(n, x) {
    for (const t of n.trous) {
      const a = t.x - 70,
        w = t.w + 140;
      if (x > a && x < a + w) return Math.sin(((x - a) / w) * Math.PI) * 62;
    }
    return 0;
  }
  const haut = (b) => b.y - b.h;

  function avancer(n, s, b, dt, o) {
    b.t += dt;
    if (b.mode === 'court') {
      b.x += b.sens * b.v * dt;
      b.y = SOL - bond(n, b.x);
      const nez = b.x + b.sens * (b.w / 2 + 6);
      n.caisses.forEach((k, i) => {
        if (
          s.rue.caisses[i] &&
          nez > k.x - 4 &&
          b.x - (b.sens * b.w) / 2 < k.x + T + 4 &&
          nez < k.x + T + 60
        ) {
          s.rue.caisses[i] = false;
          s.ev.push(['caisse', k.x + 20, k.y + 20]);
        }
      });
      const mur = b.grand
        ? b.sens > 0
          ? nez >= ARENE[1]
          : nez <= ARENE[0]
        : o.plein(n, s, Math.floor(nez / T), 14);
      if (mur) {
        b.mode = 'coince';
        b.t = 0;
        s.ev.push(['coince', nez, SOL - 40]);
        const porte = s.rue.monte === b;
        if (porte) {
          s.rue.monte = null;
          s.p.vy = -640;
          s.p.vx = 0;
          s.p.sauts = 1;
          s.p.sol = false;
          s.rue.descend = 0.3;
        }
        // (idée de Sica, 24/12) le Grand Taureau cogne le mur avec Octet sur le dos : il perd une vie et se fâche (2 fois plus vite)
        if (porte && b.grand) {
          if (--b.vies > 0) {
            b.colere = true;
            b.v = GRAND.v * 2;
            b.mode = 'gratte';
            b.t = -0.9;
            s.ev.push(['touche', b.x, SOL - 60]);
          } else {
            b.mode = 'mort';
            b.t = 0;
            s.rue.battus++;
            s.rue.grille = true;
            s.ev.push(['victoire', b.x, SOL - 40]);
          }
        }
      }
    } else if (b.mode === 'coince' && b.t > 2.8) {
      if (b.grand) {
        b.mode = 'gratte';
        b.t = 0;
      } else {
        b.sens = -b.sens;
        b.mode = 'court';
        b.x += b.sens * 12;
      }
    } else if (b.mode === 'gratte') {
      if (b.t < 0.2) b.sens = s.p.x + 14 > b.x ? 1 : -1;
      if (b.t > 0.95) {
        b.mode = 'court';
        b.t = 0;
        s.ev.push(['charge', b.x, SOL]);
      }
    }
  }

  function avant(n, s, dt, o) {
    const r = s.rue,
      p = s.p,
      cx = p.x + o.LARG / 2;
    r.descend = Math.max(0, r.descend - dt);
    const prevenir = (sens = 1, v = TAUREAU.v) => {
      r.attente.push({ t: 0.9, sens, v });
      r.alerte = { t: 1.3, sens };
      s.ev.push(['alerte']);
    };
    n.vagues.forEach((v, i) => {
      if (!r.vagues[i] && cx > v.x * T) {
        r.vagues[i] = true;
        prevenir(v.sens, v.v);
      }
    });
    const z = n.sources.find((q) => cx > q.x1 && cx < q.x2);
    if (!z) r.source = 0.2;
    else if (!r.monte && !r.taureaux.some((b) => b.mode === 'coince')) {
      r.source -= dt;
      if (r.source <= 0) {
        r.source = 3.4;
        prevenir(1, z.v);
      }
    }
    if (r.alerte && (r.alerte.t -= dt) <= 0) r.alerte = null;
    for (const a of r.attente)
      if ((a.t -= dt) <= 0)
        r.taureaux.push({
          x: cx - a.sens * (a.sens > 0 ? 520 : 700),
          y: SOL,
          w: TAUREAU.w,
          h: TAUREAU.h,
          v: a.v,
          sens: a.sens,
          mode: 'court',
          t: 0,
        });
    r.attente = r.attente.filter((a) => a.t > 0);

    const xAvant = r.monte?.x;
    for (const b of r.taureaux) avancer(n, s, b, dt, o);
    r.taureaux = r.taureaux.filter((b) => b === r.monte || b.mode === 'coince' || Math.abs(b.x - cx) < 1100);
    if (r.boss && r.boss.mode !== 'mort') avancer(n, s, r.boss, dt, o);
    if (r.monte) {
      // Octet est porté : il se recentre doucement sur le dos
      const b = r.monte,
        x = p.x;
      p.x += b.x - xAvant;
      p.x += Math.max(-90 * dt, Math.min(90 * dt, b.x - o.LARG / 2 - p.x));
      p.y = haut(b) - p.h;
      if (o.touche(n, s, p.x, p.y, o.LARG, p.h)) {
        p.x = x;
        r.monte = null;
        r.descend = 0.3;
      }
    }

    if (!r.hordeFinie && r.horde === null && cx > 152 * T) {
      r.horde = cx - 400;
      s.ev.push(['horde']);
    }
    if (r.horde !== null) {
      r.horde += (cx - r.horde > 310 ? 430 : 255) * dt;
      n.caisses.forEach((k, i) => {
        if (r.caisses[i] && r.horde > k.x - 10 && k.x > 150 * T) {
          r.caisses[i] = false;
          s.ev.push(['caisse', k.x + 20, k.y + 20]);
        }
      });
      if (r.horde > 193 * T) {
        r.horde = null;
        r.hordeFinie = true;
        r.battus += 6;
        s.ev.push(['fracas', 193.5 * T, SOL - 50]);
      }
    }
    if (!r.boss && cx > 200 * T) {
      r.boss = {
        grand: true,
        vies: 3,
        x: 217 * T,
        y: SOL,
        w: GRAND.w,
        h: GRAND.h,
        v: GRAND.v,
        sens: -1,
        mode: 'gratte',
        t: -1.1,
      };
      s.ev.push(['grand']);
    }
  }

  // Juste avant de bouger : sur un dos, Octet ne glisse pas ; sauter ou foncer le fait descendre
  function bouge(s) {
    const r = s.rue,
      p = s.p;
    if (!r.monte) return;
    if (p.vy < -100) {
      p.vx = r.monte.sens * 420;
      p.vy = -860;
      r.monte = null;
    } else if (p.dash > 0) {
      r.monte = null;
      r.descend = 0.3;
    } else p.vx = 0;
  }
  function poser(s, basAvant, o) {
    const r = s.rue,
      p = s.p;
    if (p.vy < 0 || r.descend > 0 || p.dash > 0) return;
    for (const b of r.boss ? [...r.taureaux, r.boss] : r.taureaux) {
      if (b.mode !== 'court' || p.x + o.LARG < b.x - b.w / 2 || p.x > b.x + b.w / 2) continue;
      if (basAvant <= haut(b) + 16 && p.y + p.h >= haut(b) - 0.5) {
        if (r.monte !== b) s.ev.push(['monte', b.x, haut(b)]);
        r.monte = b;
        p.y = haut(b) - p.h;
        p.vy = 0;
        p.sol = true;
        return;
      }
    }
    if (r.monte) r.monte = null;
  }

  function apres(n, s, o) {
    const r = s.rue,
      p = s.p,
      cx = p.x + o.LARG / 2,
      pieds = p.y + p.h;
    if (!r.monte)
      for (const e of n.eau)
        if (pieds > SOL - 4 && cx > e.x && cx < e.x + e.w) {
          s.ev.push(['grille']);
          return o.mourir(s);
        }
    for (const b of r.boss ? [...r.taureaux, r.boss] : r.taureaux) {
      if (
        b === r.monte ||
        b.mode === 'mort' ||
        !o.croise(p, b.x - b.w / 2 + 8, haut(b) + 10, b.w - 16, b.h - 10)
      )
        continue;
      if (b.mode === 'coince') {
        if (p.dash <= 0 && !(p.vy > 120)) continue;
        p.dash = 0;
        p.dashPret = true;
        p.repos = 0;
        p.vy = -460;
        p.vx = -b.sens * 300;
        p.bloque = 0.18;
        p.invul = 0.5;
        p.sauts = 1;
        if (b.grand && --b.vies > 0) {
          b.mode = 'gratte';
          b.t = -0.5;
          s.ev.push(['touche', b.x, SOL - 60]);
        } else {
          b.mode = 'mort';
          b.t = 0;
          r.battus++;
          s.ev.push([b.grand ? 'victoire' : 'detruit', b.x, SOL - 40]);
          if (b.grand) r.grille = true;
        }
      } else if (b.mode === 'court' && p.invul <= 0) {
        if (!s.mort) s.ev.push(['encorne', p.x + o.LARG / 2, p.y + p.h / 2]);
        return o.mourir(s);
      } // (26/12) le taureau touche Octet
    }
    r.taureaux = r.taureaux.filter((b) => b.mode !== 'mort');
    if (r.horde !== null && cx < r.horde + 30 && pieds > SOL - 60) return o.mourir(s);
  }

  return { niveau, textes, preparer, revenir, copier, solide, avant, bouge, poser, apres };
})();
