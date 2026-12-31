// 🔌 Prise-grappin : les RÈGLES seules (aucun dessin) — Octet lance sa prise dans les prises murales et se balance.
// Utilisé par grappin.js (le jeu) et par tests/grappin.test.js (node).
//
// Découpable (Atelier d'Octet) : rien ici ne dépend d'un niveau précis.
//   - le POUVOIR (accrocher, se balancer, lâcher) marche sur n'importe quel niveau qui a des « prises » ;
//   - les ARAIGNÉES-BUGS sont une brique d'ennemi à part, réglée par niveau.araignees (ou absente) ;
//   - le NIVEAU est une simple liste (sols, prises, objets, disquette, serveur) : un autre décor peut donner la sienne ;
//   - les PIÉTONS AU TÉLÉPHONE sont une autre brique (niveau.pietons) : on ne peut que les esquiver ;
//   - l'OBJET à ramasser dépend du thème du décor (bits, fusibles, tickets…), voir objets-dessin.js.
const Grappin = (() => {
  const G = 1900,
    VITESSE = 270,
    ACCEL = 2200,
    SAUT = 660,
    PORTEE = 340,
    CORDE_MIN = 70,
    CORDE_MAX = 360,
    LARG = 30,
    HAUT = 46,
    BAS = 900;

  // ── les 3 niveaux (un décor et un objet chacun, des araignées de plus en plus dures) ──
  const NIVEAUX = [
    {
      nom: 'Les circuits',
      decor: 'circuits',
      objet: 'bit',
      objets_nom: 'bits',
      sols: [
        [0, 700, 600],
        [1000, 1500, 600],
        [1950, 2300, 600],
        [2300, 2600, 510],
        [3200, 3650, 600],
        [3950, 4550, 600],
      ],
      prises: [
        [850, 270],
        [1640, 250],
        [1820, 250],
        [2760, 220],
        [2950, 200],
        [3110, 230],
        [3800, 170],
      ],
      objets: [
        [400, 560],
        [850, 470],
        [1250, 560],
        [1640, 450],
        [1820, 450],
        [2450, 470],
        [2760, 420],
        [2950, 400],
        [3110, 430],
        [3800, 300],
        [4100, 560],
      ],
      disquette: [1730, 330],
      serveur: [4400, 600],
      fin: 4550,
      araignees: { attente: 0.9, entre: [1.4, 2.6], vitesse: 0.42 },
    },

    {
      nom: "L'immeuble",
      decor: 'immeuble',
      objet: 'fusible',
      objets_nom: 'fusibles',
      sols: [
        [0, 600, 600],
        [900, 1300, 600],
        [1300, 1550, 520],
        [1900, 2250, 520],
        [2650, 2950, 600],
        [3350, 3700, 600],
        [4150, 4650, 600],
      ],
      prises: [
        [750, 270],
        [1720, 190],
        [2390, 210],
        [2560, 230],
        [3080, 230],
        [3240, 230],
        [3850, 200],
        [4010, 220],
      ],
      objets: [
        [350, 560],
        [750, 470],
        [1100, 560],
        [1720, 390],
        [2050, 480],
        [2390, 410],
        [2560, 430],
        [2800, 560],
        [3160, 450],
        [3850, 400],
        [4010, 420],
        [4300, 560],
      ],
      disquette: [2475, 290],
      serveur: [4500, 600],
      fin: 4650,
      araignees: { attente: 0.5, entre: [0.9, 1.6], vitesse: 0.68 }, // un peu plus dur (avis de Sica, 21/12)
      pietons: [
        { sol: 0, x: 560 },
        { sol: 1, x: 1250, vitesse: 175 },
        { sol: 3, x: 2200 },
        { sol: 4, x: 2900, vitesse: 175 },
        { sol: 5, x: 3650 },
        { sol: 6, x: 4450, vitesse: 175 },
      ],
    },

    {
      nom: 'Le métro',
      decor: 'metro',
      objet: 'ticket',
      objets_nom: 'tickets',
      sols: [
        [0, 650, 600],
        [1000, 1400, 600],
        [1900, 2200, 600],
        [2650, 3000, 560],
        [3450, 3800, 600],
        [4300, 4850, 600],
      ],
      prises: [
        [820, 260],
        [1560, 230],
        [1740, 230],
        [2330, 220],
        [2440, 200],
        [2540, 230],
        [3140, 210],
        [3310, 230],
        [3940, 200],
        [4040, 190],
        [4150, 220],
      ],
      objets: [
        [300, 560],
        [820, 460],
        [1200, 560],
        [1560, 430],
        [1740, 430],
        [2050, 560],
        [2440, 400],
        [2820, 520],
        [3140, 410],
        [3310, 430],
        [3600, 560],
        [4040, 390],
        [4500, 560],
      ],
      disquette: [3225, 300],
      serveur: [4700, 600],
      fin: 4850,
      araignees: { attente: 0.5, entre: [0.9, 1.6], vitesse: 0.72 },
      gardiennes: [
        { prise: 4, decal: 0 },
        { prise: 9, decal: 1.7 },
      ], // sur la prise du MILIEU des trois côte à côte
      // l'heure de pointe : plus de monde, et certains pressés qui marchent plus vite
      pietons: [
        { sol: 0, x: 600, vitesse: 210 },
        { sol: 1, x: 1350 },
        { sol: 1, x: 1100, vitesse: 230 },
        { sol: 2, x: 2150, vitesse: 230 },
        { sol: 3, x: 2950 },
        { sol: 4, x: 3750, vitesse: 220 },
        { sol: 5, x: 4500 },
        { sol: 5, x: 4750, vitesse: 240 },
        { sol: 5, x: 4400, vitesse: 190 },
      ],
    },
  ];
  const NIVEAU = NIVEAUX[0];

  // ── la brique « araignées-bugs » ──
  // Sur le fil : elles descendent quand Octet reste accroché. Esquiver = lâcher ; battre = se balancer très vite.
  // Si l'une arrive au bout : bzz ! le fil saute et Octet tombe (pas de prise pendant 0,6 s).
  // Les gardiennes (niveau 3) : elles montent et descendent le câble d'une prise. Posées dessus, la prise est prise.
  // Esquiver = choisir une autre prise ou attendre ; battre = foncer dessus en se balançant.
  const SECOUSSE = 560,
    CHOC = 0.6,
    CYCLE = 3.4;
  function hasard(e) {
    e.graine = (e.graine * 16807) % 2147483647;
    return (e.graine - 1) / 2147483646;
  }
  function hauteurGarde(g, t) {
    // 0 = posée sur la prise, 1 = tout en haut du câble
    const q = (t + g.decal) % CYCLE;
    return q < 1.6 ? 0 : q < 2 ? (q - 1.6) / 0.4 : q < 3 ? 1 : 1 - (q - 3) / 0.4;
  }
  function gardiennes(e) {
    return (e.niv.gardiennes || []).map((g, i) => {
      const [px, py] = e.niv.prises[g.prise],
        h = hauteurGarde(g, e.t);
      return {
        i,
        prise: g.prise,
        x: px,
        y: py - 4 - h * 130,
        posee: h < 0.25,
        vaincue: e.gardesVaincues.includes(i),
      };
    });
  }
  const priseGardee = (e, i) => gardiennes(e).some((g) => !g.vaincue && g.posee && g.prise === i);

  function araignees(e, dt) {
    const R = e.niv.araignees;
    for (const a of e.bugs)
      if (a.tombe) {
        a.vy += G * dt;
        a.y += a.vy * dt;
        a.x += a.vx * dt;
      }
    e.bugs = e.bugs.filter((a) => !a.tombe || a.y < BAS + 200);
    const vitesse = Math.hypot(e.vx, e.vy),
      ox = e.x,
      oy = e.y - HAUT / 2;
    // les gardiennes : on les bat en fonçant dessus ; si elles se posent sur NOTRE prise, elles mordent le fil
    for (const g of gardiennes(e)) {
      if (g.vaincue) continue;
      if (!e.sol && vitesse > 450 && Math.hypot(g.x - ox, g.y - oy) < 40) {
        e.gardesVaincues.push(g.i);
        e.chasses++;
        e.bugs.push({ p: 1, x: g.x, y: g.y, tombe: true, vx: e.vx * 0.4, vy: -200 });
        e.bruit.push('secoue');
      } else if (e.corde && g.posee && e.niv.prises[g.prise][0] === e.corde.x && e.corde.temps > 0.3) {
        e.corde = null;
        e.choc = CHOC;
        e.piques++;
        e.bruit.push('pique');
      }
    }
    const c = e.corde;
    if (!c) return;
    c.temps += dt;
    if (c.temps > R.attente && c.prochain <= c.temps && !e.bugs.some((a) => !a.tombe)) {
      e.bugs.push({ p: 0, x: c.x, y: c.y, tombe: false });
      c.prochain = c.temps + R.entre[0] + hasard(e) * (R.entre[1] - R.entre[0]);
      e.bruit.push('araignee');
    }
    for (const a of e.bugs) {
      if (a.tombe) continue;
      a.p += R.vitesse * dt;
      a.x = c.x + (ox - c.x) * a.p;
      a.y = c.y + (oy - c.y) * a.p;
      if (vitesse > SECOUSSE && a.p > 0.15) {
        a.tombe = true;
        a.vx = e.vx * 0.5;
        a.vy = -150;
        e.chasses++;
        e.bruit.push('secoue');
      } else if (a.p >= 1) {
        a.tombe = true;
        a.vx = 0;
        a.vy = 0;
        e.corde = null;
        e.choc = CHOC;
        e.piques++;
        e.bruit.push('pique');
        return;
      }
    }
  }
  // ── la brique « piétons au téléphone » (clin d'œil à aujourd'hui) ──
  // Les yeux sur leur écran, ils foncent tout droit et font demi-tour au bord… sans jamais regarder.
  // On ne peut PAS les battre : seulement les esquiver (sauter par-dessus, ou passer au-dessus avec la prise).
  // Si on les touche : Octet est bousculé en arrière (et peut tomber dans le trou derrière lui).
  const PIETON = { vitesse: 150, larg: 26, haut: 70 };
  function pietons(e, dt) {
    e.bouscule = Math.max(0, e.bouscule - dt);
    for (const p of e.pietons) {
      const [a, b, h] = e.niv.sols[p.sol];
      p.x += p.sens * p.vitesse * dt; // chacun son pas : les pressés vont plus vite
      if (p.x < a + 20) {
        p.x = a + 20;
        p.sens = 1;
      } else if (p.x > b - 20) {
        p.x = b - 20;
        p.sens = -1;
      }
      const dessus = e.y <= h - PIETON.haut + 6; // Octet passe au-dessus de sa tête
      if (
        !e.bouscule &&
        Math.abs(p.x - e.x) < PIETON.larg &&
        !dessus &&
        e.y > h - PIETON.haut - 40 &&
        e.y < h + 30
      ) {
        const sens = e.x < p.x ? -1 : 1;
        e.corde = null;
        lacherAraignees(e);
        e.vx = sens * 380;
        e.vy = -330;
        e.sol = false;
        e.bouscule = 0.7;
        e.bousculades++;
        e.bruit.push('bouscule');
      }
    }
  }

  function lacherAraignees(e) {
    for (const a of e.bugs)
      if (!a.tombe) {
        a.tombe = true;
        a.vx = 0;
        a.vy = 0;
      }
  }

  function nouvelEtat(niveau = NIVEAU) {
    return {
      niv: niveau,
      x: 120,
      y: 600,
      vx: 0,
      vy: 0,
      sens: 1,
      sol: true,
      corde: null,
      tenu: false,
      obj: niveau.objets.map(() => false),
      pris: 0,
      rare: false,
      chutes: 0,
      t: 0,
      reprise: [120, 600],
      gagne: false,
      sauts: 0,
      accroches: 0,
      bruit: [],
      bugs: [],
      gardesVaincues: [],
      pietons: (niveau.pietons || []).map((p) => ({
        sol: p.sol,
        x: p.x,
        sens: -1,
        vitesse: p.vitesse || PIETON.vitesse,
      })),
      bouscule: 0,
      bousculades: 0,
      chasses: 0,
      piques: 0,
      choc: 0,
      graine: 4242,
    };
  }

  const solSous = (n, x, y0, y1) =>
    n.sols.find(([a, b, h]) => x + LARG / 2 > a && x - LARG / 2 < b && y0 <= h + 0.5 && y1 >= h);

  // la prise la plus proche au-dessus d'Octet, de préférence devant lui (aucune pendant un choc, ni celle d'une gardienne)
  function prisePossible(e) {
    if (e.choc > 0) return null;
    let best = null,
      bd = 1e9;
    e.niv.prises.forEach(([px, py], i) => {
      const dx = px - e.x,
        dy = py - (e.y - HAUT / 2),
        d = Math.hypot(dx, dy);
      if (d > PORTEE || py > e.y - 60 || priseGardee(e, i)) return;
      const score = d - (Math.sign(dx) === e.sens ? 80 : 0);
      if (score < bd) {
        bd = score;
        best = [px, py];
      }
    });
    return best;
  }

  // une étape de jeu : touches = { g, d, saut, grappin, monte, descend }
  function pas(e, k, dt) {
    if (e.gagne) return e;
    const N = e.niv;
    e.t += dt;
    e.bruit = [];
    e.choc = Math.max(0, e.choc - dt);
    const dir = (k.d ? 1 : 0) - (k.g ? 1 : 0);
    if (dir) e.sens = dir;

    // lancer ou lâcher la prise (après une piqûre, il faut relâcher X avant de relancer)
    if (!k.grappin) e.tenu = false;
    if (k.grappin && !e.corde && !e.tenu) {
      const p = prisePossible(e);
      if (p) {
        const cy = e.y - HAUT / 2;
        e.corde = {
          x: p[0],
          y: p[1],
          L: Math.min(CORDE_MAX, Math.max(CORDE_MIN, Math.hypot(e.x - p[0], cy - p[1]))),
          temps: 0,
          prochain: 0,
        };
        e.sol = false;
        e.tenu = true;
        e.accroches++;
        e.bruit.push('accroche');
      }
    } else if (!k.grappin && e.corde) {
      e.corde = null;
      lacherAraignees(e);
      e.vx = Math.max(-900, Math.min(900, e.vx * 1.05));
      e.bruit.push('lache');
    }

    if (e.corde) {
      const c = e.corde;
      if (k.monte) c.L = Math.max(CORDE_MIN, c.L - 220 * dt);
      if (k.descend) c.L = Math.min(CORDE_MAX, c.L + 220 * dt);
      e.vy += G * dt;
      e.vx += dir * 900 * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      const cy = e.y - HAUT / 2,
        dx = e.x - c.x,
        dy = cy - c.y,
        d = Math.hypot(dx, dy);
      if (d > c.L) {
        const nx = dx / d,
          ny = dy / d;
        e.x = c.x + nx * c.L;
        e.y = c.y + ny * c.L + HAUT / 2;
        const vr = e.vx * nx + e.vy * ny;
        if (vr > 0) {
          e.vx -= vr * nx;
          e.vy -= vr * ny;
        }
      }
      e.vx *= Math.pow(0.995, dt * 60);
    } else {
      const cible = dir * VITESSE;
      if (e.sol) e.vx += Math.max(-ACCEL * dt, Math.min(ACCEL * dt, cible - e.vx));
      else if (dir)
        ((e.vx += dir * 700 * dt),
          (e.vx = Math.max(
            -Math.max(VITESSE, Math.abs(e.vx)),
            Math.min(Math.max(VITESSE, Math.abs(e.vx)), e.vx),
          )));
      if (k.saut && e.sol) {
        e.vy = -SAUT;
        e.sol = false;
        e.sauts++;
        e.bruit.push('saut');
      }
      e.vy += G * dt;
      const ancienY = e.y;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.sol = false;
      if (e.vy >= 0) {
        const s = solSous(N, e.x, ancienY, e.y);
        if (s) {
          e.y = s[2];
          e.vy = 0;
          e.sol = true;
          if (s[0] < e.x - 40) e.reprise = [Math.max(s[0] + 40, Math.min(e.x, s[1] - 40)), s[2]];
        }
      }
    }
    if (N.araignees) araignees(e, dt);
    if (e.pietons.length) pietons(e, dt);

    // murs : on ne traverse pas le côté d'un sol plus haut
    for (const [a, b, h] of N.sols) {
      if (e.y > h + 2 && e.y - HAUT < h + 400 && e.x + LARG / 2 > a && e.x - LARG / 2 < b) {
        if (e.vx > 0 && e.x < a + 20) {
          e.x = a - LARG / 2;
          e.vx = 0;
        } else if (e.vx < 0 && e.x > b - 20) {
          e.x = b + LARG / 2;
          e.vx = 0;
        }
      }
    }
    if (e.x < LARG / 2) {
      e.x = LARG / 2;
      e.vx = 0;
    }

    // objets du thème, la disquette rare, et l'arrivée
    const touche = ([x, y]) => Math.abs(x - e.x) < 30 && Math.abs(y - (e.y - HAUT / 2)) < 40;
    N.objets.forEach((o, i) => {
      if (!e.obj[i] && touche(o)) {
        e.obj[i] = true;
        e.pris++;
        e.bruit.push('objet');
      }
    });
    if (!e.rare && N.disquette && touche(N.disquette)) {
      e.rare = true;
      e.bruit.push('rare');
    }
    if (e.x > N.serveur[0] - 20 && e.sol) {
      e.gagne = true;
      e.bruit.push('gagne');
    }

    // chute : retour au dernier sol touché
    if (e.y > BAS) {
      e.chutes++;
      e.corde = null;
      lacherAraignees(e);
      [e.x, e.y] = e.reprise;
      e.vx = e.vy = 0;
      e.sol = true;
      e.choc = 0;
      e.bruit.push('chute');
    }
    return e;
  }

  // les étoiles : 1 pour finir, 1 pour 80 % des objets, 1 pour la disquette rare
  const etoiles = (e) => 1 + (e.pris >= Math.ceil(e.niv.objets.length * 0.8) ? 1 : 0) + (e.rare ? 1 : 0);

  return {
    NIVEAUX,
    NIVEAU,
    PIETON,
    nouvelEtat,
    pas,
    prisePossible,
    gardiennes,
    etoiles,
    PORTEE,
    HAUT,
    LARG,
    BAS,
  };
})();
if (typeof module !== 'undefined') module.exports = Grappin;
