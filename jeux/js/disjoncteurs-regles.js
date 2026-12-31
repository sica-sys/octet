// 🏢 Chapitre 2 · Les disjoncteurs : les RÈGLES seules (testables avec node).
// L'immeuble de Camille, vu en coupe, est éteint. Octet coupe un bit à la fois sur le tableau électrique :
//   C = la couleur (le court-circuit rouge disparaît… mais l'échelle colorée aussi)
//   V = la gravité (tout flotte, Octet vole)
//   B = le temps (l'ascenseur et l'aspirateur se figent)
// Il ramasse les 4 fusibles (un par étage, chacun rallume son étage) et rallume le Minitel de Camille au grenier.
// Repris de la maquette maquettes/immeuble/ (20/12/2026).
const Disjoncteurs = (() => {
  const W = 640,
    H = 360,
    G = 112,
    D = 560; // G et D : les murs de l'immeuble
  const SOLS = [342, 270, 198, 126]; // rez-de-chaussée, 1er, 2e, grenier
  const DALLES = [
    [G, D, 342],
    [G, 132, 270],
    [168, D, 270],
    [G, 512, 198],
    [G, 176, 126],
    [216, D, 126],
  ];
  // les 4 fusibles : [x, y, étage qu'il rallume]
  const FUSIBLES = [
    [236, 342, 0],
    [214, 270, 1],
    [430, 198, 2],
    [140, 126, 3],
  ];
  const RARE = [140, 150]; // la disquette rare : en l'air, au fond de la chambre (un détour)
  const ASPI = { a: 350, b: 496, y: 270, vitesse: 52 }; // l'aspirateur fait des allers-retours dans la cuisine
  const MINITEL = [504, 126]; // le Minitel de Camille, au grenier

  function nouvelEtat() {
    return {
      x: 470,
      y: 342,
      vx: 0,
      vy: 0,
      sens: -1,
      sol: true,
      bits: [true, true, true],
      t: 0,
      tm: 0,
      ph: 0,
      flot: 0,
      choc: 0,
      lum: [1, 0, 0, 0, 0, 0, 0, 0],
      fus: [false, false, false, false],
      rare: false,
      chocs: 0,
      aspi: { x: 420, sens: 1, ko: false },
      fini: 0,
      monte: false,
      manque: 0,
      bruit: [],
    };
  }
  const cabine = (e) => {
    const q = e.ph % 2;
    return 270 - 72 * (q < 1 ? q : 2 - q);
  }; // la cabine monte et descend entre le 1er et le 2e
  // un seul bit coupé à la fois : recouper le même le rebranche
  const couper = (e, k) => {
    if (e.fini) return;
    const rebrancher = !e.bits[k];
    e.bits = [true, true, true];
    if (!rebrancher) e.bits[k] = false;
    e.bruit.push(['bit', k]);
  };
  // la pièce où est Octet : 0 entrée, 1 boulangerie, 2 cuisine, 3 salon, 4 salle de bain, 5 chambre, 6 et 7 grenier
  const piece = (x, y) => {
    const et = y > 275 ? 0 : y > 203 ? 1 : y > 131 ? 2 : 3;
    return et * 2 + (x < 336 ? 1 : 0);
  };
  const etage = (y) => (y > 275 ? 0 : y > 203 ? 1 : y > 131 ? 2 : 3);

  function pas(e, tenu, dt) {
    e.t += dt;
    const [coul, grav, temps] = e.bits;
    if (temps) {
      e.tm += dt;
      e.ph += dt / 1.7;
    } else {
      const v = Math.round(e.ph);
      e.ph += Math.max(-dt * 2, Math.min(dt * 2, v - e.ph));
    } // temps figé : la cabine finit d'arriver à l'étage
    e.flot += ((grav ? 0 : 1) - e.flot) * Math.min(1, dt * 4);
    e.choc = Math.max(0, e.choc - dt);
    const dir = e.choc || e.fini ? 0 : (tenu.droite ? 1 : 0) - (tenu.gauche ? 1 : 0);
    if (dir) e.sens = dir;
    e.vx = e.choc ? e.vx : e.vx + (dir * 105 - e.vx) * Math.min(1, dt * 12);
    const dedans = e.x > 512,
      cab = cabine(e),
      ouvert =
        !temps && Math.abs(e.y - cab) < 14 && Math.abs(cab - Math.round((270 - cab) / 72) * -72 - 270) < 2,
      dansEtage = e.y > 130 && e.y < 275;
    let x = e.x + e.vx * dt;
    x = Math.max(G + 18, Math.min(D - 18, x));
    if (dansEtage && !ouvert) x = dedans ? Math.max(528, x) : Math.min(496, x); // la porte de l'ascenseur
    if (e.y > 275 && coul && Math.abs(x - 330) < 18) {
      const d = e.x < 330 ? -1 : 1;
      e.vx = d * 190;
      e.choc = 0.45;
      x = 330 + d * 19;
      e.chocs++;
      e.bruit.push(['court']);
    } // le court-circuit rouge
    e.x = x;
    const surEchelle = coul && Math.abs(e.x - 150) < 14 && e.y > 270 - 1 && e.y <= 342;
    e.monte = false; // l'échelle colorée n'existe qu'en couleur
    if (!grav) {
      const but = tenu.haut || tenu.saut ? -85 : tenu.bas ? 85 : -10;
      e.vy += (but - e.vy) * Math.min(1, dt * 5);
    } else if (surEchelle && (tenu.haut || tenu.bas || (!e.sol && e.y > 271))) {
      e.vy = tenu.haut ? -80 : tenu.bas ? 80 : 0;
      e.monte = true;
    } else {
      e.vy = Math.min(420, e.vy + 900 * dt);
      if ((tenu.saut || tenu.haut) && e.sol && !e.fini) {
        e.vy = -190;
        e.bruit.push(['saut']);
      }
    }
    let y = e.y + e.vy * dt;
    const avant = e.vy,
      etaitSol = e.sol;
    e.sol = false;
    const l = 9;
    for (const [a, b, sol] of [...DALLES, ...(coul && !tenu.bas ? [[132, 168, 270]] : [])])
      if (e.x + l > a && e.x - l < b && e.vy >= 0 && e.y <= sol + 0.5 && y >= sol) {
        y = sol;
        e.vy = 0;
        e.sol = true;
      }
    for (const [a, b, sol] of DALLES)
      if (e.x + l > a && e.x - l < b && e.vy < 0 && e.y - 44 >= sol + 6 && y - 44 < sol + 6) {
        y = sol + 50;
        e.vy = 0;
      }
    if (y < 108 + (grav ? 0 : 4) && e.vy < 0 && y < 106) {
      y = 106;
      e.vy = 0;
    }
    if (dansEtage && e.x > 512) {
      if (y >= cab - 3 && e.vy >= 0) {
        y = cab;
        e.vy = 0;
        e.sol = true;
      }
      if (y - 44 < cab - 62) {
        y = cab - 18;
        e.vy = 0;
      }
    }
    e.y = y;

    // l'aspirateur : il roule dans la cuisine (figé si le temps est coupé)
    const a = e.aspi;
    if (!a.ko && temps) {
      a.x += a.sens * ASPI.vitesse * dt;
      if (a.x > ASPI.b) {
        a.x = ASPI.b;
        a.sens = -1;
      }
      if (a.x < ASPI.a) {
        a.x = ASPI.a;
        a.sens = 1;
      }
    }
    if (!a.ko && etage(e.y) === 1 && Math.abs(e.x - a.x) < 20 && e.y > ASPI.y - 26) {
      if (!temps && !etaitSol && avant > 0) {
        a.ko = true;
        e.vy = -200;
        e.bruit.push(['debranche']);
      } // figé + on lui tombe dessus = débranché
      else if (!temps) {
        e.x = e.x < a.x ? a.x - 20 : a.x + 20;
        e.vx = 0;
      } // figé : c'est juste un obstacle
      else if (e.y > ASPI.y - 10 && !e.choc) {
        const d = e.x < a.x ? -1 : 1;
        e.vx = d * 200;
        e.vy = -150;
        e.choc = 0.5;
        e.chocs++;
        e.bruit.push(['aspire']);
      } // il roule : il nous repousse
    }

    // les fusibles : chacun rallume son étage
    FUSIBLES.forEach(([fx, fy, et], i) => {
      if (!e.fus[i] && Math.abs(e.x - fx) < 16 && e.y > fy - 40 && e.y <= fy + 2) {
        e.fus[i] = true;
        e.bruit.push(['fusible', i]);
        e.lum[et * 2] = e.lum[et * 2 + 1] = Math.max(e.lum[et * 2], 0.01);
      }
    });
    e.lum.forEach((v, i) => {
      if (v > 0 || i === 0) e.lum[i] = Math.min(1, v + dt * 2.5);
    });
    if (!e.rare && Math.abs(e.x - RARE[0]) < 16 && Math.abs(e.y - 30 - RARE[1]) < 10) {
      e.rare = true;
      e.bruit.push(['rare']);
    }

    // le Minitel de Camille : il faut les 4 fusibles
    if (!e.fini && e.y < 131 && e.x > 440) {
      const n = e.fus.filter(Boolean).length;
      if (n === 4) {
        e.fini = e.t;
        e.bits = [true, true, true];
        e.lum.fill(1);
        e.bruit.push(['gagne']);
      } else if (e.manque !== 4 - n) {
        e.manque = 4 - n;
        e.bruit.push(['manque', 4 - n]);
      }
    }
  }

  // 🤖 le robot : il résout l'immeuble tout seul (sert de test, et de démo avec #robot)
  // il renvoie les touches tenues et, parfois, le bit à couper
  function robot(e, m) {
    const t = {},
      va = (x, tol = 4) => {
        if (e.x < x - tol) t.droite = true;
        else if (e.x > x + tol) t.gauche = true;
        return Math.abs(e.x - x) <= tol;
      };
    const [coul, grav, temps] = e.bits,
      cab = cabine(e);
    let bit = null;
    switch (m.etape || 0) {
      case 0:
        if (coul) bit = 0;
        else m.etape = 1;
        break; // couper la couleur : plus de court-circuit
      case 1:
        if (va(236) && e.fus[0]) m.etape = 2;
        break; // le fusible de la boulangerie
      case 2:
        if (va(150, 2)) {
          if (!coul) bit = 0;
          else m.etape = 3;
        }
        break; // remettre la couleur : l'échelle revient
      case 3:
        va(150, 2);
        if (m.haut === undefined) m.haut = true;
        if (e.y < 268) m.haut = false;
        t.haut = m.haut;
        if (!m.haut && e.sol && e.y <= 270) m.etape = 4;
        break; // monter au 1er
      case 4:
        if (va(214) && e.fus[1]) m.etape = 5;
        break; // le fusible du salon
      case 5:
        if (va(320)) {
          if (temps) bit = 2;
          else m.etape = 6;
        }
        break; // figer le temps : l'aspirateur s'arrête
      case 6: {
        const a = e.aspi;
        if (a.ko) {
          m.etape = 7;
          break;
        } // lui sauter dessus
        if (!m.saute) {
          if (va(a.x - 30, 3) && e.sol) {
            m.saute = true;
            t.haut = t.droite = true;
          }
        } else {
          if (e.x < a.x - 2) t.droite = true;
          if (e.sol && !t.haut && e.vy === 0 && m.decolle) {
            m.saute = m.decolle = false;
          }
          if (!e.sol) m.decolle = true;
        }
        break;
      }
      case 7:
        m.saute = false;
        if (va(496, 3)) m.etape = 8;
        break; // devant l'ascenseur
      case 8:
        if (!temps && Math.abs(cab - 270) < 1) {
          t.droite = true;
          if (e.x > 530) m.etape = 9;
        } else if (!temps) bit = 2;
        else if (Math.abs(cab - 270) < 3) bit = 2;
        break; // entrer quand la cabine est là
      case 9:
        va(536, 2);
        if (!temps) bit = 2;
        else m.etape = 10;
        break; // dans la cabine : remettre le temps, ça monte
      case 10:
        va(536, 2);
        if (Math.abs(cab - 198) < 3) {
          bit = 2;
          m.etape = 11;
        }
        break; // en haut : figer
      case 11:
        if (va(430) && e.fus[2]) m.etape = 12;
        break; // le fusible de la salle de bain
      case 12:
        if (va(140, 2)) {
          if (e.sol) t.haut = true;
          if (e.rare) m.etape = 13;
        }
        break; // la disquette rare, au fond de la chambre
      case 13:
        if (va(196, 2)) {
          if (grav) bit = 1;
          else m.etape = 14;
        }
        break; // sous le trou : couper la gravité
      case 14:
        va(196, 2);
        t.haut = true;
        if (e.y < 112) m.etape = 15;
        break; // voler jusqu'au grenier
      case 15:
        t.haut = e.y > 110;
        if (va(140) && e.fus[3]) m.etape = 16;
        break; // le fusible du grenier
      case 16:
        t.haut = e.y > 110;
        va(520);
        break; // le Minitel de Camille
    }
    return { tenu: t, bit };
  }

  // ⭐ fini · disquette rare · aspirateur débranché
  const etoiles = (e) => (!e.fini ? 0 : 1 + (e.rare ? 1 : 0) + (e.aspi.ko ? 1 : 0));
  return {
    W,
    H,
    G,
    D,
    SOLS,
    DALLES,
    FUSIBLES,
    RARE,
    ASPI,
    MINITEL,
    nouvelEtat,
    cabine,
    couper,
    piece,
    etage,
    pas,
    etoiles,
    robot,
  };
})();
if (typeof module !== 'undefined') module.exports = Disjoncteurs;
