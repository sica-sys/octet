// 🌑 Chapitre 8 · Le Silence : les RÈGLES seules (aucun dessin), testables avec node (tests/silence.test.js).
// 15 novembre 1984, 0 h 47, la salle des serveurs du 3615. Le combat final :
//   - un long parcours en 5 zones (salle, zone effacée, neige, pluie violette, couloir), poursuivi par le Silence (un contact = avalé) ;
//   - ennemis : insectes-bugs (montent et descendent), paquets corrompus (tombent du plafond), courts-circuits ;
//   - au cœur, 3 étapes : ① arracher ses 3 câbles (garder E) ② brancher la clé REAPER (garder E) ③ tenir 35 s de chargement ;
//   - le Silence répond à chaque pouvoir (V : frappe plus vite · B : REAPER s'arrête · C : attaques presque invisibles) ;
//   - dernier pouvoir, seulement au cœur : un bouclier de 3 s tombe au hasard (protège Octet et l'ordinateur).
// Les règles annoncent ce qui se passe dans e.bruit : ['dire', texte, ms] · ['son', nom] · ['eclat', x, y, n, couleur].
// Maquette validée par Sica le 22/12 (artifact « Octet · Le Silence »).
const Silence = (() => {
  const W = 480,
    H = 270,
    SOL = 230,
    PLAF = 30;
  const ARENE = 3000,
    BORD = 3350; // l'arène commence à 3000, la masse du Silence à 3350
  const SOLS = [
    [-60, 250],
    [300, 760],
    [1180, 2100],
    [2240, 2620],
    [2680, 3600],
  ];
  const TROUS = [
    [250, 300],
    [760, 1180],
    [2620, 2680],
  ];
  const PONT = [2100, 2240]; // n'existe qu'avec la couleur (C)
  const MUR = { x: 1800, w: 40, y: SOL - 120 }; // la grande baie à escalader avec la neige figée
  const RAYONS = [
    [1535, 1605, 0],
    [1625, 1695, 2.1],
    [1715, 1785, 4.2],
  ];
  const PLATS = [
    [150, 210, SOL - 42],
    [330, 390, SOL - 70],
    [470, 530, SOL - 40],
    [600, 660, SOL - 78],
    [1200, 1260, SOL - 45],
    [1300, 1360, SOL - 85],
    [1890, 1945, SOL - 55],
    [2300, 2360, SOL - 50],
    [2420, 2480, SOL - 92],
    [2720, 2780, SOL - 60],
    [2840, 2900, SOL - 100],
    [3080, 3150, SOL - 55],
    [3190, 3260, SOL - 105],
    [3090, 3150, SOL - 155],
  ]; // les 3 dernières : l'arène
  const DISQ = [
    [180, SOL - 60],
    [275, SOL - 40],
    [360, SOL - 90],
    [630, SOL - 96],
    [880, 150],
    [1000, 205],
    [1090, 110],
    [1330, SOL - 104],
    [1660, SOL - 140],
    [1820, MUR.y - 20],
    [2170, SOL - 30],
    [2870, SOL - 120],
  ];
  const CLE = { x: 430, y: SOL - 10 };
  const BUGS = [
    [540, SOL - 115, SOL - 18],
    [960, 70, 205],
    [1110, 60, 190],
    [1250, SOL - 140, SOL - 60],
    [2000, SOL - 125, SOL - 16],
    [2350, SOL - 150, SOL - 20],
    [2760, SOL - 135, SOL - 18],
    [2955, SOL - 115, SOL - 16],
  ];
  const CHUTES = [880, 1040, 1150, 2470, 2700, 2810];
  const COURTS = [690, 1420, 1990, 2540, 2795, 2925];
  // (25/12) pics de données effacées qui pendent du plafond : on ne peut plus traverser tout le niveau collé en haut avec V
  const PICS = [
      [815, 935],
      [1020, 1100],
      [1460, 1790],
      [1960, 2090],
      [2250, 2400],
      [2600, 2760],
      [2860, 2985],
    ],
    PICS_BAS = PLAF + 34;
  const PRISES = [
    [3232, SOL - 12],
    [3226, SOL - 117],
    [3120, SOL - 167],
  ];
  const TERMINAL = 3030,
    PORT = { x: 3050, y: SOL - 30 };
  const SPOTS = [
    [3115, SOL - 65],
    [3225, SOL - 115],
    [3120, SOL - 165],
  ]; // où peut tomber le bouclier (en plus du sol)
  const ZONES = [
    [
      0,
      'LA SALLE DES SERVEURS',
      "Avance ! Le Silence efface tout derrière toi : s'il te touche, il t'avale. Ramasse la clé USB de Camille.",
    ],
    [
      700,
      'ZONE EFFACÉE',
      "Plus de sol. Coupe la gravité (V) : ↑ monter, ↓ descendre. Le vol s'use (jauge) et se recharge au sol. Gare aux pics du plafond !",
    ],
    [1450, 'LA NEIGE', 'Fige le temps (B) : la neige figée devient des marches. Grimpe sur la grande baie.'],
    [
      1900,
      'LA PLUIE VIOLETTE',
      "Sans couleur (C), la pluie te traverse… mais le pont n'existe qu'en couleur.",
    ],
    [2560, 'LE COULOIR DU SILENCE', "Il accélère ! Courts-circuits, insectes, trous : ne t'arrête pas."],
    [ARENE, 'LE CŒUR', ''],
  ];
  const ETAPES = ['Isoler le Silence', 'Brancher la clé REAPER', 'Tenir le chargement'];
  const AIDES = [
    'Il est branché au réseau par 3 câbles. Reste appuyé sur E à chaque prise pour les arracher. Méfie-toi des marques rouges : il frappe là où tu es.',
    'Il est en quarantaine. Garde E appuyé au port USB du terminal.',
    "REAPER efface le Silence. Saute les ondes, écrase les vers Creeper avant qu'ils n'arrachent la clé. Ramasse les boucliers 🛡.",
  ];
  const CONTRES = [
    'Sans couleur, tu ne vois presque plus ses attaques !',
    'Au plafond ? Il te voit partout : il frappe plus vite !',
    "Le temps est figé… le Silence, lui, bouge encore. Et REAPER s'arrête !",
  ];

  // facile (réglage de l'Aventure) : 8 barres de batterie, Silence plus lent, chargement plus court, frappes plus rares, boucliers plus fréquents
  function nouvelEtat({ facile = false, graine = 7 } = {}) {
    return {
      facile,
      graine,
      volMax: facile ? 8 : 6,
      vol: facile ? 8 : 6,
      batMax: facile ? 8 : 5,
      lent: facile ? 0.78 : 1,
      duree: facile ? 28 : 35,
      t: 0,
      tB: 0,
      x: 60,
      y: SOL,
      vx: 0,
      vy: 0,
      sol: false,
      sauts: 2,
      sens: 1,
      dash: 0,
      dashPret: true,
      repos: 0,
      inv: 0,
      bat: facile ? 8 : 5,
      traverse: 0,
      bits: [true, true, true],
      fige: 0,
      recharge: 0,
      tFige: 0,
      cle: false,
      disq: DISQ.map(() => false),
      bugs: BUGS.map(() => true),
      zone: -1,
      titre: null,
      noir: -200,
      secousse: 0,
      morts: 0,
      coups: 0,
      paquets: [],
      pluie: [],
      etape: -1,
      prises: [0, 0, 0],
      arrache: [0, 0, 0],
      tenir: 0,
      cage: 0,
      branchee: false,
      clePos: null,
      charge: 0,
      tEtape: 0,
      flotteT: 0,
      contres: [0, 0, 0],
      cri: 0,
      frappes: [],
      boules: [],
      ondes: [],
      vers: [],
      fin: 0,
      bouclier: 0,
      bonus: null,
      tBonus: 4,
      bruit: [],
    };
  }
  const hasard = (e) => (e.graine = (e.graine * 16807) % 2147483647) / 2147483647;
  const dire = (e, t, ms) => e.bruit.push(['dire', t, ms]);
  const son = (e, n) => e.bruit.push(['son', n]);
  const eclat = (e, x, y, n, k) => e.bruit.push(['eclat', x, y, n, k]);
  const fx = (e, nom, x, y, taille = 1) => e.bruit.push(['effet', nom, x, y, taille]); // (26/12) une animation pixelfx (effets.js)

  const rayons = (e) => {
    if (e.bits[2]) e.tFige = e.t;
    return RAYONS.map(([a, b, d]) => ({ a, b, y: SOL - 70 + Math.sin(e.tFige * 1.4 + d) * 55 }));
  };
  const solSous = (e, x) =>
    SOLS.some(([a, b]) => x > a && x < b) || (e.bits[0] && x > PONT[0] && x < PONT[1]);
  const court = (e, i) => {
    const q = (e.tB + i * 0.9) % 2.6;
    return q < 1 ? 'on' : q > 2.25 ? 'pret' : 'off';
  };
  const bugY = (e, i) => {
    const [, y1, y2] = BUGS[i];
    return (y1 + y2) / 2 + (Math.sin(e.tB * (1.3 + i * 0.17) + i) * (y2 - y1)) / 2;
  };
  const tempsAvance = (e) => e.bits[2] || e.etape >= 0; // le temps figé arrête les ennemis du parcours (pas le Silence)
  const repere = (e) => (e.etape >= 0 ? ARENE + 30 : ZONES[Math.max(0, e.zone)][0] + 40);
  const pres = (e, px, py) => Math.hypot(e.x - px, e.y - 14 - py) < 24;

  // C, V ou B : un seul bit éteint à la fois (comme au chapitre 1)
  function basculer(e, k) {
    if (e.fin) return;
    if (k === 2 && e.bits[2] && e.recharge > 0) return dire(e, 'Le temps se recharge…', 900);
    if (k === 1 && e.bits[1] && e.vol < 0.5)
      return dire(e, "Plus d'énergie de vol : pose-toi au sol pour recharger.", 1400);
    const allumer = !e.bits[k];
    e.bits = [true, true, true];
    if (!allumer) e.bits[k] = false;
    e.fige = !e.bits[2] ? 4 : 0;
    if (allumer && k === 2) e.recharge = 1.2;
    son(e, 'bit');
    if (!allumer && e.etape >= 0 && !e.contres[k]) {
      e.contres[k] = 1;
      dire(e, CONTRES[k], 3500);
    } // le Silence a une réponse à chaque pouvoir
    if (!allumer && k === 2 && e.etape >= 0) e.ondes.push({ x: BORD - 10, v: 200 }); // figer le temps le met en colère : onde immédiate
  }
  function blesser(e, quoi, bruit = 'touche') {
    if (e.bouclier > 0) {
      eclat(e, e.x, e.y - 16, 4, '#5ffbee');
      return false;
    }
    if (e.inv || e.fin) return false;
    e.bat--;
    e.coups++;
    e.inv = 1.3;
    e.vy = -220;
    e.vx = -e.sens * 160;
    e.sol = false;
    e.tenir = 0;
    e.secousse = 0.25;
    son(e, bruit);
    if (e.bat <= 0) mourir(e, 'Batterie vide !');
    else if (quoi) dire(e, quoi, 1400);
    return true;
  }
  function mourir(e, msg) {
    e.morts++;
    e.secousse = 0.5;
    son(e, msg === 'Batterie vide !' ? 'perdu' : 'mort');
    fx(e, 'malediction', e.x, e.y - 22, 1.5); // (26/12) Curse quand Octet meurt
    Object.assign(e, {
      x: repere(e),
      y: SOL,
      vx: 0,
      vy: 0,
      bat: e.batMax,
      bits: [true, true, true],
      fige: 0,
      inv: 1.6,
      tenir: 0,
      frappes: [],
      boules: [],
      ondes: [],
      vers: [],
      paquets: [],
    });
    e.noir = e.x - 210;
    fx(e, 'vol-vie', e.x, e.y - 18, 1); // (26/12) Life steal quand il réapparaît
    if (e.etape === 2) {
      e.charge = Math.max(0, e.charge - 20);
      e.branchee = true;
      e.clePos = null;
    }
    dire(e, `${msg} Tu repars du dernier repère.`, 2400);
  }
  function etape(e, n) {
    e.etape = n;
    e.tEtape = 0;
    e.titre = { txt: `ÉTAPE ${n + 1} · ${ETAPES[n].toUpperCase()}`, t0: e.t, effet: 'errorcorrect' };
    dire(e, AIDES[n], 8000);
    son(e, 'porte');
  }

  // tenu : gauche droite haut bas action (touches gardées) · appui : saut dash bas action (une fois, remis à faux ici)
  function pas(e, tenu, appui, dt) {
    e.t += dt;
    e.secousse = Math.max(0, e.secousse - dt);
    e.cri = Math.max(0, e.cri - dt);
    if (tempsAvance(e)) e.tB += dt;
    if (e.fin) return;
    const figee = !e.bits[2];
    e.inv = Math.max(0, e.inv - dt);
    e.repos = Math.max(0, e.repos - dt);
    e.recharge = Math.max(0, e.recharge - dt);
    e.traverse = Math.max(0, e.traverse - dt);
    e.tEtape += dt;
    if (figee) {
      e.fige -= dt;
      if (e.fige <= 0) {
        e.bits[2] = true;
        e.recharge = 1.2;
      }
    }
    // ── Octet : ← → marcher, ↑ ou Espace sauter, X foncer, ↓ descendre (en flottant) ou traverser une plateforme ──
    const dx = (tenu.droite ? 1 : 0) - (tenu.gauche ? 1 : 0);
    if (dx && e.dash <= 0) e.sens = dx; // (après un dash, e.dash est un peu négatif : « !e.dash » bloquait le sens)
    const flotte = !e.bits[1];
    if (appui.saut && e.sauts > 0 && !flotte) {
      e.vy = -330;
      e.sauts--;
      e.sol = false;
      son(e, 'saut');
    }
    if (appui.dash && e.dashPret && !e.repos) {
      e.dash = 0.16;
      e.dashPret = false;
      e.repos = 0.35;
    }
    if (appui.bas && e.sol && e.y < SOL - 1) e.traverse = 0.25;
    appui.saut = appui.dash = appui.action = appui.bas = false;
    if (e.dash > 0) {
      e.dash -= dt;
      e.vx = e.sens * 330;
      e.vy = 0;
    } else if (flotte) {
      e.vx += (dx * 110 - e.vx) * Math.min(1, dt * 12);
      const cible = tenu.bas ? 95 : tenu.haut ? -120 : -55;
      e.vy += (cible - e.vy) * Math.min(1, dt * 6);
    } else {
      e.vx += (dx * 110 - e.vx) * Math.min(1, dt * 14);
      e.vy = Math.min(420, e.vy + 1000 * dt);
    }
    e.flotteT = flotte ? e.flotteT + dt : 0;
    // (25/12) le vol s'use : 6 s (8 en facile), il ne se recharge qu'au sol
    if (flotte) {
      e.vol = Math.max(0, e.vol - dt);
      if (e.vol <= 0) {
        e.bits[1] = true;
        son(e, 'bit');
        dire(e, "Plus d'énergie : la gravité revient !", 1500);
      }
    } else if (e.sol) e.vol = Math.min(e.volMax, e.vol + dt * 2);
    const ax = e.x,
      ay = e.y,
      gauche = e.etape >= 0 ? ARENE + 8 : 8;
    e.x = Math.max(gauche, Math.min(BORD - 22, e.x + e.vx * dt));
    if (ay > MUR.y + 2 && e.x + 8 > MUR.x && e.x - 8 < MUR.x + MUR.w)
      e.x = ax <= MUR.x ? MUR.x - 8 : MUR.x + MUR.w + 8;
    e.y += e.vy * dt;
    e.sol = false;
    if (e.y < PLAF + 30) {
      e.y = PLAF + 30;
      e.vy = Math.max(0, e.vy);
    }
    const poser = (y) => {
      e.y = y;
      e.vy = 0;
      e.sol = true;
      e.sauts = 2;
      e.dashPret = true;
    };
    if (e.vy >= 0) {
      if (e.y >= SOL && ay <= SOL + 1 && solSous(e, e.x)) poser(SOL);
      if (e.x > MUR.x - 6 && e.x < MUR.x + MUR.w + 6 && ay <= MUR.y && e.y >= MUR.y) poser(MUR.y);
      if (!e.traverse) for (const [a, b, y] of PLATS) if (e.x > a && e.x < b && ay <= y && e.y >= y) poser(y);
      if (figee)
        for (const z of rayons(e)) if (e.x > z.a && e.x < z.b && ay <= z.y + 1 && e.y >= z.y) poser(z.y);
    }
    if (e.y > H + 30) {
      e.inv = 0;
      return mourir(e, 'Tu es tombé dans le vide effacé.');
    }
    // ── les zones ──
    const z = ZONES.findLastIndex((q) => e.x >= q[0]);
    if (z > e.zone) {
      e.zone = z;
      if (z < 5) {
        e.titre = { txt: ZONES[z][1], t0: e.t, effet: 'decrypt' };
        dire(e, ZONES[z][2], 7000);
      } else {
        son(e, 'silence');
        son(e, 'grand');
        etape(e, 0);
      }
    }
    // ── le Silence qui poursuit : un contact = avalé ──
    if (e.etape < 0) {
      e.noir += (e.zone >= 4 ? 27 : 19) * e.lent * dt;
      if (e.noir < e.x - 330) e.noir = e.x - 330; // il ne lâche jamais : jamais plus loin qu'un écran
      if (e.x - 8 < e.noir + 4) return mourir(e, "Le Silence t'a avalé !");
      if (e.t > 2 && e.t % 13 < dt) son(e, 'murmure'); // (26/12) il chuchote pendant la poursuite
    }
    // ── la clé et les disquettes ──
    if (!e.cle && Math.abs(e.x - CLE.x) < 14 && e.y > CLE.y - 20) {
      e.cle = true;
      son(e, 'trouve');
      dire(e, 'La clé USB de Camille : « REAPER · antivirus. Si le Silence revient, branche-la. »', 6000);
    }
    DISQ.forEach(([x, y], i) => {
      if (!e.disq[i] && Math.abs(e.x - x) < 12 && Math.abs(e.y - 14 - y) < 18) {
        e.disq[i] = true;
        son(e, 'disquette');
        eclat(e, x, y, 8);
      }
    });
    // ── les ennemis du parcours (figés si le temps est figé) ──
    BUGS.forEach(([x], i) => {
      if (!e.bugs[i]) return;
      const y = bugY(e, i);
      if (Math.abs(e.x - x) < 13 && Math.abs(e.y - 14 - y) < 16) {
        if ((e.vy > 0 && ay - 20 < y) || e.dash > 0) {
          e.bugs[i] = false;
          e.vy = flotte ? 0 : -260;
          e.sauts = 1;
          son(e, 'detruit');
          eclat(e, x, y, 12, '#8a5cff');
        } else if (tempsAvance(e)) blesser(e, 'Un insecte-bug !', 'bourdon');
      }
    });
    if (tempsAvance(e)) {
      CHUTES.forEach((x, i) => {
        if (Math.abs(e.x - x) < 330 && (e.tB + i * 0.7) % 2.4 < dt)
          e.paquets.push({ x, y: PLAF + 4, alerte: 0.55 });
      });
      COURTS.forEach((x, i) => {
        if (court(e, i) === 'on' && Math.abs(e.x - x) < 7 && blesser(e, 'Court-circuit !', 'court'))
          fx(e, 'foudre', x, e.y - 40, 0.6);
      });
      for (const p of e.paquets) {
        if (p.alerte > 0) {
          p.alerte -= dt;
          if (p.alerte <= 0) {
            son(e, 'pew');
            fx(e, 'etoiles-chute', p.x, PLAF + 40, 0.5);
          }
          continue;
        }
        p.y += 240 * dt;
        if (Math.abs(p.x - e.x) < 11 && p.y > e.y - 30 && p.y < e.y + 4) {
          p.y = 999;
          blesser(e, 'Un paquet corrompu !');
        }
      }
    }
    e.paquets = e.paquets.filter((p) => p.y < SOL + 4);
    // ── les pics du plafond : ils piquent même quand le temps est figé, et repoussent Octet vers le bas ──
    if (
      e.y - 26 < PICS_BAS &&
      PICS.some(([a, b]) => e.x > a - 6 && e.x < b + 6) &&
      !e.inv &&
      e.bouclier <= 0
    ) {
      blesser(e, 'Les pics du plafond !');
      e.vy = 180;
    }
    // ── la neige et la pluie ──
    if (!figee && e.x > 1510 && e.x < 1800)
      for (const r of rayons(e))
        if (e.x > r.a - 6 && e.x < r.b + 6 && e.y - 26 < r.y + 3 && e.y > r.y - 3)
          blesser(e, 'La neige te gèle !');
    if (e.x > 1850 && e.x < 2300 && e.t % 5 < 3.2 && e.t % 0.06 < dt)
      e.pluie.push({ x: e.x - 170 + hasard(e) * W, y: PLAF });
    for (const g of e.pluie) {
      g.y += 230 * dt;
      if (e.bits[0] && Math.abs(g.x - e.x) < 8 && g.y > e.y - 28 && g.y < e.y) {
        g.y = 999;
        blesser(e, 'Une goutte de silence !');
      }
    }
    e.pluie = e.pluie.filter((g) => g.y < SOL && g.x > 1900 && g.x < 2290);
    if (e.etape >= 0) arene(e, tenu, dt, ay);
  }

  // ═════ l'arène : 3 étapes ═════
  function arene(e, tenu, dt, ay) {
    const n = e.etape,
      colere = 1 + (n === 2 ? e.charge / 100 : 0);
    // la frappe ciblée : une marque rouge là où est Octet, puis une griffe du plafond au sol (au sol, en l'air, au plafond : partout)
    const periode = (e.flotteT > 1.2 ? 1.6 : n === 2 ? 3.6 : 4.2) / colere / e.lent;
    if (e.tEtape > 1.5 && e.tEtape % periode < dt) e.frappes.push({ x: e.x, t: 0 });
    for (const f of e.frappes) {
      f.t += dt;
      if (f.t > 0.9 && f.t < 1.25 && Math.abs(e.x - f.x) < 11) blesser(e, 'Sa griffe te frappe !');
      if (Math.abs(f.t - 0.9) < dt) {
        e.secousse = 0.12;
        fx(e, 'tentacules', f.x, SOL - 50, 0.9);
      }
    }
    e.frappes = e.frappes.filter((f) => f.t < 1.6);
    if (n < 2 && e.tEtape > 1 && e.tEtape % 1.8 < dt)
      e.boules.push({ x: BORD - 10, y: SOL - 10 - hasard(e) * 150, vx: (-120 - hasard(e) * 50) * e.lent });
    for (const b of e.boules) {
      b.x += b.vx * dt;
      if (Math.hypot(b.x - e.x, b.y - (e.y - 14)) < 11) {
        b.x = -99;
        blesser(e, 'Un trou de silence !');
      }
    }
    e.boules = e.boules.filter((b) => b.x > ARENE);
    // 🛡 le bouclier : tombe au hasard, à ramasser ; 3 s où rien ne touche Octet ni l'ordinateur
    e.bouclier = Math.max(0, e.bouclier - dt);
    if (!e.bonus) {
      e.tBonus -= dt;
      if (e.tBonus <= 0) {
        const q = [[3020 + hasard(e) * 290, SOL - 10], ...SPOTS][Math.floor(hasard(e) * 4)];
        e.bonus = { x: q[0], y: q[1], t: 0 };
      }
    } else {
      const b = e.bonus;
      b.t += dt;
      if (Math.abs(e.x - b.x) < 14 && Math.abs(e.y - 12 - b.y) < 20) {
        e.bouclier = 3;
        e.bonus = null;
        e.tBonus = (e.facile ? 5 : 7) + hasard(e) * 3;
        son(e, 'trouve');
        eclat(e, e.x, e.y - 16, 16, '#5ffbee');
        dire(e, "🛡 Bouclier ! 3 s : rien ne te touche, ni toi ni l'ordinateur.", 2500);
      } else if (b.t > 6) {
        e.bonus = null;
        e.tBonus = 3;
      }
    }
    if (e.bouclier > 0) {
      for (const v of e.vers)
        if (v.x < PORT.x + 40) {
          v.x = -99;
          eclat(e, PORT.x + 30, SOL - 8, 8, '#5ffbee');
        }
      for (const o of e.ondes) if (Math.abs(o.x - e.x) < 24) o.x = -99;
    }
    // ① isoler : rester sur E à chaque prise ; arrachée = le câble claque, le Silence hurle, l'écran tremble
    if (n === 0) {
      PRISES.forEach(([px, py], i) => {
        if (e.prises[i] >= 1) return;
        e.prises[i] = pres(e, px, py) && tenu.action ? e.prises[i] + dt / 0.8 : Math.max(0, e.prises[i] - dt);
        if (e.prises[i] >= 1) {
          e.prises[i] = 1;
          e.arrache[i] = e.t;
          e.cri = 1.2;
          e.secousse = 0.5;
          son(e, 'craque');
          eclat(e, px, py, 22, '#8a5cff');
          eclat(e, px, py, 10, '#ffd65a');
          const k = e.prises.filter((p) => p >= 1).length;
          dire(
            e,
            k < 3
              ? `Câble arraché ! ${k}/3. Il hurle sans bruit…`
              : 'Coupé du réseau ! La quarantaine tombe…',
            2600,
          );
          if (k === 3) son(e, 'feux');
        }
      });
      if (e.prises.every((p) => p >= 1)) {
        e.cage += dt;
        if (e.cage > 1.4) {
          e.secousse = 0.4;
          etape(e, 1);
        }
      }
    }
    // ② brancher : garder E au port
    if (n === 1) {
      if (pres(e, PORT.x, PORT.y) && tenu.action) {
        e.tenir += dt;
        if (e.tenir >= 1.2) {
          e.branchee = true;
          e.tenir = 0;
          son(e, 'trouve');
          eclat(e, PORT.x, PORT.y, 16);
          etape(e, 2);
        }
      } else e.tenir = Math.max(0, e.tenir - dt * 2);
    }
    // ③ le chargement : ondes, vers Creeper, frappes ; figer le temps arrête aussi REAPER
    if (n === 2) {
      if (e.branchee && e.bits[2]) e.charge = Math.min(100, e.charge + (dt * 100) / e.duree);
      if (!e.branchee) {
        const k = e.clePos;
        if (k && !k.pris) {
          k.vy += 600 * dt;
          k.y = Math.min(SOL - 4, k.y + k.vy * dt);
          k.x = Math.min(BORD - 30, k.x + k.vx * dt);
          k.vx *= 0.98;
          if (Math.abs(e.x - k.x) < 12 && Math.abs(e.y - 6 - k.y) < 18) {
            k.pris = true;
            son(e, 'trouve');
            dire(e, 'Clé récupérée ! Rebranche-la : garde E au port.', 2500);
          }
        }
        if (k && k.pris && pres(e, PORT.x, PORT.y) && tenu.action) {
          e.tenir += dt;
          if (e.tenir > 0.6) {
            e.branchee = true;
            e.clePos = null;
            e.tenir = 0;
            son(e, 'trouve');
            dire(e, 'Rebranchée ! Le chargement reprend.', 1500);
          }
        }
      }
      if (e.tEtape > 1.5 && e.tEtape % (2.4 / colere / e.lent) < dt)
        e.ondes.push({ x: BORD - 10, v: 150 * colere * e.lent });
      if (e.tEtape > 3 && e.tEtape % (4.6 / colere / e.lent) < dt) e.vers.push({ x: BORD - 10, t: 0 });
      for (const o of e.ondes) {
        if (o.x < ARENE) continue;
        o.x -= o.v * dt;
        if (Math.abs(o.x - e.x) < 9 && e.y > SOL - 14) {
          o.x = -99;
          blesser(e, "L'onde de silence !");
        }
      }
      for (const v of e.vers) {
        if (v.x < ARENE) continue; // déjà détruit (dôme, saut)
        v.t += dt;
        v.x -= (e.bits[0] ? 46 : 60) * e.lent * dt;
        const dessus = e.vy > 0 && Math.abs(e.x - v.x) < 14 && e.y > SOL - 22 && ay < SOL - 10;
        if (dessus || (e.dash > 0 && Math.abs(e.x - v.x) < 16 && e.y > SOL - 30)) {
          v.x = -99;
          e.vy = -260;
          son(e, 'detruit');
          eclat(e, e.x, SOL - 6, 12, '#7dff9a');
          continue;
        }
        if (Math.abs(e.x - v.x) < 8 && e.y > SOL - 14) blesser(e, 'Un ver Creeper te mord !');
        if (v.x < PORT.x + 8 && e.branchee) {
          e.branchee = false;
          v.x = -99;
          e.charge = Math.max(0, e.charge - 15);
          e.secousse = 0.3;
          son(e, 'alerte');
          e.clePos = { x: PORT.x, y: PORT.y, vx: 60 + hasard(e) * 140, vy: -260, pris: false };
          dire(e, "Le ver a arraché la clé et l'a lancée ! Va la chercher, puis rebranche-la (E).", 3500);
        }
      }
      e.ondes = e.ondes.filter((o) => o.x > ARENE);
      e.vers = e.vers.filter((v) => v.x > ARENE);
      if (e.charge >= 100) {
        e.fin = e.t;
        e.frappes = [];
        e.boules = [];
        e.ondes = [];
        e.vers = [];
        e.bonus = null;
        e.bits = [true, true, true];
        son(e, 'victoire');
        son(e, 'rugit');
      }
    }
  }

  // ⭐ battre le Silence · sans retour au repère · les 12 disquettes
  const etoiles = (e) => (!e.fin ? 0 : 1 + (e.morts === 0 ? 1 : 0) + (e.disq.every(Boolean) ? 1 : 0));
  return {
    W,
    H,
    SOL,
    PLAF,
    ARENE,
    BORD,
    SOLS,
    TROUS,
    PONT,
    MUR,
    RAYONS,
    PLATS,
    DISQ,
    CLE,
    BUGS,
    CHUTES,
    COURTS,
    PICS,
    PICS_BAS,
    PRISES,
    TERMINAL,
    PORT,
    ZONES,
    ETAPES,
    nouvelEtat,
    basculer,
    pas,
    etape,
    rayons,
    court,
    bugY,
    tempsAvance,
    etoiles,
  };
})();
if (typeof module !== 'undefined') module.exports = Silence;
