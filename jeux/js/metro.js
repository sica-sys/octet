// Monde 4 : l'écran, les touches et les sons. Les règles sont dans metro-regles.js.
(() => {
  const $ = (id) => document.getElementById(id),
    toile = $('jeu'),
    c = toile.getContext('2d', { alpha: false }),
    M = Metro,
    L = 1280,
    H = 720,
    PAS = 1 / 60,
    TAU = Math.PI * 2,
    ENCRE = '#26262b',
    PAPIER = '#f4eddc';
  const pointe = location.hash === '#pointe'; // Heure de pointe : le bonus de l'Atelier (tenir 60 s)
  let niveau = 0,
    peint = -1,
    s = M.creer(0),
    etat = 'accueil',
    fond,
    ech = 0,
    horloge = 0,
    tenues = {},
    eclats = [],
    mots = [],
    finBulle = 0,
    secousse = 0;
  const R = (d, x, y, w, h, r, coul) => {
      d.fillStyle = coul;
      d.beginPath();
      d.roundRect(x, y, w, h, r);
      d.fill();
    },
    O = (d, x, y, r, coul) => {
      d.fillStyle = coul;
      d.beginPath();
      d.arc(x, y, r, 0, TAU);
      d.fill();
    };
  const cle = (n) => (n ? 'octet-metro-' + (n + 1) : 'octet-metro'),
    lire = (n = niveau) => {
      try {
        return +localStorage[cle(n)] || 0;
      } catch {
        return 0;
      }
    },
    garder = (v) => {
      try {
        localStorage[cle(niveau)] = v;
      } catch {}
    };
  const ouvertes = () => {
      try {
        return Math.max(1, +localStorage['octet-metro-lignes'] || 1);
      } catch {
        return 1;
      }
    },
    debloquer = (n) => {
      try {
        if (n > ouvertes()) localStorage['octet-metro-lignes'] = n;
      } catch {}
    };
  const temps = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

  // ---------- Sons fabriqués par le navigateur
  let a;
  const muet = () => window.Sons?.estMuet?.(); // le bouton 🔊 commun (sons.js) décide
  function note(f1, f2, duree, type, vol, retard = 0) {
    if (!a || muet()) return;
    const o = a.createOscillator(),
      g = a.createGain(),
      q = a.currentTime + retard;
    o.type = type;
    o.frequency.setValueAtTime(f1, q);
    o.frequency.exponentialRampToValueAtTime(f2, q + duree);
    g.gain.setValueAtTime(vol, q);
    g.gain.exponentialRampToValueAtTime(0.0001, q + duree);
    o.connect(g).connect(a.destination);
    o.start(q);
    o.stop(q + duree);
  }
  const SONS = {
    aiguillage: () => {
      note(1400, 300, 0.05, 'square', 0.12);
      note(500, 200, 0.08, 'square', 0.1, 0.05);
    },
    disquette: () => [880, 1175, 1568].forEach((f, j) => note(f, f, 0.14, 'triangle', 0.2, j * 0.06)),
    ouvert: () => [523, 659, 784, 1047].forEach((f, j) => note(f, f, 0.3, 'triangle', 0.2, j * 0.1)),
    crash: () => {
      note(220, 30, 0.6, 'sawtooth', 0.28);
      note(1800, 90, 0.35, 'square', 0.1);
    },
    touche: () => note(330, 60, 0.5, 'square', 0.2),
    depart: () => {
      note(659, 659, 0.25, 'sine', 0.14);
      note(523, 523, 0.35, 'sine', 0.14, 0.28);
    },
    fin: () =>
      s.fin === 'gagne'
        ? [523, 659, 784, 1047, 1319].forEach((f, j) => note(f, f, 0.35, 'triangle', 0.22, j * 0.12))
        : note(300, 40, 1, 'sawtooth', 0.22),
  };

  // ---------- Le plan, peint une seule fois sur du papier
  function peindre() {
    fond = document.createElement('canvas');
    fond.width = toile.width;
    fond.height = toile.height;
    const d = fond.getContext('2d');
    d.scale(ech, ech);
    d.fillStyle = PAPIER;
    d.fillRect(0, 0, L, H);
    let g = 7;
    const r = () => (g = (g * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 900; k++) {
      d.fillStyle = r() < 0.5 ? 'rgba(120,100,60,.05)' : 'rgba(255,255,255,.35)';
      d.fillRect(r() * L, r() * H, 2 + r() * 3, 1.5);
    } // grain du papier
    d.strokeStyle = 'rgba(38,38,43,.06)';
    d.lineWidth = 1;
    for (let x = 0; x < L; x += 40) {
      d.beginPath();
      d.moveTo(x, 0);
      d.lineTo(x, H);
      d.stroke();
    }
    for (let y = 0; y < H; y += 40) {
      d.beginPath();
      d.moveTo(0, y);
      d.lineTo(L, y);
      d.stroke();
    }
    for (const [x, y, w, h] of [
      [60, 470, 250, 70],
      [990, 250, 200, 60],
      [470, 250, 120, 90],
    ])
      R(d, x, y, w, h, 30, 'rgba(126,191,120,.16)'); // jardins
    const sy = M.NV.seine - 515;
    if (M.NV.seine) {
      d.save();
      d.translate(0, sy);
      d.fillStyle = '#cfe3ee';
      d.beginPath();
      d.moveTo(-10, 500);
      d.bezierCurveTo(260, 450, 420, 560, 640, 515);
      d.bezierCurveTo(860, 470, 1000, 545, 1290, 492);
      d.lineTo(1290, 532);
      d.bezierCurveTo(1000, 585, 860, 510, 640, 555);
      d.bezierCurveTo(420, 600, 260, 490, -10, 540);
      d.fill();
      d.fillStyle = '#7aa5bd';
      d.font = 'italic 17px Georgia, serif';
      d.textAlign = 'left';
      d.fillText('La Seine', 1010, 525);
      d.restore();
    }
    d.lineCap = 'round';
    d.lineJoin = 'round';
    for (const [coul, l] of M.LIGNES) {
      const pts = l.map((i) => M.N[i]);
      for (const [w, k] of [
        [24, PAPIER],
        [15, coul],
      ]) {
        d.strokeStyle = k;
        d.lineWidth = w;
        d.beginPath();
        pts.forEach((p, i) => (i ? d.lineTo(p.x, p.y) : d.moveTo(p.x, p.y)));
        d.stroke();
      }
    }
    const aig = new Set(Object.values(M.AIG).map((g) => g.n));
    M.N.forEach((n, i) => {
      if (aig.has(i) || !n.v.length) return;
      const grand = n.v.length > 2;
      if (grand) {
        R(d, n.x - 15, n.y - 15, 30, 30, 15, ENCRE);
        R(d, n.x - 10, n.y - 10, 20, 20, 10, '#fff');
      } else {
        O(d, n.x, n.y, 12, ENCRE);
        O(d, n.x, n.y, 7.5, '#fff');
      }
    });
    d.font = 'bold 17px "Atkinson Hyperlegible", "Noto Sans", sans-serif';
    d.lineWidth = 5;
    d.strokeStyle = PAPIER;
    M.N.forEach((n, i) => {
      if (!aig.has(i) && n.v.length) nom(d, i);
    });
  }
  function nom(d, i) {
    const n = M.N[i],
      aig = Object.values(M.AIG).some((g) => g.n === i),
      vers = n.v.map((m) => M.dir(i, m)),
      libre = (x, y) => !vers.some(([a, b]) => a * x + b * y > 0.5);
    const [x, y, al] = aig
      ? [n.x + 24, n.y - 24, 'left']
      : libre(0, -1)
        ? [n.x, n.y - 26, 'center']
        : libre(0, 1)
          ? [n.x, n.y + 40, 'center']
          : n.x > 1000
            ? [n.x - 20, n.y - 22, 'right']
            : [n.x + 18, n.y - 20, 'left'];
    const t = n.nom;
    d.font = (M.NV.C > 6 ? 'bold 15px' : 'bold 17px') + ' "Atkinson Hyperlegible", "Noto Sans", sans-serif';
    d.lineWidth = 5;
    d.strokeStyle = PAPIER;
    d.lineJoin = 'round';
    d.textAlign = al;
    d.strokeText(t, x, y);
    d.fillStyle = ENCRE;
    d.fillText(t, x, y);
  }
  // Un aiguillage : la voie choisie est tracée en plein, l'autre s'arrête net. La lettre à taper est à côté.
  function aiguillage(k, g, t) {
    const n = M.N[g.n],
      bout = (m) => {
        const [ux, uy] = M.dir(g.n, m);
        return [n.x + ux * 38, n.y + uy * 38];
      },
      coul = (p, q) => M.E.find((e) => (e.a === p && e.b === q) || (e.a === q && e.b === p)).coul;
    O(c, n.x, n.y, 40, PAPIER);
    c.lineCap = 'round';
    const [tx, ty] = bout(g.tronc),
      choisi = g.br[s.aig[k]],
      autre = g.br[1 - s.aig[k]],
      [bx, by] = bout(choisi),
      [ax, ay] = bout(autre);
    c.strokeStyle = coul(g.n, autre);
    c.globalAlpha = 0.35;
    c.lineWidth = 15;
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(n.x + (ax - n.x) * 0.55, n.y + (ay - n.y) * 0.55);
    c.stroke();
    c.globalAlpha = 1;
    c.strokeStyle = ENCRE;
    c.lineWidth = 21;
    c.beginPath();
    c.moveTo(tx, ty);
    c.quadraticCurveTo(n.x, n.y, bx, by);
    c.stroke();
    c.strokeStyle = coul(g.n, choisi);
    c.lineWidth = 13;
    c.stroke();
    const [ux, uy] = M.dir(g.n, choisi),
      f = ((horloge * 60) % 30) / 30;
    O(c, n.x + (bx - n.x) * f * 0.9, n.y + (by - n.y) * f * 0.9, 3.5, '#fff'); // une petite flèche qui file vers la voie choisie
    {
      const [vx, vy] = M.dir(g.tronc, g.n),
        droit = vx * ux + vy * uy > 0.7,
        px = n.x + ux * 30,
        py = n.y + uy * 30;
      c.save();
      c.translate(px, py);
      c.rotate(Math.atan2(uy, ux));
      c.fillStyle = droit ? ENCRE : '#e4463a';
      c.strokeStyle = '#fff';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(9, 0);
      c.lineTo(-5, -8);
      c.lineTo(-5, 8);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    } // la flèche : noire tout droit, rouge si on tourne
    nom(c, g.n);
    const lx = n.x - 40,
      ly = n.y - 38,
      pouls = s.flash?.[k] > horloge ? 1.25 : 1;
    c.save();
    c.translate(lx, ly);
    c.scale(pouls, pouls);
    if (k === dernier) {
      c.strokeStyle = '#e4463a';
      c.lineWidth = 3.5;
      c.beginPath();
      c.arc(0, 0, 25, 0, TAU);
      c.stroke();
    }
    O(c, 0, 0, 20, ENCRE);
    O(c, 0, 0, 16, '#f0b429');
    c.fillStyle = ENCRE;
    c.font = 'bold 22px "Atkinson Hyperlegible", sans-serif';
    c.textAlign = 'center';
    c.fillText(k.toUpperCase(), 0, 8);
    c.restore();
  }
  function disquette(x, y, t, i) {
    const Y = y + Math.sin(t * 2.6 + i) * 4,
      w = Math.abs(Math.cos(t * 2 + i)) * 0.7 + 0.3;
    c.globalAlpha = 0.28;
    O(c, x, Y, 26, '#ff5fa2');
    c.globalAlpha = 1;
    c.save();
    c.translate(x, Y);
    c.scale(w, 1);
    R(c, -13, -13, 26, 26, 4, '#40163a');
    R(c, -11, -11, 22, 22, 3, '#ff5fa2');
    c.fillStyle = '#e8eef2';
    c.fillRect(-6, -11, 12, 7);
    R(c, -7, 0, 14, 10, 1, '#fffbe9');
    c.restore();
  }
  function rame(r, t) {
    const v = M.voitures(r),
      danger = s.choc <= 0 && Math.hypot(v[0][0] - pos[0], v[0][1] - pos[1]) < 170,
      coul = couleurVoie(r.a, r.b);
    for (let k = v.length - 1; k >= 0; k--) {
      const [x, y] = v[k],
        [px, py] = k
          ? v[k - 1]
          : r.trace.at(-4)
            ? [x + (x - r.trace.at(-4)[0]), y + (y - r.trace.at(-4)[1])]
            : [x + 1, y],
        ang = Math.atan2(py - y, px - x);
      c.save();
      c.translate(x, y);
      c.rotate(ang);
      if (!k) {
        c.globalAlpha = 0.4;
        c.fillStyle = '#fff2a8';
        c.beginPath();
        c.moveTo(18, -9);
        c.lineTo(90, -30);
        c.lineTo(90, 30);
        c.lineTo(18, 9);
        c.fill();
        c.globalAlpha = 1;
      } // le phare éclaire devant
      R(c, -17, -12, 34, 24, 7, ENCRE);
      R(c, -14, -9, 28, 18, 5, coul);
      c.fillStyle = '#a9c4d6';
      for (const X of [-10, -2, 6]) c.fillRect(X, -6, 5, 12);
      if (!k) {
        R(c, 12, -10, 7, 20, 3, ENCRE);
        for (const Y of [-6, 6]) {
          c.globalAlpha = 0.35;
          O(c, 24, Y, 9, '#ff5252');
          c.globalAlpha = 1;
          O(c, 17, Y, 3.2, '#ff6b5e');
        }
      }
      c.restore();
    }
    if (danger) {
      const [x, y] = v[0];
      c.font = 'bold 24px sans-serif';
      c.textAlign = 'center';
      c.lineWidth = 5;
      c.strokeStyle = PAPIER;
      c.strokeText('!', x, y - 22);
      c.fillStyle = '#e4463a';
      c.fillText('!', x, y - 22);
    }
  }
  let pos = [0, 0],
    sens = 1;
  // (26/12, fiche de Sica) vrais sons de sons/ (klaxon, boîte à musique) et animation « ground slam » quand deux rames se percutent
  function fichier(nom, x, y) {
    if (muet()) return;
    const jouer = (n) => {
      const f = new Audio('../sons/' + n + '.ogg');
      f.volume = 0.55;
      f.play().catch(() => {});
    };
    if (nom === 'klaxon') jouer('klaxon');
    if (nom === 'crash') window.Effets?.jouer('choc', x, y, 1.4, { vitesse: 1.3 });
    if (nom === 'fin') jouer(s.fin === 'gagne' ? 'boite-musique' : 'perdu');
  }
  function rendu() {
    if (ech !== toile.width / L || peint !== niveau) {
      ech = toile.width / L;
      peint = niveau;
      M.charger(niveau);
      peindre();
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(fond, 0, 0);
    c.setTransform(
      ech,
      0,
      0,
      ech,
      (Math.random() - 0.5) * secousse * ech,
      (Math.random() - 0.5) * secousse * ech,
    );
    for (const k in M.AIG) aiguillage(k, M.AIG[k], horloge);
    const sor = M.N[M.SORTIE];
    if (s.pris === M.BUT) {
      for (let k = 0; k < 2; k++) {
        const u = (horloge * 0.8 + k / 2) % 1;
        c.globalAlpha = 1 - u;
        c.strokeStyle = '#2f9e6e';
        c.lineWidth = 5;
        c.beginPath();
        c.arc(sor.x, sor.y, 16 + u * 46, 0, TAU);
        c.stroke();
      }
      c.globalAlpha = 1;
      O(c, sor.x, sor.y, 15, '#2f9e6e');
      O(c, sor.x, sor.y, 8, '#fff');
    }
    s.disq.forEach((q, i) => {
      if (!q.pris) disquette(q.x, q.y, horloge, i);
    });
    for (const r of s.rames) rame(r, horloge);
    window.Effets?.dessiner(c);
    pos = M.position(s);
    const d = M.dir(s.o.a, s.o.b);
    if (s.o.bouge && Math.abs(d[0]) > 0.5) sens = d[0] > 0 ? 1 : -1;
    if (etat !== 'accueil' && (s.choc <= 0 || horloge % 0.2 < 0.12)) {
      c.globalAlpha = 0.25;
      c.fillStyle = ENCRE;
      c.beginPath();
      c.ellipse(pos[0], pos[1] + 6, 20, 6, 0, 0, TAU);
      c.fill();
      c.globalAlpha = 1;
      Dessin.octet(c, {
        x: pos[0],
        y: pos[1] + 8,
        sens,
        nom: s.o.bouge ? 'marche' : 'repos',
        t: horloge,
        sx: 0.9,
        sy: 0.9,
      });
    }
    for (const q of eclats) {
      c.globalAlpha = Math.min(1, q.vie * 2.5);
      R(c, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2, 2, q.coul);
    }
    c.textAlign = 'center';
    c.font = 'bold 26px "Atkinson Hyperlegible", sans-serif';
    for (const q of mots) {
      c.globalAlpha = Math.min(1, q.vie * 2);
      c.lineWidth = 6;
      c.strokeStyle = PAPIER;
      c.strokeText(q.m, q.x, q.y);
      c.fillStyle = q.coul;
      c.fillText(q.m, q.x, q.y);
    }
    c.globalAlpha = 1;
  }

  // ---------- Réactions aux événements des règles
  const gerbe = (x, y, l, n = 22) => {
    for (let k = 0; k < n; k++) {
      const b = Math.random() * TAU,
        f = 60 + Math.random() * 260;
      eclats.push({
        x,
        y,
        vx: Math.cos(b) * f,
        vy: Math.sin(b) * f,
        r: 2.5 + Math.random() * 4,
        vie: 0.4 + Math.random() * 0.5,
        coul: l[k % l.length],
      });
    }
  };
  const dire = (x, y, m, coul) => mots.push({ x, y, m, coul, vie: 1.3 }),
    bulle = (m, sec = 4) => {
      $('bulle').textContent = m;
      $('bulle').hidden = false;
      finBulle = horloge + sec;
    };
  const REACTIONS = {
    aiguillage: (k) => {
      (s.flash ||= {})[k] = horloge + 0.15;
      dernier = k;
    },
    disquette: (x, y) => {
      gerbe(x, y, ['#ff5fa2', '#fffbe9', '#f0b429'], 16);
      dire(x, y - 26, s.pris + '/' + M.BUT, '#c2185b');
    },
    ouvert: () => bulle('Toutes les disquettes ! La sortie du Serveur est ouverte : files-y.', 5),
    crash: (x, y) => {
      secousse = 14;
      gerbe(x, y, ['#f0b429', '#e4463a', ENCRE, '#fff'], 40);
      dire(x, y - 30, 'BOUM !', '#e4463a');
      if (s.arretees <= 2) bulle('Deux rames arrêtées ! Elles reviendront du Dépôt plus tard.', 4.5);
    },
    touche: (x, y) => {
      secousse = 10;
      gerbe(x, y, ['#5ffbee', ENCRE], 20);
      bulle(s.vies ? 'Aïe ! Retour au Port 3615.' : 'Plus de vies…', 2.5);
    },
    depart: () => {
      const n = M.N[M.DEPOT];
      dire(n.x, n.y - 40, 'Une rame sort du Dépôt', '#2b6cb8');
    },
    fin: () =>
      setTimeout(() => {
        if (s.fin && etat === 'jeu') ecran('fin');
      }, 900),
  };
  function avancer(dt) {
    M.pas(s, tenues, dt);
    horloge += dt;
    for (const [nom, ...arg] of s.ev.splice(0)) {
      SONS[nom]?.();
      REACTIONS[nom]?.(...arg);
      fichier(nom, ...arg);
    }
    window.Effets?.avancer(dt);
    for (const q of eclats) {
      q.vie -= dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vx *= 0.96;
      q.vy *= 0.96;
    }
    for (const q of mots) {
      q.vie -= dt;
      q.y -= 30 * dt;
    }
    eclats = eclats.filter((q) => q.vie > 0);
    mots = mots.filter((q) => q.vie > 0);
    secousse = secousse < 0.5 ? 0 : secousse * 0.87;
    if (horloge > finBulle) $('bulle').hidden = true;
  }
  const vus = {},
    poser = (id, v) => {
      if (vus[id] !== v) {
        vus[id] = v;
        $(id).textContent = v;
      }
    };
  // le panneau de quai (maquette Métro v2) : prochaine rame, où vont les rames, ce que fait chaque aiguillage
  const couleurVoie = (a, b) =>
    (M.E.find((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a)) || {}).coul || '#4a4f63';
  const nomDe = (i) => M.N[i]?.nom || '';
  let dernier = null;
  function quai() {
    if (etat === 'accueil') return;
    const libre = s.rames.length + s.attente.length < (pointe ? M.POINTE.max : M.NV.max),
      att = s.attente.length ? Math.min(...s.attente) : libre ? s.renfort : null;
    poser('q-prochaine', att === null ? 'aucune' : att <= s.t ? 'voie occupée' : `${Math.ceil(att - s.t)} s`);
    const rames = s.rames
      .slice(0, 3)
      .map((r) => `${couleurVoie(r.a, r.b)}|${nomDe(r.b) || nomDe(r.a)}`)
      .join(',');
    if (vus['q-rames'] !== rames) {
      vus['q-rames'] = rames;
      $('q-rames').replaceChildren(
        ...s.rames.slice(0, 3).map((r) => {
          const li = document.createElement('li'),
            i = document.createElement('i');
          i.style.background = couleurVoie(r.a, r.b);
          li.append(i, `Rame → ${nomDe(r.b) || nomDe(r.a) || 'en ligne'}`);
          return li;
        }),
      );
    }
    const aigs = Object.keys(M.AIG).map((k) => {
        const g = M.AIG[k],
          ch = g.br[s.aig[k]],
          [ax, ay] = M.dir(g.tronc, g.n),
          [bx, by] = M.dir(g.n, ch);
        return [k, nomDe(g.n), ax * bx + ay * by > 0.7, nomDe(ch)];
      }),
      cleA = JSON.stringify([aigs, dernier]);
    if (vus['q-aig'] !== cleA) {
      vus['q-aig'] = cleA;
      $('q-aig').replaceChildren(
        ...aigs.map(([k, n, droit, vers]) => {
          const d = document.createElement('div'),
            b = document.createElement('b'),
            t = document.createElement('span'),
            f = document.createElement('strong');
          d.className = k === dernier ? 'change' : '';
          b.textContent = k.toUpperCase();
          f.textContent = droit ? 'tout droit' : 'tourne';
          if (!droit) f.className = 'tourne';
          t.append(`${n ? n + ' : ' : ''}`, f, vers ? ` → ${vers}` : '');
          d.append(b, t);
          return d;
        }),
      );
    }
    if (pointe) {
      poser('q-titre-plan', 'Heure de pointe');
      poser('q-plan1', `Rames en ligne : ${s.rames.length} / ${M.POINTE.max}`);
      poser('q-plan2', `Encore ${Math.max(0, Math.ceil(M.POINTE.duree - s.t))} s à tenir`);
    } else {
      poser('q-plan1', `Disquettes restantes : ${M.BUT - s.pris}`);
      poser('q-plan2', s.pris === M.BUT ? 'Serveur : ouvert ✔' : 'Serveur : fermé 🔒');
    }
  }
  const infos = () => {
    quai();
    poser('disq', pointe ? temps(Math.max(0, M.POINTE.duree - s.t)) : `${s.pris}/${M.BUT}`);
    poser('vies', '●'.repeat(s.vies) + '○'.repeat(Math.max(0, 3 - s.vies)));
    poser('arretees', String(s.arretees));
    poser('chrono', temps(s.t));
  };

  // ---------- Écrans
  function ecran(nom) {
    etat = nom;
    for (const k of ['accueil', 'pause', 'fin']) $(k).hidden = k !== nom;
    $('haut').hidden = $('aide').hidden = $('quai').hidden = nom === 'accueil';
    document.body.classList.toggle('en-jeu', nom !== 'accueil');
    taille();
    if (nom !== 'jeu') $('bulle').hidden = true;
    tenues = {};
    if (nom === 'fin') {
      const ok = s.fin === 'gagne',
        avant = lire(),
        bat = ok && (!avant || s.t < avant);
      if (bat) garder(s.t);
      const der = niveau === M.NIVEAUX.length - 1;
      if (ok) debloquer(niveau + 2);
      $('suivant').hidden = !ok || der || !!Aventure.actif();
      const et = !ok
        ? 0
        : pointe
          ? 1 + (s.vies >= 3) + (s.arretees >= 3)
          : 1 + (s.vies >= 3) + (s.arretees >= 2);
      if (ok) Progres.garder(pointe ? 'pointe' : 'metro', et); // ⭐ fini · sans perdre de vie · 2 rames arrêtées (3 en heure de pointe)
      $('nom-ligne').textContent = `MONDE 4 · LIGNE ${niveau + 1} : ${M.NV.nom.toUpperCase()}`;
      $('titre-fin').textContent = ok
        ? der
          ? 'Tout le réseau est à toi !'
          : `Ligne ${niveau + 1} réussie !`
        : 'Les rames ont gagné…';
      $('etoiles-fin').textContent = ok ? Progres.texte(et) : '';
      $('f-disq').textContent = `${s.pris}/${M.BUT}`;
      $('f-temps').textContent = temps(s.t);
      $('f-record').textContent = !ok ? 'temps' : bat ? 'nouveau record !' : 'record ' + temps(avant);
      $('f-arretees').textContent = s.arretees;
      $('f-vies').textContent = '●'.repeat(s.vies) + '○'.repeat(Math.max(0, 3 - s.vies));
      $('conseil').textContent = !ok
        ? 'Astuce : une rame envoyée à contresens finit toujours par en croiser une autre.'
        : et === 3
          ? 'Les 3 étoiles : bravo !'
          : s.vies < 3
            ? 'Pour une étoile de plus : finis sans perdre de vie.'
            : 'Pour une étoile de plus : fais se rentrer dedans 2 rames.';
      if (ok) Aventure.terminer(document.querySelector('#fin .carte-fin'), 'aventure.html');
      if (pointe) {
        $('nom-ligne').textContent = 'BONUS · HEURE DE POINTE';
        $('titre-fin').textContent = ok ? 'Tu as tenu 60 secondes !' : "L'heure de pointe a gagné…";
        $('suivant').hidden = true;
        $('f-disq').parentElement.hidden = true;
        $('f-record').textContent = 'tenu';
        $('conseil').textContent = !ok
          ? 'Astuce : envoie une rame à contresens avec un aiguillage, elle en arrêtera une autre.'
          : et === 3
            ? 'Les 3 étoiles : chef de gare !'
            : s.vies < 3
              ? 'Pour une étoile de plus : tiens sans perdre de vie.'
              : "Pour une étoile de plus : fais s'arrêter 3 rames.";
      }
      $('souvenir').textContent = pointe
        ? ok
          ? '« À 18 h, le métro de 1984 était plein à craquer. Camille attendait toujours la rame suivante. »'
          : ''
        : !ok
          ? ''
          : der
            ? "« Un jour, je dessinerai mon propre réseau, avec une station pour chaque personne que j'aime. — Camille »"
            : niveau === 0
              ? "« Le soir, je rentrais par la ligne jaune et je comptais les stations jusqu'au Serveur. — Camille »"
              : '';
    }
    if (nom === 'accueil') menuLignes();
    const b = document.querySelector(`#${nom} button`);
    if (b) b.focus();
  }
  function menuLignes() {
    const o = ouvertes();
    $('lignes').replaceChildren(
      ...M.NIVEAUX.map((nv, k) => {
        const b = document.createElement('button'),
          r = lire(k),
          coul = nv.lignes[k % nv.lignes.length][0];
        b.innerHTML = `<span></span><small></small>`;
        b.firstChild.textContent = `Ligne ${k + 1} · ${nv.nom}`;
        b.lastChild.textContent =
          k >= o
            ? "Réussis la ligne d'avant"
            : `${nv.disq.length} disquettes, ${Object.keys(nv.aig).length} aiguillages${r ? ' · record ' + temps(r) : ''}`;
        b.disabled = k >= o;
        b.className = 'trait';
        b.style.setProperty('--l', coul);
        if (!k) b.id = 'jouer';
        b.onclick = () => lancer(k);
        return b;
      }),
    );
  }
  function lancer(k = niveau) {
    niveau = k;
    if (!a) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) a = new C();
    }
    a?.resume();
    s = M.creer(niveau, Math.random, pointe);
    niveau = s.niveau;
    eclats = [];
    mots = [];
    secousse = 0;
    $('titre').textContent = pointe ? 'Bonus · Heure de pointe' : M.NV.nom;
    $('rond').textContent = pointe ? '⏳' : niveau + 1;
    $('rond').style.background = M.NV.lignes[niveau % M.NV.lignes.length][0];
    $('touches').replaceChildren(
      ...Object.keys(M.AIG).map((k) => {
        const e = document.createElement('kbd');
        e.textContent = k.toUpperCase();
        return e;
      }),
    );
    ecran('jeu');
    bulle(
      pointe
        ? 'Heure de pointe ! Tiens 60 secondes. Une rame de plus toutes les 10 s : fais-les se rentrer dedans.'
        : M.NV.intro,
      pointe ? 6 : 5,
    );
  }
  $('rejouer').onclick = () => lancer();
  $('recommencer').onclick = () => lancer();
  $('suivant').onclick = () => lancer(niveau + 1);
  $('reprendre').onclick = () => ecran('jeu');
  $('bouton-pause').onclick = () => {
    if (etat === 'jeu' && !s.fin) ecran('pause');
  };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const t = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (t === 's' && !e.repeat) window.Sons?.muet?.();
    if (t === 'Escape' && !e.repeat && !s.fin && (etat === 'jeu' || etat === 'pause'))
      return ecran(etat === 'jeu' ? 'pause' : 'jeu');
    if (etat !== 'jeu') return;
    if (M.FLECHES[t]) {
      tenues[t] = true;
      s.envie = t;
      e.preventDefault();
    } else if (!e.repeat && M.basculer(s, t)) e.preventDefault();
  });
  addEventListener('keyup', (e) => {
    delete tenues[e.key];
  });
  addEventListener('blur', () => {
    if (etat === 'jeu' && !s.fin) ecran('pause');
  });
  const taille = () => {
    const k = Math.min(1.5, Math.max(0.4, (toile.clientWidth / L) * devicePixelRatio));
    toile.width = Math.round(L * k);
    toile.height = Math.round(H * k);
  };
  addEventListener('resize', taille);
  if (pointe) {
    const i = document.querySelector('#haut .disquette');
    i.replaceWith('⏳ ');
    i.parentElement?.setAttribute?.('title', 'Temps à tenir');
    $('chrono').hidden = true;
  } // le compte à rebours remplace les disquettes
  taille();
  ecran('accueil');
  if (Aventure.actif()) {
    Aventure.habiller();
    lancer(0);
  } else if (pointe) lancer();
  let avant = performance.now(),
    reste = 0;
  function boucle(m) {
    reste += Math.min(0.1, (m - avant) / 1000);
    avant = m;
    while (reste >= PAS) {
      if (etat === 'jeu') avancer(PAS);
      else horloge += PAS;
      reste -= PAS;
    }
    rendu();
    infos();
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
  window.MetroTest = {
    etat: () => s,
    ecran: () => etat,
    avancer,
    accueil: () => ecran('accueil'),
    fin: () => ecran('fin'),
  };
})();
