// 🌊 Chapitre 6 · La traversée : les RÈGLES seules (aucun dessin), testables avec node (tests/traversee.test.js).
// Octet nage dans la Seine la nuit, vue en coupe. Le courant le pousse vers la gauche, plus fort sous les ponts.
//   - l'AIMANT (Espace) : il tire Octet vers le métal le plus proche (bouées, chaînes, coques, épaves, leviers) et l'y colle ;
//   - MÉDUSES et CRABES : -1 de batterie ; foncer dessus avec l'aimant les bat ;
//   - SILURES (1,80 m) : ils font leur ronde devant le seul passage et foncent si on approche ; les toucher = une vie.
//     Le seul moyen de passer : attendre près du LEVIER qu'il entre dans la CAGE, puis tirer le levier avec l'aimant ;
//   - PIRANHAS : un banc arrive tout droit ; celui qui te touche a « goûté » et fait demi-tour pour revenir ;
//   - batterie vide = une vie en moins (retour à la dernière bouée) ; plus de vies = le niveau recommence.
// Niveau 1 = le chapitre de l'Aventure ; niveaux 2 et 3 = niveaux bonus (règle validée par Sica le 21/12).
const Traversee = (() => {
  const W = 640,
    H = 360,
    SURF = 128;

  // ── les 3 niveaux ── épaves : [type, x] ; silures : { cx, cy, r (sa ronde), tunnel: [x0, x1, haut, bas] } ; piranhas : zones [x0, x1]
  const NIVEAUX = [
    {
      nom: 'Sous les péniches',
      long: 3400,
      ph: 0,
      eau: ['#1b4f7a', '#071526'],
      noir: 0,
      peniches: [
        [740, 990, '#7a2f35', '#f2d27a'],
        [2040, 2300, '#2f5e4a', '#ffd27a'],
      ],
      ponts: [
        [1480, 1780],
        [2840, 3140],
      ],
      bouees: [430, 1300, 2620],
      epaves: [
        ['velo', 1050],
        ['coffre', 1885],
        ['caddie', 2455],
        ['ancre', 2800],
      ],
      rare: 1885,
      meduses: [
        [600, 200, 0],
        [690, 262, 0],
        [1120, 190, 0],
        [1250, 282, 30],
        [1490, 222, 0],
        [1640, 172, 40],
        [1700, 282, 0],
        [1990, 232, 0],
        [2380, 190, 50],
        [2525, 272, 0],
        [2700, 212, 0],
        [2905, 172, 40],
        [3050, 252, 0],
        [3150, 202, 0],
      ],
      crabes: [520, 990, 1410, 1720, 2160, 2610, 3010, 3210],
      silures: [],
      piranhas: [],
      bouteilles: [
        [330, 240, "23 h 41. Le métro s'est arrêté net. J'ai eu peur."],
        [870, 300, 'Les péniches dorment. Personne ne me voit passer.'],
        [1350, 192, "Les méduses s'allument quand on approche. Ne les touche pas !"],
        [1760, 300, 'Sous le pont, le courant est fort. Accroche-toi au métal.'],
        [2230, 214, 'Octet, si tu lis ça, tu nages mieux que moi.'],
        [2760, 300, "Les crabes pincent fort. J'ai perdu un gant."],
        [3200, 170, 'Je vais au central téléphonique. Le grand tableau garde tout.'],
      ],
      fin: [
        "L'autre rive !",
        'Dans la dernière bouteille : « Je vais au central téléphonique. Le grand tableau garde tout. »',
      ],
    },
    {
      nom: 'Le cimetière des vélos',
      long: 3600,
      ph: 90,
      eau: ['#1d5a5a', '#06201e'],
      noir: 0,
      peniches: [
        [560, 820, '#3b4f7a', '#f2d27a'],
        [2640, 2900, '#7a5a2f', '#ffd27a'],
      ],
      ponts: [[3080, 3330]],
      bouees: [380, 1250, 2140, 3000],
      epaves: [
        ['velo', 470],
        ['trottinette', 690],
        ['velo', 850],
        ['chaise', 960],
        ['pneu', 1060],
        ['scooter', 1160],
        ['panneau', 1330],
        ['velo', 1440],
        ['poubelle', 2080],
        ['coffre', 2400],
        ['caddie', 2520],
        ['velo', 2720],
        ['chaise', 2810],
        ['ancre', 2930],
        ['trottinette', 3170],
        ['velo', 3380],
      ],
      rare: 2400,
      meduses: [
        [620, 220, 0],
        [1000, 180, 30],
        [2300, 200, 0],
        [2760, 250, 40],
        [3200, 210, 0],
        [3400, 260, 0],
      ],
      crabes: [600, 1100, 2250, 2780, 3250, 3450],
      silures: [{ cx: 1700, cy: 222, r: 66, tunnel: [1840, 2020, 206, 266] }],
      piranhas: [[2250, 2950]],
      bouteilles: [
        [330, 250, "Tout Paris jette ses vélos ici. On dirait un musée sous l'eau."],
        [1000, 300, "J'ai vu un silure plus grand que moi. Il fait toujours le même tour."],
        [1470, 180, "Une vieille cage de pêcheur ! Attends qu'il entre, puis tire le levier avec l'aimant."],
        [2200, 214, "Des piranhas ? Ils viennent d'un aquarium renversé, je crois."],
        [3250, 170, "Quand ils t'ont goûté, ils font demi-tour. Bouge !"],
      ],
      fin: [
        'Le silure est en cage !',
        "Il sera libéré demain matin, promis. Mais plus loin, l'eau devient noire…",
      ],
    },
    {
      nom: 'Les eaux noires',
      long: 4200,
      ph: 200,
      eau: ['#132a45', '#020509'],
      noir: 1,
      peniches: [[3080, 3340, '#4a2f5e', '#ffd27a']],
      ponts: [[700, 950]],
      bouees: [380, 1080, 1960, 2760, 3560],
      epaves: [
        ['scooter', 520],
        ['velo', 640],
        ['poubelle', 1000],
        ['pneu', 1150],
        ['caddie', 2120],
        ['panneau', 2200],
        ['coffre', 2960],
        ['minitel', 3200],
        ['velo', 3420],
        ['chaise', 3700],
        ['trottinette', 3850],
      ],
      rare: 2960,
      meduses: [
        [560, 200, 0],
        [820, 240, 30],
        [900, 180, 0],
        [2900, 220, 40],
        [3300, 200, 0],
        [3600, 260, 30],
        [3900, 200, 0],
      ],
      crabes: [450, 1050, 2100, 2950, 3500, 3800],
      silures: [
        { cx: 1360, cy: 220, r: 64, tunnel: [1500, 1660, 204, 262] },
        { cx: 2350, cy: 225, r: 66, tunnel: [2490, 2660, 208, 268] },
      ],
      piranhas: [
        [780, 1150],
        [2850, 3500],
      ],
      bouteilles: [
        [300, 230, "Ici l'eau est noire. Il y en a deux, maintenant."],
        [1200, 300, 'Un silure par cage. Pas de panique.'],
        [2240, 180, 'Encore un tour, et il entre…'],
        [3200, 290, 'Mon Minitel de poche est au fond. Je ne le repêcherai pas.'],
        [4000, 170, "Les lumières du central brillent de l'autre côté."],
      ],
      fin: ['Les eaux noires, traversées !', 'Tous les niveaux de la Seine sont finis. Bravo, nageur.'],
    },
  ];

  // ce qui est solide (Octet ne passe pas) et ce qui est en métal (l'aimant l'attire), calculé une fois par niveau
  const TAILLES = { scooter: [44, 26], poubelle: [22, 30], caddie: [34, 24], minitel: [32, 26] }; // les épaves assez grosses pour bloquer
  const fond = (N, x) => 326 + Math.sin((x + N.ph) / 170) * 9 + Math.sin((x + N.ph) / 61) * 3; // le lit du fleuve
  const levier = (N, z) => {
    const x = z.cx - z.r - 100;
    return [x, fond(N, x) - 26];
  };
  function preparer(N) {
    if (N.solides) return;
    N.solides = [
      ...N.peniches.map(([a, b]) => [a - 12, SURF - 22, b + 12, SURF + 38]),
      ...N.silures.flatMap(({ tunnel: [a, b, h, l] }) => [
        [a - 12, SURF - 60, b + 12, h + 12],
        [a - 12, l - 12, b + 12, 999],
      ]),
      ...N.epaves
        .filter(([q]) => TAILLES[q])
        .map(([q, x]) => {
          const [w, h] = TAILLES[q];
          return [x - w / 2 - 11, fond(N, x) - h - 12, x + w / 2 + 11, 999];
        }),
    ];
    N.metal = [
      ...N.bouees.flatMap((x) => [
        [x, SURF + 4],
        [x, (SURF + fond(N, x)) / 2],
      ]),
      ...N.peniches.flatMap(([a, b]) => [
        [a + 30, SURF + 30],
        [(a + b) / 2, SURF + 32],
        [b - 30, SURF + 30],
      ]),
      ...N.ponts.map(([a, b]) => [(a + b) / 2, 186]),
      ...N.epaves
        .filter(([q]) => q !== 'pneu')
        .map(([q, x]) => [x, fond(N, x) - (TAILLES[q] ? TAILLES[q][1] + 6 : 12)]),
      ...N.silures.map((z) => levier(N, z)),
    ];
  }
  const courant = (e, x, y) => {
    let f = -14;
    for (const [a, b] of e.N.ponts) if (x > a - 40 && x < b + 40) f = e.n === 2 ? -88 : -78;
    return y > 285 ? f * 0.45 : f;
  };
  // (24/12, Sica) la 1re fois qu'Octet entre dans le courant d'un pont : un message « Attention au courant ! » (une seule fois)
  const alerteCourant = (e) => {
    if (!e.alerteCourant && e.N.ponts.some(([a, b]) => e.x > a - 40 && e.x < b + 40) && e.y > 140) {
      e.alerteCourant = true;
      e.bruit.push(['courant']);
    }
  };

  // facile : 5 vies et des ennemis plus lents (réglage de difficulté de l'Aventure)
  function nouvelEtat(n = 0, { facile = false } = {}) {
    const N = NIVEAUX[n];
    preparer(N);
    const vies = facile ? 5 : 3;
    return {
      n,
      N,
      facile,
      lent: facile ? 0.75 : 1,
      x: 110,
      y: 160,
      vx: 0,
      vy: 0,
      sens: 1,
      t: 0,
      bat: 3,
      vies,
      viesMax: vies,
      inv: 0,
      cible: null,
      cp: [110, 160],
      bout: N.bouteilles.map(() => false),
      rare: false,
      pops: 0,
      morts: 0,
      fini: 0,
      bruit: [],
      med: N.meduses.map(([x, y, r], i) => ({ x0: x, x, y0: y, y, r, ph: i * 1.7, ko: 0 })),
      crabes: N.crabes.map((x, i) => ({ x0: x, x, ph: i * 2.1, ko: 0 })),
      sil: N.silures.map((z) => ({
        ...z,
        a: 0,
        x: z.cx + z.r,
        y: z.cy,
        sens: 1,
        fonce: 0,
        porte: 0,
        attente: 0,
        pris: false,
      })),
      pir: [],
      vagues: N.piranhas.map(() => 1.5),
      conseil: false,
      recommence: false,
    };
  }

  // perdre de la batterie ; batterie vide = une vie ; plus de vies = le niveau recommence (le jeu recharge l'état)
  function blesser(e, k, quoi, inv = 1.3) {
    e.bat -= k;
    e.inv = inv;
    e.cible = null;
    e.bruit.push(['blesse', quoi]);
    if (e.bat <= 0) mourir(e, 'batterie');
  }
  function mourir(e, quoi) {
    e.vies--;
    e.morts++;
    e.pir = [];
    e.bruit.push(['mort', quoi]);
    if (e.vies <= 0) {
      e.recommence = true;
      return;
    }
    e.x = e.cp[0];
    e.y = e.cp[1];
    e.vx = e.vy = 0;
    e.bat = 3;
    e.inv = 1.5;
  }

  // tenu : { gauche, droite, haut, bas, aimant } ; cam : la gauche de l'écran (les piranhas arrivent du bord droit)
  function pas(e, tenu, dt, cam = Math.max(0, e.x - 250)) {
    const N = e.N;
    e.t += dt;
    if (e.fini || e.recommence) return;
    e.inv = Math.max(0, e.inv - dt);
    alerteCourant(e);
    const dx = (tenu.droite ? 1 : 0) - (tenu.gauche ? 1 : 0),
      dy = (tenu.bas ? 1 : 0) - (tenu.haut ? 1 : 0);
    if (dx) e.sens = dx;
    const dansEau = e.y > SURF - 4;
    // l'aimant : le métal le plus proche (portée 150) nous tire, puis on y reste collé tant qu'on tient
    if (tenu.aimant) {
      if (!e.cible) {
        let best = null,
          bd = 150;
        for (const m of N.metal) {
          const d = Math.hypot(m[0] - e.x, m[1] - e.y);
          if (d < bd) {
            bd = d;
            best = m;
          }
        }
        e.cible = best;
        if (best) e.bruit.push(['aimant']);
      }
    } else e.cible = null;
    const cib = e.cible,
      dc = cib ? Math.hypot(cib[0] - e.x, cib[1] - e.y) : 0;
    if (cib && dc > 16) {
      e.vx += ((cib[0] - e.x) / dc) * 950 * dt;
      e.vy += ((cib[1] - e.y) / dc) * 950 * dt;
      const v = Math.hypot(e.vx, e.vy);
      if (v > 270) {
        e.vx *= 270 / v;
        e.vy *= 270 / v;
      }
      e.sens = cib[0] > e.x ? 1 : -1;
    } else if (cib) {
      e.vx = e.vy = 0;
      e.x += (cib[0] - e.x) * Math.min(1, dt * 10);
      e.y += (cib[1] + 14 - e.y) * Math.min(1, dt * 10);
    } // collé : le courant ne l'emporte plus
    else if (dansEau) {
      // la nage
      e.vx += dx * 430 * dt;
      e.vy += (dy * 430 - 14) * dt;
      const k = Math.exp(-2.4 * dt);
      e.vx *= k;
      e.vy *= k;
      const v = Math.hypot(e.vx, e.vy);
      if (v > 125) {
        e.vx *= 125 / v;
        e.vy *= 125 / v;
      }
    } else {
      e.vy += 520 * dt;
      e.vx += dx * 200 * dt;
    } // hors de l'eau : on retombe
    const flot = cib ? 0 : dansEau ? courant(e, e.x, e.y) : 0;
    e.x += (e.vx + flot) * dt;
    e.y += e.vy * dt;
    e.x = Math.max(62, Math.min(N.long - 78, e.x));
    e.y = Math.max(SURF - 34, Math.min(fond(N, e.x) - 13, e.y));
    for (const [a, h, b, l] of N.solides)
      if (e.x > a && e.x < b && e.y > h && e.y < l) {
        // on ressort du côté le plus proche
        const m = Math.min(e.x - a, b - e.x, e.y - h, l - e.y);
        if (m === e.x - a) {
          e.x = a;
          e.vx = Math.min(0, e.vx);
        } else if (m === b - e.x) {
          e.x = b;
          e.vx = Math.max(0, e.vx);
        } else if (m === e.y - h) {
          e.y = h;
          e.vy = Math.min(0, e.vy);
        } else {
          e.y = l;
          e.vy = Math.max(0, e.vy);
        }
      }
    for (const x of N.bouees)
      if (Math.abs(e.x - x) < 26 && Math.abs(e.y - SURF) < 40 && e.cp[0] !== x) {
        e.cp = [x, SURF + 30];
        e.bruit.push(['bouee']);
      }
    N.bouteilles.forEach(([x, y, txt], i) => {
      if (!e.bout[i] && Math.hypot(e.x - x, e.y - y) < 20) {
        e.bout[i] = true;
        e.bruit.push(['bouteille', txt]);
      }
    });
    if (!e.rare && Math.abs(e.x - N.rare) < 22 && e.y > fond(N, N.rare) - 40) {
      e.rare = true;
      e.bruit.push(['rare']);
    }
    const vite = Math.hypot(e.vx, e.vy),
      fonce = e.cible && vite > 160,
      L = e.lent;
    // méduses et crabes
    for (const m of e.med) {
      if (m.ko) {
        m.ko += dt;
        m.y += 18 * dt;
        continue;
      }
      m.y = m.y0 + Math.sin(e.t * 0.9 * L + m.ph) * 22;
      m.x = m.x0 + Math.sin(e.t * 0.5 * L + m.ph) * m.r;
      if (Math.hypot(m.x - e.x, m.y - e.y) < 21) {
        if (fonce) {
          m.ko = 0.01;
          e.pops++;
          e.bruit.push(['bat']);
        } else if (!e.inv) {
          e.vx = (e.x < m.x ? -1 : 1) * 220;
          e.vy = -60;
          blesser(e, 1, 'meduse');
        }
      }
    }
    for (const k of e.crabes) {
      if (k.ko) continue;
      k.x = k.x0 + Math.sin(e.t * 0.7 * L + k.ph) * 45;
      if (Math.abs(k.x - e.x) < 16 && e.y > fond(N, k.x) - 26) {
        if (fonce) {
          k.ko = 1;
          e.pops++;
          e.bruit.push(['bat']);
        } else if (!e.inv) {
          e.vx = (e.x < k.x ? -1 : 1) * 180;
          e.vy = -160;
          blesser(e, 1, 'crabe');
        }
      }
    }
    // les silures : la ronde, la charge si on approche du passage, la cage et son levier
    for (const z of e.sil) {
      const cageX = z.cx,
        cageY = z.cy + z.r,
        [lx, ly] = levier(N, z);
      if (z.pris) {
        z.x += (cageX - z.x) * dt * 4;
        z.y = cageY + Math.sin(e.t * 3) * 2;
        z.sens = Math.sin(e.t * 0.8) > 0 ? 1 : -1;
        continue;
      }
      z.attente = Math.max(0, z.attente - dt);
      if (z.porte && !z.attente) z.porte = 0;
      const pres = Math.hypot(e.x - z.x, e.y - z.y) < 75,
        passage = e.x > z.cx + z.r - 20 && e.x < z.tunnel[1] + 20;
      if ((pres || passage) && e.x > lx + 40) z.fonce = 1.4;
      else z.fonce = Math.max(0, z.fonce - dt);
      let tx, ty, v;
      if (z.fonce) {
        tx = e.x;
        ty = e.y;
        v = 175 * L;
      } else {
        tx = z.cx + Math.cos(z.a) * z.r;
        ty = z.cy + Math.sin(z.a) * z.r;
        v = 85 * L;
        if (Math.hypot(tx - z.x, ty - z.y) < 10) z.a += (v / z.r) * dt;
      }
      const d = Math.hypot(tx - z.x, ty - z.y);
      if (d > 1) {
        const p = Math.min(d, v * dt);
        z.x += ((tx - z.x) / d) * p;
        z.y += ((ty - z.y) / d) * p;
        if (Math.abs(tx - z.x) > 1) z.sens = tx > z.x ? 1 : -1;
      }
      z.x = Math.max(lx + 50, Math.min(z.tunnel[1] - 10, z.x));
      if (!e.inv && ((e.x - z.x) / 54) ** 2 + ((e.y - z.y) / 20) ** 2 < 1) {
        e.vx = (e.x < z.x ? -1 : 1) * 260;
        mourir(e, 'silure');
        if (e.recommence) return;
      }
      if (!e.conseil && Math.abs(e.x - lx) < 120) {
        e.conseil = true;
        e.bruit.push(['conseil']);
      }
      const tire = e.cible && e.cible[0] === lx && e.cible[1] === ly && Math.hypot(e.x - lx, e.y - ly) < 26; // on tire le levier avec l'aimant (Espace)
      if (!z.porte && tire) {
        z.porte = 1;
        if (Math.abs(z.x - cageX) < 30 && Math.abs(z.y - cageY) < 14 && !z.fonce) {
          z.pris = true;
          e.pops++;
          e.bruit.push(['pris']);
        } else {
          z.attente = 1.6;
          e.bruit.push(['rate']);
        }
      }
    }
    // les bancs de piranhas : ils arrivent de la droite, tout droit ; s'ils te touchent, ils reviennent
    N.piranhas.forEach(([a, b], i) => {
      if (e.x > a && e.x < b) {
        e.vagues[i] -= dt;
        if (e.vagues[i] <= 0) {
          e.vagues[i] = 5 / L;
          e.bruit.push(['piranhas']);
          for (let k = 0; k < 7; k++)
            e.pir.push({
              x: cam + W + 20 + k * 16 + (k % 2) * 8,
              y: Math.max(SURF + 16, Math.min(300, e.y + ((k % 4) - 1.5) * 15)),
              vx: -150 * L,
              gout: false,
              tours: 0,
              cd: 0,
              ko: 0,
            });
        }
      }
    });
    for (const p of e.pir) {
      if (p.ko) {
        p.y += 30 * dt;
        p.ko += dt;
        continue;
      }
      p.cd = Math.max(0, p.cd - dt);
      p.x += p.vx * dt;
      p.y += Math.sin(e.t * 6 + p.x * 0.05) * 0.3;
      if (p.gout) {
        p.y += Math.sign(e.y - p.y) * 40 * dt;
        if (p.tours < 3 && (p.vx < 0 ? p.x < e.x - 40 : p.x > e.x + 40)) {
          p.vx = -p.vx;
          p.tours++;
        }
      } // il a goûté : demi-tour vers Octet
      if (!p.cd && Math.hypot(p.x - e.x, p.y - e.y) < 14) {
        if (fonce) {
          p.ko = 0.01;
          e.pops++;
          e.bruit.push(['bat']);
        } else if (!e.inv) {
          p.gout = true;
          p.cd = 0.7;
          e.vx += p.vx * 0.4;
          blesser(e, 1, 'piranha', 0.6);
          if (e.recommence) return;
        } // un passage du banc ≈ une morsure
      }
    }
    e.pir = e.pir.filter((p) => (p.ko ? p.ko < 3 : p.x > cam - 80 && p.x < cam + W + 160));
    // l'arrivée : l'échelle du quai d'en face
    if (e.x > N.long - 110 && e.y < SURF + 12) {
      e.fini = e.t;
      e.cible = null;
      e.bruit.push(['fini']);
    }
  }

  // ⭐ arriver · toutes les bouteilles · la disquette rare
  const etoiles = (e) => (!e.fini ? 0 : 1 + (e.bout.every(Boolean) ? 1 : 0) + (e.rare ? 1 : 0));
  return {
    W,
    H,
    SURF,
    NIVEAUX,
    TAILLES,
    fond,
    levier,
    preparer,
    courant,
    nouvelEtat,
    pas,
    etoiles,
    blesser,
    mourir,
  };
})();
if (typeof module !== 'undefined') module.exports = Traversee;
