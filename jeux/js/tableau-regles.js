// 📞 Chapitre 7 · Le grand tableau : les RÈGLES seules (aucun dessin), testables avec node (tests/tableau.test.js).
// Le central téléphonique de Paris, 15 novembre 1984, 0 h 20. Octet rebranche les appels de la nuit sur un standard géant :
//   - une lampe clignote = quelqu'un appelle ; Octet prend la fiche (E) et la branche sur le numéro trouvé dans l'ANNUAIRE ;
//   - chaque appel a un temps : s'il est vide, la personne raccroche ; 3 appels perdus = le central sature (perdu) ;
//   - les PARASITES du Silence marchent vers un fil branché et le rongent (l'appel recommence) : on leur saute dessus ;
//   - le dernier appel vient du 36 (pas dans l'annuaire) : Camille. On le branche sur le SERVEUR 3615, tout en haut.
// Maquette validée par Sica le 21/12 (artifact « Octet · Le grand tableau »).
const Tableau = (() => {
  const W = 640,
    H = 360;
  const SOLS = [170, 250, 330],
    X0 = 140,
    PAS = 50; // les pieds d'Octet sur chaque rangée ; la 1re prise et l'écart
  const PRISES = [];
  SOLS.forEach((sol, r) => {
    for (let i = 0; i < 10; i++)
      PRISES.push({ n: String(10 + r * 10 + i), x: X0 + i * PAS, y: sol - 32, sol });
  });
  const SERVEUR = { n: 'SERVEUR', x: 380, y: 67, sol: 92 };
  PRISES.push(SERVEUR);
  const prise = (n) => PRISES.find((p) => p.n === n);
  const PLATEAUX = [
    { a: 20, b: 626, y: 330 },
    { a: 116, b: 620, y: 250 },
    { a: 116, b: 620, y: 170 },
    { a: 352, b: 408, y: 92 },
  ];

  const ANNUAIRE = [
    ['Boul. Rossi', 31],
    ['Chez Paulette', 20],
    ['Cinéma Étoile', 22],
    ['Commissariat', 38],
    ['Dr Martin', 17],
    ["Gare de l'Est", 27],
    ['Hôtel du Nord', 12],
    ['Mairie', 15],
    ['Mme Lopez', 24],
    ['Pharmacie', 35],
    ['Pompiers', 11],
    ['Taxis de nuit', 29],
  ];
  const APPELS = [
    ['31', '17', 'Boulangerie Rossi', '« Le docteur Martin, vite ! Je me suis brûlé. »'],
    ['24', '35', 'Mme Lopez', "« La pharmacie de garde, s'il vous plaît. »"],
    ['12', '29', 'Hôtel du Nord', '« Un taxi de nuit pour un client pressé ! »'],
    ['20', '38', 'Chez Paulette', '« On a volé ma caisse ! Le commissariat ! »'],
    ['22', '11', 'Cinéma Étoile', "« Ça sent la fumée derrière l'écran ! Les pompiers ! »"],
  ];
  const FINAL = [
    '36',
    'SERVEUR',
    'inconnu',
    "« Octet… c'est Camille. Branche-moi sur le serveur 3615, tout en haut. »",
  ];
  const COULEURS = ['#d8412f', '#2f6fd8', '#e0a526', '#3aa35a', '#9b4fd1', '#e06aa0', '#1aa3a3', '#a4673f'];

  // les niveaux (idée de Sica, 24/12) : le 1er = le chapitre de l'Aventure ; les autres = niveaux bonus de l'Atelier,
  // de plus en plus d'appels (jusqu'à 50) : on ne peut pas tous les sauver, le central sature seulement après « sature » appels perdus.
  const NIVEAUX = [
    { nom: 'La nuit de Camille', appels: 5, max: 2, toutes: 11, sature: 3 },
    { nom: 'Le standard du soir', appels: 15, max: 3, toutes: 7, sature: 4 },
    { nom: 'La veille de Noël', appels: 30, max: 4, toutes: 5, sature: 7 },
    { nom: 'La nuit des 50 appels', appels: 50, max: 5, toutes: 3.6, sature: 12 },
  ];
  const GENS = [
    'M. Dupuis',
    'Mme Bernard',
    'Le kiosque',
    'Garage Leroy',
    'Mlle Petit',
    'Le café du coin',
    'M. Haddad',
    'Mme Nguyen',
    "L'école",
    'Le fleuriste',
    'M. Diallo',
    'Mme Costa',
    'La crèmerie',
    'Le pressing',
  ];
  const DEMANDES = [
    "« Passez-moi %, s'il vous plaît. »",
    '« Vite, % ! »',
    '« Je voudrais parler à %. »',
    '« Mettez-moi en ligne avec %. »',
    '« Allô ? Donnez-moi %. »',
  ];
  // un appel tiré au hasard : quelqu'un sur une prise appelle un nom de l'annuaire
  function appelAuHasard(e, i) {
    const [nom, num] = ANNUAIRE[Math.floor(hasard(e) * ANNUAIRE.length)];
    let de;
    do de = String(10 + Math.floor(hasard(e) * 30));
    while (+de === num);
    return {
      de,
      vers: String(num),
      qui: GENS[Math.floor(hasard(e) * GENS.length)],
      txt: DEMANDES[Math.floor(hasard(e) * DEMANDES.length)].replace('%', nom),
      k: COULEURS[i % COULEURS.length],
    };
  }

  // facile : les appels attendent plus longtemps, les parasites sont plus lents et moins nombreux (réglage de l'Aventure)
  function nouvelEtat({ facile = false, graine = 7, niveau = 0 } = {}) {
    const N = NIVEAUX[niveau] || NIVEAUX[0];
    const e = {
      facile,
      niveau,
      N,
      total: N.appels,
      attente: facile ? 45 : 32,
      lent: facile ? 0.7 : 1,
      t: 0,
      x: 70,
      y: 330,
      vx: 0,
      vy: 0,
      sol: true,
      sens: 1,
      peur: 0,
      geste: 0,
      lache: 0,
      main: null,
      file: APPELS.map(([de, vers, qui, txt], i) => ({ de, vers, qui, txt, k: COULEURS[i] })),
      actifs: [],
      fils: [],
      parasites: [],
      prochain: 1.5,
      prochainPar: facile ? 20 : 14,
      faits: 0,
      perdus: 0,
      coupes: 0,
      ecrases: 0,
      final: null,
      fini: 0,
      perdu: false,
      graine,
      bruit: [],
      boost: 0,
      bonus: null,
      prochainBonus: 12,
      scies: [],
    };
    if (niveau > 0) e.file = Array.from({ length: N.appels }, (_, i) => appelAuHasard(e, i));
    return e;
  }
  function hasard(e) {
    return (e.graine = (e.graine * 16807) % 2147483647) / 2147483647;
  }
  const dire = (e, ...b) => e.bruit.push(b);
  function appeler(e, a, duree = e.attente) {
    a.reste = a.duree = duree;
    e.actifs.push(a);
    dire(e, 'appel', a);
  }

  // la prise devant Octet (s'il est posé sur l'étagère de cette rangée)
  const devant = (e) =>
    e.sol ? PRISES.find((p) => Math.abs(p.x - e.x) < 16 && Math.abs(p.sol - e.y) < 2) : null;

  // E : prendre la fiche qui clignote, ou la brancher au bon numéro
  function interagir(e) {
    const p = devant(e);
    if (!p || e.fini || e.perdu) return;
    e.geste = 0.45;
    if (!e.main) {
      const a = e.actifs.find((a) => a.de === p.n);
      if (a) {
        e.main = a;
        dire(e, 'prend', a);
      } else dire(e, 'rien', e.fils.some((f) => f.de === p.n || f.vers === p.n) ? 'occupe' : 'vide');
      return;
    }
    const a = e.main;
    if (p.n === a.de) {
      e.main = null;
      dire(e, 'repose');
      return;
    }
    if (p.n !== a.vers) {
      dire(e, 'faux', p.n);
      return;
    }
    e.main = null;
    e.actifs = e.actifs.filter((x) => x !== a);
    e.fils.push({ de: a.de, vers: a.vers, k: a.k, appel: a });
    if (a === e.final) {
      e.fini = e.t;
      dire(e, 'fini');
    } else {
      e.faits++;
      dire(e, 'branche', a);
    }
  }

  // tenu : { gauche, droite, saut, bas } (saut et bas sont consommés : un appui = un saut)
  function pas(e, tenu, dt) {
    e.t += dt;
    if (e.fini || e.perdu) return;
    e.peur = Math.max(0, e.peur - dt);
    e.geste = Math.max(0, e.geste - dt);
    e.lache = Math.max(0, e.lache - dt);
    const dx = e.peur ? 0 : (tenu.droite ? 1 : 0) - (tenu.gauche ? 1 : 0);
    if (dx) e.sens = dx;
    e.boost = Math.max(0, e.boost - dt);
    e.vx = e.peur ? e.vx * 0.92 : dx * (e.boost > 0 ? 245 : 140); // ⚡ le boost : 7 s pour courir beaucoup plus vite
    if (tenu.saut && e.sol && !e.peur) {
      e.vy = -405;
      e.sol = false;
      tenu.saut = false;
      dire(e, 'saut');
    }
    if (tenu.bas && e.sol && e.y < 330) {
      e.lache = 0.2;
      e.sol = false;
      e.y += 2;
      tenu.bas = false;
    }
    e.vy += 950 * dt;
    const avant = e.y;
    e.x = Math.max(24, Math.min(626, e.x + e.vx * dt));
    e.y += e.vy * dt;
    e.sol = false;
    for (const p of PLATEAUX)
      if (
        e.vy >= 0 &&
        e.x > p.a &&
        e.x < p.b &&
        avant <= p.y + 0.5 &&
        e.y >= p.y &&
        !(e.lache && p.y < 330)
      ) {
        e.y = p.y;
        e.vy = 0;
        e.sol = true;
      }
    // les appels arrivent un par un (2 à la fois au maximum) ; s'ils attendent trop, ils raccrochent
    e.prochain -= dt;
    if (e.file.length && e.prochain <= 0 && e.actifs.length < e.N.max) {
      const a = e.file.shift(),
        prise = (n) =>
          e.actifs.some((x) => x.de === n || x.vers === n) || e.fils.some((f) => f.de === n || f.vers === n);
      if (e.niveau > 0 && prise(a.de)) {
        const libres = PRISES.slice(0, 30)
          .map((p) => p.n)
          .filter((n) => n !== a.vers && !prise(n));
        if (libres.length) a.de = libres[Math.floor(hasard(e) * libres.length)];
      } // une prise ne sonne jamais deux fois en même temps
      appeler(e, a);
      e.prochain = e.N.toutes;
    }
    if (e.niveau > 0 && !e.file.length && !e.actifs.length) {
      e.fini = e.t;
      dire(e, 'fini');
      return;
    } // niveau bonus : tous les appels sont passés
    if (!e.file.length && !e.actifs.length && !e.final) {
      e.final = { de: FINAL[0], vers: FINAL[1], qui: FINAL[2], txt: FINAL[3], k: '#7fd6ff' };
      e.actifs.push(e.final);
      dire(e, 'final');
      // (idée de Sica, 24/12) pendant l'appel de Camille, une scie roule sur chacune des 3 étagères : il faut sauter par-dessus
      e.scies = SOLS.map((sol, i) => ({
        sol,
        x: i % 2 ? 560 : 150,
        v: (i % 2 ? -1 : 1) * (e.facile ? 55 : 80) * (1 + i * 0.15),
        a: PLATEAUX[i ? 3 - i : 0].a + 14,
        b: PLATEAUX[i ? 3 - i : 0].b - 14,
      }));
    }
    for (const a of [...e.actifs]) {
      if (a === e.final) continue;
      a.reste -= dt;
      if (a.reste <= 0) {
        e.actifs = e.actifs.filter((x) => x !== a);
        e.perdus++;
        if (e.main === a) e.main = null;
        dire(e, 'raccroche', a);
        if (e.perdus >= e.N.sature) {
          e.perdu = true;
          dire(e, 'sature');
          return;
        }
      }
    }
    // les parasites du Silence : ils marchent vers un bout de fil branché et le rongent
    e.prochainPar -= dt;
    const vises = new Set(e.parasites.map((p) => p.fil)),
      libres = e.fils.filter((f) => f.appel !== e.final && !vises.has(f));
    if (e.prochainPar <= 0 && libres.length && e.parasites.length < (e.facile ? 1 : e.niveau > 1 ? 3 : 2)) {
      const f = libres[Math.floor(hasard(e) * libres.length)],
        bout = prise(hasard(e) < 0.5 ? f.de : f.vers);
      e.parasites.push({
        fil: f,
        cible: bout,
        x: bout.x > 380 ? 118 : 618,
        sol: bout.sol,
        ronge: 0,
        ko: 0,
        ph: hasard(e) * 9,
      });
      e.prochainPar = e.facile ? 13 : 9;
      dire(e, 'parasite');
    }
    for (const p of e.parasites) {
      if (p.ko) {
        p.ko += dt;
        continue;
      }
      if (!e.fils.includes(p.fil)) {
        p.ko = 0.01;
        continue;
      }
      const d = p.cible.x - p.x;
      if (Math.abs(d) > 2) p.x += Math.sign(d) * Math.min(Math.abs(d), 30 * e.lent * dt);
      else if ((p.ronge += dt) > 3) {
        // le fil est coupé : l'appel recommence
        e.fils = e.fils.filter((f) => f !== p.fil);
        e.coupes++;
        e.faits--;
        p.ko = 0.01;
        appeler(e, p.fil.appel, e.facile ? 30 : 22);
        dire(e, 'ronge', p.fil.appel);
      }
      // sauter dessus l'écrase ; le toucher de côté fait peur à Octet (et il lâche sa fiche)
      if (!p.ko && Math.abs(p.x - e.x) < 14 && Math.abs(p.sol - e.y) < 18) {
        if (e.vy > 0 && e.y < p.sol - 4) {
          p.ko = 0.01;
          e.vy = -260;
          e.ecrases++;
          dire(e, 'ecrase');
        } else if (!e.peur && Math.abs(p.sol - e.y) < 4) {
          e.peur = 0.7;
          e.vx = (e.x < p.x ? -1 : 1) * 180;
          if (e.main) {
            e.main = null;
            dire(e, 'lache');
          } else dire(e, 'bzz');
        }
      }
    }
    e.parasites = e.parasites.filter((p) => !p.ko || p.ko < 0.5);
    for (const z of e.scies) {
      // les scies : elles font l'aller-retour ; les toucher fait peur à Octet (il lâche la fiche)
      z.x += z.v * dt;
      if (z.x < z.a || z.x > z.b) {
        z.v = -z.v;
        z.x = Math.max(z.a, Math.min(z.b, z.x));
      }
      if (!e.peur && Math.abs(z.x - e.x) < 15 && e.y > z.sol - 18 && e.y <= z.sol + 1) {
        e.peur = 0.8;
        e.vx = (e.x < z.x ? -1 : 1) * 200;
        e.vy = -200;
        e.sol = false;
        if (e.main) {
          e.main = null;
          dire(e, 'lache');
        } else dire(e, 'scie');
      }
    }
    // ⚡ le boost apparaît de temps en temps devant une prise ; Octet le ramasse en passant dessus (sur la bonne étagère)
    if (e.bonus) {
      e.bonus.vie -= dt;
      if (e.bonus.vie <= 0) e.bonus = null;
      else if (Math.abs(e.bonus.x - e.x) < 16 && Math.abs(e.bonus.sol - e.y) < 4) {
        e.bonus = null;
        e.boost = 7;
        dire(e, 'boost');
      }
    } else if ((e.prochainBonus -= dt) <= 0) {
      const p = PRISES[Math.floor(hasard(e) * 30)];
      e.bonus = { x: p.x, sol: p.sol, vie: 9 };
      e.prochainBonus = e.facile ? 16 : 20;
      dire(e, 'bonus');
    }
  }

  // ⭐ arriver au bout · aucun appel perdu · aucun fil rongé
  // (niveaux bonus : « aucun appel perdu » devient « 1 appel perdu sur 10 au plus »)
  const etoiles = (e) =>
    !e.fini
      ? 0
      : 1 + (e.perdus <= (e.niveau ? Math.floor(e.total / 10) : 0) ? 1 : 0) + (e.coupes === 0 ? 1 : 0);
  return {
    W,
    H,
    SOLS,
    PRISES,
    SERVEUR,
    PLATEAUX,
    ANNUAIRE,
    APPELS,
    NIVEAUX,
    prise,
    devant,
    nouvelEtat,
    interagir,
    pas,
    etoiles,
  };
})();
if (typeof module !== 'undefined') module.exports = Tableau;
