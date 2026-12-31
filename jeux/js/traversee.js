// 🌊 Chapitre 6 · La traversée : le dessin, les touches, les écrans. Les règles sont dans traversee-regles.js.
// Les dessins viennent de la maquette validée par Sica le 21/12 (artifact « Octet · La traversée »).
// Niveau 1 = le chapitre 6 de l'Aventure ; niveaux 2 et 3 = niveaux bonus, débloqués l'un après l'autre.
{
  const T = Traversee,
    cv = document.getElementById('jeu'),
    c = cv.getContext('2d'),
    $ = (id) => document.getElementById(id);
  const { W, H, SURF } = T;
  const CLES = ['traversee', 'traversee2', 'traversee3']; // les étoiles de chaque niveau (progres.js)
  let e,
    N,
    n = 0,
    cam = 0,
    etat = 'debut';
  const fond = (x) => T.fond(N, x);
  const tenu = {};

  // ── Octet (sprites du compagnon, palette Minitel) ──
  const OCT = { palette: OCTET.palettes.Minitel, anims: OCTET.anims };
  const images = new Map();
  const teinte = (h, f) =>
    [1, 3, 5].map((i) => {
      const v = parseInt(h.slice(i, i + 2), 16);
      return Math.round(v + ((f > 0 ? 255 : 0) - v) * Math.abs(f));
    });
  function image(m) {
    if (images.has(m)) return images.get(m);
    const [k, e, y, p] = OCT.palette,
      t = teinte,
      pal = [
        null,
        t(k, -0.8),
        t(k, 0.38),
        t(k, 0),
        t(k, -0.22),
        [255, 255, 255],
        t(e, 0),
        t(e, 0.14),
        t(y, 0),
        [255, 255, 255],
        [255, 127, 159],
        t(p, 0),
        t(p, -0.28),
        [223, 230, 234],
        [139, 152, 165],
      ];
    const cnv = document.createElement('canvas');
    cnv.width = cnv.height = 64;
    const x = cnv.getContext('2d'),
      d = x.createImageData(64, 64);
    for (let i = 0; i < 4096; i++) {
      const r = pal[parseInt(m.g[i], 16)];
      if (r) {
        d.data.set(r, i * 4);
        d.data[i * 4 + 3] = 255;
      }
    }
    x.putImageData(d, 0, 0);
    images.set(m, cnv);
    return cnv;
  }
  function octet(nom, t, x, y, miroir) {
    if (!OCT) {
      R(x - 10, y - 12, 20, 22, '#ecd3a4');
      return;
    }
    const l = OCT.anims[nom].images;
    let q = (t * 1000) % l.reduce((n, m) => n + m.ms, 0),
      i = 0;
    while (q >= l[i].ms) q -= l[i++].ms;
    c.save();
    c.translate(Math.round(x), Math.round(y + 28));
    if (miroir) c.scale(-1, 1);
    c.drawImage(image(l[i]), -32, -62);
    c.restore();
  }

  // ── petits outils de dessin ──
  const R = (x, y, w, h, k) => {
    c.fillStyle = k;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const rond = (x, y, r, k) => {
    c.fillStyle = k;
    c.beginPath();
    c.arc(Math.round(x), Math.round(y), r, 0, Math.PI * 2);
    c.fill();
  };
  const hasard = (g) => () => (g = (g * 16807) % 2147483647) / 2147483647;

  const STYLES = [
    {
      manteau: '#c8553d',
      ombre: '#9c3f2c',
      pantalon: '#2f3e57',
      peau: '#e8c3a0',
      cheveux: '#3a2a22',
      coiffure: 'court',
      sac: 'dos',
      sacK: '#3d6b5a',
    },
    {
      manteau: '#3d7c6b',
      ombre: '#2c5c4f',
      pantalon: '#4a3b33',
      peau: '#8d5a3b',
      cheveux: '#1d1512',
      coiffure: 'chignon',
      sac: 'bandouliere',
      sacK: '#d9a441',
    },
    {
      manteau: '#7a5aa6',
      ombre: '#5b4180',
      pantalon: '#2b2b33',
      peau: '#f1d2b6',
      cheveux: '#c98d3a',
      coiffure: 'long',
      sac: 'aucun',
      sacK: '#000',
    },
    {
      manteau: '#d9a441',
      ombre: '#ad7f2c',
      pantalon: '#2c4a6e',
      peau: '#c48a62',
      cheveux: '#2a1d18',
      coiffure: 'casquette',
      sac: 'dos',
      sacK: '#c8553d',
    },
  ];
  // les gens : les mêmes modèles que les piétons du Grappin, téléphone à la main (taille réduite ici)
  const boite = (x, y, w, h, r, k) => {
    c.fillStyle = k;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };
  function personne(x, sol, sens, i, marche, echelle) {
    const S = STYLES[i % STYLES.length],
      f = e.t * 9 + i * 1.3,
      pas = marche ? Math.sin(f) : 0,
      haut = marche ? Math.abs(Math.cos(f)) * 2 : 0;
    c.save();
    c.translate(Math.round(x), sol);
    c.scale(sens * echelle, echelle);
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.beginPath();
    c.ellipse(0, 0, 14, 3, 0, 0, Math.PI * 2);
    c.fill();
    c.translate(0, -haut);
    const jambe = (q, k) => {
      const g = [q * 6, -15 + Math.max(0, -q) * 2],
        pied = [q * 11, -1 - Math.max(0, q)];
      c.strokeStyle = k;
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(0, -30);
      c.lineTo(g[0], g[1]);
      c.lineTo(pied[0] - 1, pied[1] - 2);
      c.stroke();
      boite(pied[0] - 4, pied[1] - 4, 11, 5, 2, '#1b1b22');
    };
    jambe(-pas, '#20242e');
    jambe(pas, S.pantalon);
    if (S.sac === 'dos') boite(-17, -56, 10, 20, 4, S.sacK);
    c.fillStyle = S.manteau;
    c.beginPath();
    c.moveTo(-10, -58);
    c.quadraticCurveTo(0, -62, 10, -58);
    c.lineTo(12, -27);
    c.quadraticCurveTo(0, -24, -12, -27);
    c.closePath();
    c.fill();
    c.fillStyle = S.ombre;
    c.beginPath();
    c.moveTo(-10, -58);
    c.lineTo(-12, -27);
    c.lineTo(-5, -26);
    c.lineTo(-4, -57);
    c.closePath();
    c.fill();
    if (S.sac === 'bandouliere') {
      c.strokeStyle = S.sacK;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(8, -57);
      c.lineTo(-9, -34);
      c.stroke();
      boite(-15, -36, 11, 10, 3, S.sacK);
    }
    c.fillStyle = S.ombre;
    c.fillRect(-9, -60, 18, 4);
    c.strokeStyle = S.ombre;
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-6, -54);
    c.lineTo(-8 - pas * 5, -38);
    c.stroke();
    c.strokeStyle = S.manteau;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(4, -54);
    c.lineTo(11, -44);
    c.lineTo(16, -54);
    c.stroke();
    rond(16, -55, 2.5, S.peau);
    c.fillStyle = S.peau;
    c.fillRect(2, -63, 5, 5);
    c.save();
    c.translate(6, -69);
    c.rotate(0.32);
    rond(0, 0, 8.5, S.peau);
    c.fillStyle = S.cheveux;
    if (S.coiffure === 'court') {
      c.beginPath();
      c.arc(-1, -1, 9, Math.PI * 0.9, Math.PI * 2.02);
      c.fill();
    } else if (S.coiffure === 'chignon') {
      c.beginPath();
      c.arc(-1, -1, 9, Math.PI * 0.85, Math.PI * 2);
      c.fill();
      rond(-8, -7, 4.5, S.cheveux);
    } else if (S.coiffure === 'long') {
      c.beginPath();
      c.arc(-1, -1, 9.2, Math.PI * 0.8, Math.PI * 2.02);
      c.fill();
      c.fillRect(-10, -2, 6, 15);
    } else {
      c.beginPath();
      c.arc(0, -2, 9, Math.PI, Math.PI * 2);
      c.fill();
      c.fillRect(0, -4, 13, 3);
    }
    c.fillStyle = '#1b1b22';
    c.fillRect(4, 1, 2, 1.5);
    c.fillStyle = 'rgba(120,190,255,.3)';
    c.beginPath();
    c.arc(4, 3, 5, 0, Math.PI * 2);
    c.fill();
    c.restore();
    boite(14, -61, 6, 10, 2, '#1b1f2a');
    c.fillStyle = '#8fd0ff';
    c.fillRect(15, -60, 4, 7);
    c.restore();
  }

  const PASSANTS = Array.from({ length: 20 }, (_, i) => ({
    x0: 120 + i * 205 + (i % 3) * 40,
    r: 30 + (i % 4) * 18,
    v: 0.25 + (i % 5) * 0.06,
    i,
  }));
  function passants() {
    for (const p of PASSANTS) {
      if (p.x0 > N.long) continue;
      const x = p.x0 + Math.sin(e.t * p.v + p.i) * p.r - cam * 0.7,
        sens = Math.cos(e.t * p.v + p.i) > 0 ? 1 : -1;
      if (x > -20 && x < W + 20) personne(x, 96, sens, p.i, true, 0.36);
    }
  }
  function aBord() {
    // des gens accoudés à l'avant et à l'arrière de chaque péniche
    N.peniches.forEach(([a, b], j) =>
      [
        [a + 16, 1],
        [b - 55, -1],
        [b - 22, -1],
      ].forEach(([x0, sens], i) => {
        const x = x0 - cam;
        if (x > -20 && x < W + 20)
          personne(x, SURF - 14 + Math.sin(e.t * 1.2 + a) * 1.5, sens, i + j * 3 + 1, false, 0.45);
      }),
    );
  }
  function crabe(k) {
    const x = k.x - cam,
      y = fond(k.x) - 2;
    if (x < -20 || x > W + 20) return;
    const p = Math.sin(e.t * 10 + k.x) > 0 ? 1 : 0,
      j = Math.sin(e.t * 14 + k.x) * 2;
    c.save();
    c.translate(Math.round(x), Math.round(y));
    if (k.ko) (c.scale(1, -1), c.translate(0, 8));
    c.strokeStyle = '#b8412c';
    c.lineWidth = 1.5;
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(d * 4, -5);
        c.lineTo(d * (8 + i * 2), -3 + (i % 2 ? j : -j) * 0.5);
        c.lineTo(d * (9 + i * 2), 0);
        c.stroke();
      }
    c.fillStyle = '#e2573c';
    c.beginPath();
    c.ellipse(0, -6, 8, 5, 0, 0, Math.PI * 2);
    c.fill();
    R(-6, -9, 12, 2, '#f08a6a');
    for (const d of [-1, 1]) {
      R(d * 3 - 1, -14, 2, 5, '#e2573c');
      rond(d * 3, -15, 1.8, '#fff');
      R(d * 3 - 0.5, -15.5, 1, 1, '#111');
      c.fillStyle = '#e2573c';
      c.beginPath();
      c.arc(d * 11, -11, 3.5, 0, Math.PI * 2);
      c.fill();
      if (p) R(d * 11 - 1, -15, 2, 3, '#0d1b2e');
    }
    c.restore();
  }

  // ── le silure (1,80 m) : il fait sa ronde en cercle ; si Octet s'approche du passage, il fonce. Le seul moyen : le piéger dans la cage
  function silure(z, i) {
    const x = z.x - cam,
      y = z.y;
    if (x < -80 || x > W + 80) return;
    const sens = z.sens,
      o = Math.sin(e.t * 5 + i) * 3;
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(sens, 1);
    c.fillStyle = '#3d3f2a';
    c.beginPath();
    c.moveTo(-44, o);
    c.lineTo(-58, -10 + o);
    c.lineTo(-56, 10 + o);
    c.closePath();
    c.fill(); // la queue
    c.beginPath();
    c.moveTo(34, -9);
    c.quadraticCurveTo(0, -15, -44, o - 4);
    c.lineTo(-44, o + 4);
    c.quadraticCurveTo(0, 13, 34, 9);
    c.quadraticCurveTo(46, 0, 34, -9);
    c.fill();
    c.fillStyle = '#8c8a62';
    c.beginPath();
    c.moveTo(32, 5);
    c.quadraticCurveTo(0, 11, -40, o + 3);
    c.quadraticCurveTo(0, 6, 32, 2);
    c.fill(); // le ventre clair
    for (let k = 0; k < 6; k++) rond(20 - k * 11, -6 + Math.sin(k) * 2, 1.5, '#2a2c1c'); // les taches
    c.strokeStyle = '#2a2c1c';
    c.lineWidth = 2;
    c.lineCap = 'round'; // les grandes moustaches
    for (const [l, a] of [
      [30, -1],
      [30, 1],
      [12, -0.5],
      [12, 0.5],
    ]) {
      c.beginPath();
      c.moveTo(38, 2);
      c.quadraticCurveTo(
        48 + l * 0.4,
        4 + a * 6 + Math.sin(e.t * 3 + l) * 3,
        40 + l,
        10 + a * 10 + Math.sin(e.t * 2 + l) * 4,
      );
      c.stroke();
    }
    R(34, 3, 8, 2, '#1a1b10');
    rond(30, -4, 2, '#e9e2b0');
    R(30, -5, 1, 1, '#111'); // la bouche et l'œil
    c.restore();
  }
  function cage(z) {
    const cx = z.cx - cam,
      cy = z.cy + z.r,
      lx = z.cx - z.r - 100 - cam,
      ly = fond(z.cx - z.r - 100);
    if ((cx < -120 && lx < -40) || lx > W + 40) return;
    c.strokeStyle = '#7d8796';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(lx + 4, ly - 26);
    c.quadraticCurveTo((lx + cx) / 2, ly + 6, cx - 56, cy - 18);
    c.stroke(); // la chaîne du levier
    R(lx - 3, ly - 22, 6, 22, '#5d6b78');
    const ang = z.porte ? 0.9 : -0.6;
    c.save();
    c.translate(lx, ly - 22);
    c.rotate(ang);
    R(-2, -18, 4, 18, '#c8ccd4');
    rond(0, -19, 3.5, '#e6463c');
    c.restore(); // le levier
    c.strokeStyle = '#9aa3ad';
    c.lineWidth = 2;
    c.strokeRect(cx - 56, cy - 20, 112, 40); // la cage
    c.lineWidth = 1;
    for (let k = -46; k <= 46; k += 10) {
      c.beginPath();
      c.moveTo(cx + k, cy - 20);
      c.lineTo(cx + k, cy + 20);
      c.stroke();
    }
    c.lineWidth = 2;
    for (const d of [-1, 1]) {
      c.save();
      c.translate(cx + d * 56, cy - 20);
      if (!z.porte) c.rotate(-d * 1.2);
      c.strokeRect(-1, 0, 2, 40);
      for (let k = 8; k < 40; k += 8) c.strokeRect(-1, k, 2, 1);
      c.restore();
    } // les portes
    if (!z.pris) {
      c.font = '13px VT323, monospace';
      c.textAlign = 'center';
      R(lx - 34, ly - 56, 68, 14, '#2a1f10');
      c.fillStyle = '#ffd27a';
      c.fillText('⚠ SILURE 1,80 m', lx, ly - 45);
    }
  }
  function rocher(z) {
    // le passage gardé : une péniche coulée en haut, des rochers en bas
    const [a, b, h, l] = z.tunnel,
      x = a - cam;
    if (x > W + 10 || x + b - a < -10) return;
    c.fillStyle = '#4a2f24';
    c.beginPath();
    c.moveTo(x - 10, SURF - 30);
    c.lineTo(x + b - a + 14, SURF - 18);
    c.lineTo(x + b - a, h);
    c.lineTo(x + 6, h - 4);
    c.closePath();
    c.fill();
    for (let k = 0; k < b - a; k += 14) R(x + k, h - 8 + (k % 28 ? 2 : 0), 6, 4, '#7a4a32');
    R(x - 4, SURF - 32, 30, 4, '#8a5a3e');
    const r = hasard(a);
    for (let k = 0; k < 16; k++)
      rond(x + r() * (b - a), l + 6 + r() * 60, 8 + r() * 9, k % 2 ? '#454a52' : '#565c66');
  }
  // ── les piranhas : un banc qui avance tout droit ; s'ils te touchent, ils ont « goûté » et font demi-tour pour revenir
  function piranha(p) {
    const x = p.x - cam;
    if (x < -20 || x > W + 20) return;
    c.save();
    c.translate(Math.round(x), Math.round(p.y));
    c.scale(p.vx > 0 ? 1 : -1, 1);
    if (p.ko) c.scale(1, -1);
    c.fillStyle = '#8fa3b3';
    c.beginPath();
    c.ellipse(0, 0, 8, 5.5, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ff7a3a';
    c.beginPath();
    c.ellipse(0, 2.5, 6.5, 2.8, 0, 0, Math.PI);
    c.fill();
    c.fillStyle = '#6f8394';
    c.beginPath();
    c.moveTo(-7, 0);
    c.lineTo(-13, -5 + Math.sin(e.t * 20 + p.y) * 1.5);
    c.lineTo(-13, 5 + Math.sin(e.t * 20 + p.y) * 1.5);
    c.closePath();
    c.fill();
    R(4, 1, 4, 1, '#ffffff');
    R(5, 2, 1, 1, '#ffffff');
    R(7, 2, 1, 1, '#ffffff'); // les petites dents
    rond(4, -2, 1.3, '#111');
    if (p.gout) R(2, -4.5, 4, 1, '#111'); // l'œil (froncé quand il a goûté)
    c.restore();
  }

  // ── le décor ──
  const RNG = hasard(7),
    ETOILES = Array.from({ length: 70 }, () => [RNG() * 900, RNG() * 80, RNG() < 0.3]);
  const TOITS = Array.from({ length: 40 }, (_, i) => ({
    x: i * 62 + RNG() * 20,
    w: 44 + RNG() * 30,
    h: 26 + RNG() * 26,
    f: Array.from({ length: 6 }, () => RNG() < 0.35),
  }));
  function decor() {
    // ciel et étoiles
    const g = c.createLinearGradient(0, 0, 0, SURF);
    g.addColorStop(0, '#08101f');
    g.addColorStop(1, '#1d3357');
    c.fillStyle = g;
    c.fillRect(0, 0, W, SURF);
    for (const [x, y, b] of ETOILES)
      R(((((x - cam * 0.05) % 900) + 900) % 900) - 130, y, 1, 1, b ? '#ffffff' : '#7f95c8');
    rond(560 - cam * 0.03, 34, 13, '#f4ead2');
    rond(553 - cam * 0.03, 30, 12, '#0c1628'); // un croissant de lune
    // les toits de Paris au loin (lent)
    for (const t of TOITS) {
      const x = t.x - cam * 0.3;
      if (x < -80 || x > W + 10) continue;
      const y = 100 - t.h;
      R(x, y, t.w, t.h, '#16233d');
      c.fillStyle = '#1b2a48';
      c.beginPath();
      c.moveTo(x - 2, y);
      c.lineTo(x + 6, y - 9);
      c.lineTo(x + t.w - 6, y - 9);
      c.lineTo(x + t.w + 2, y);
      c.fill();
      R(x + 8, y - 15, 5, 7, '#16233d');
      t.f.forEach((on, j) => on && R(x + 6 + (j % 3) * 13, y + 5 + ((j / 3) | 0) * 9, 4, 5, '#ffcf6b'));
    }
    // le quai d'en face, ses lampadaires et leurs reflets
    R(0, 96, W, 32, '#3a3f52');
    for (let x = -((cam * 0.7) % 24); x < W; x += 24) R(x, 96, 1, 32, '#2e3243');
    R(0, 96, W, 3, '#5a6178');
    for (let i = 0; i < 30; i++) {
      const x = i * 150 - cam * 0.7;
      if (x < -20 || x > W + 20) continue;
      const h = c.createRadialGradient(x, 72, 1, x, 72, 22);
      h.addColorStop(0, 'rgba(255, 210, 122, .55)');
      h.addColorStop(1, 'rgba(255, 210, 122, 0)');
      c.fillStyle = h;
      c.fillRect(x - 22, 50, 44, 44);
      R(x - 1, 74, 2, 22, '#20242f');
      R(x - 4, 70, 8, 5, '#ffd27a');
      for (let k = 0; k < 7; k++)
        R(
          x - 3 + Math.sin(e.t * 2 + k + i) * 3,
          SURF + 4 + k * 9,
          6 - k * 0.6,
          4,
          `rgba(255, 210, 122, ${0.32 - k * 0.04})`,
        );
    }
  }
  function eau() {
    const g = c.createLinearGradient(0, SURF, 0, H);
    g.addColorStop(0, N.eau[0]);
    g.addColorStop(1, N.eau[1]);
    c.fillStyle = g;
    c.fillRect(0, SURF, W, H - SURF);
    c.globalAlpha = 0.06;
    for (let i = 0; i < 6; i++) {
      const x = ((((i * 140 - cam * 0.5) % 840) + 840) % 840) - 100;
      c.fillStyle = '#bfe6ff';
      c.beginPath();
      c.moveTo(x, SURF);
      c.lineTo(x + 30, SURF);
      c.lineTo(x + 90, H);
      c.lineTo(x + 40, H);
      c.fill();
    }
    c.globalAlpha = 1;
    // les ponts : le tablier en haut, les piles dans l'eau (en fond, on passe entre elles)
    for (const [a, b] of N.ponts) {
      const x = a - cam;
      if (x > W || x + b - a < 0) continue;
      R(x + (b - a) / 2 - 30, SURF, 60, H - SURF, 'rgba(40, 52, 80, .55)');
      R(x - 10, 60, b - a + 20, 16, '#8a8578');
      R(x - 10, 58, b - a + 20, 3, '#b5ae9c');
      for (let k = 0; k < b - a + 20; k += 10) R(x - 10 + k, 52, 3, 6, '#8a8578');
      c.fillStyle = '#6f6a5e';
      c.beginPath();
      c.moveTo(x, 76);
      c.lineTo(x + b - a, 76);
      c.lineTo(x + b - a, SURF);
      c.quadraticCurveTo(x + (b - a) * 0.75, 80, x + (b - a) / 2 + 30, 96);
      c.lineTo(x + (b - a) / 2 - 30, 96);
      c.quadraticCurveTo(x + (b - a) * 0.25, 80, x, SURF);
      c.fill();
      R(x + (b - a) / 2 - 30, 96, 60, 32, '#5f5a50');
      {
        const m = x + (b - a) / 2;
        R(m - 3, 176, 6, 5, '#4a4f58');
        c.strokeStyle = '#9aa3ad';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(m, 188, 7, 0, 7);
        c.stroke();
        c.strokeStyle = '#d5dbe0';
        c.lineWidth = 1;
        c.beginPath();
        c.arc(m, 188, 7, 3.6, 5.2);
        c.stroke();
      } // l'anneau d'amarrage du pilier : un point d'accroche pour l'aimant
      for (let k = 0; k < 5; k++) {
        const cx = x + 20 + (k * (b - a - 40)) / 4 + ((e.t * -40 + k * 30) % 40),
          cy = 150 + k * 22; // le courant : des flèches ‹ qui filent vers la gauche (24/12 : on comprend qu'il pousse)
        c.strokeStyle = 'rgba(200, 230, 255, .55)';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(cx + 5, cy - 4);
        c.lineTo(cx, cy);
        c.lineTo(cx + 5, cy + 4);
        c.moveTo(cx, cy);
        c.lineTo(cx + 14, cy);
        c.stroke();
      }
    }
  }
  function lit() {
    c.fillStyle = '#2a2a1f';
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) c.lineTo(x, fond(x + cam));
    c.lineTo(W, H);
    c.fill();
    c.fillStyle = '#3c3a2a';
    for (let x = -(cam % 8); x <= W; x += 8) R(x, fond(x + cam), 8, 2, '#3c3a2a');
    const r = hasard(3);
    for (let i = 0; i < 120; i++) {
      const wx = i * 29 + r() * 20,
        x = wx - cam;
      if (x < -10 || x > W + 10) continue;
      const y = fond(wx),
        h = 10 + r() * 22;
      if (r() < 0.5) {
        c.strokeStyle = '#2f6b4a';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(
          x + Math.sin(e.t * 1.4 + i) * 6,
          y - h / 2,
          x + Math.sin(e.t * 1.4 + i + 1) * 4,
          y - h,
        );
        c.stroke();
      } else rond(x, y, 3 + r() * 3, '#4a4a3c');
    }
  }
  function objets() {
    // bouées et leurs chaînes
    for (const x0 of N.bouees) {
      const x = x0 - cam,
        b = Math.sin(e.t * 1.8 + x0) * 2;
      if (x < -30 || x > W + 30) continue;
      for (let y = SURF + 10; y < fond(x0); y += 6)
        R(x - 1 + Math.sin(y / 9 + e.t) * 1.5, y, 3, 4, '#7d8796');
      rond(x, SURF + b, 10, '#e6463c');
      R(x - 10, SURF - 2 + b, 20, 4, '#f4ead2');
      R(x - 1, SURF - 18 + b, 2, 9, '#c8ccd4');
      rond(x, SURF - 19 + b, 2.5, e.cp[0] === x0 ? '#7dff9a' : '#ffd27a');
    }
    // péniches : la coque dans l'eau, la cabine au-dessus
    for (const [a, b, k, f] of N.peniches) {
      const x = a - cam,
        w = b - a,
        h = Math.sin(e.t * 1.2 + a) * 1.5;
      if (x > W || x + w < 0) continue;
      c.fillStyle = k;
      c.beginPath();
      c.moveTo(x, SURF - 14 + h);
      c.lineTo(x + w, SURF - 14 + h);
      c.lineTo(x + w - 16, SURF + 30 + h);
      c.lineTo(x + 16, SURF + 30 + h);
      c.fill();
      R(x + 4, SURF - 14 + h, w - 8, 3, '#f4ead2');
      R(x + 30, SURF - 38 + h, w * 0.5, 24, '#e9dcc0');
      R(x + 30, SURF - 41 + h, w * 0.5, 4, '#5a3d2e');
      for (let i = 0; i < 5; i++)
        R(x + 38 + (i * (w * 0.5 - 16)) / 5, SURF - 32 + h, 8, 8, i % 2 ? f : '#2a3550');
      R(x + w * 0.7, SURF - 46 + h, 3, 32, '#5a3d2e');
      for (let i = 0; i < 3; i++) R(x + 22 + (i * (w - 60)) / 2, SURF + 26 + h, 10, 3, '#9aa3ad');
    }
    // épaves au fond (en métal)
    for (const [q, x0] of N.epaves) {
      const x = x0 - cam,
        y = fond(x0);
      if (x < -40 || x > W + 40) continue;
      if (q === 'velo') {
        c.strokeStyle = '#8d97a6';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(x - 12, y - 8, 7, 0, 7);
        c.arc(x + 12, y - 8, 7, 0, 7);
        c.moveTo(x - 12, y - 8);
        c.lineTo(x, y - 18);
        c.lineTo(x + 12, y - 8);
        c.lineTo(x - 2, y - 8);
        c.lineTo(x - 12, y - 8);
        c.stroke();
      } else if (q === 'coffre') {
        R(x - 14, y - 20, 28, 20, '#5d6b78');
        R(x - 14, y - 20, 28, 4, '#8d97a6');
        rond(x, y - 10, 4, e.rare ? '#3c4652' : '#ffd27a');
        if (!e.rare) {
          c.globalAlpha = 0.25 + Math.sin(e.t * 4) * 0.1;
          rond(x, y - 10, 12, '#ff5f8f');
          c.globalAlpha = 1;
        }
      } else if (q === 'caddie') {
        c.strokeStyle = '#9aa3ad';
        c.lineWidth = 1;
        for (let i = 0; i < 6; i++) {
          c.beginPath();
          c.moveTo(x - 14 + i * 5, y - 22);
          c.lineTo(x - 12 + i * 4, y - 6);
          c.stroke();
        }
        R(x - 16, y - 23, 30, 2, '#9aa3ad');
        R(x - 14, y - 7, 26, 2, '#9aa3ad');
        rond(x - 10, y - 3, 2.5, '#222');
        rond(x + 8, y - 3, 2.5, '#222');
      } else if (q === 'ancre') {
        c.strokeStyle = '#7d8796';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x, y - 24);
        c.lineTo(x, y - 4);
        c.arc(x, y - 12, 10, Math.PI * 0.15, Math.PI * 0.85);
        c.stroke();
        R(x - 6, y - 22, 12, 3, '#7d8796');
      } else if (q === 'trottinette') {
        c.strokeStyle = '#c8553d';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x - 14, y - 5);
        c.lineTo(x + 10, y - 5);
        c.lineTo(x + 14, y - 26);
        c.lineTo(x + 8, y - 27);
        c.stroke();
        rond(x - 13, y - 3, 3, '#222');
        rond(x + 11, y - 3, 3, '#222');
      } else if (q === 'chaise') {
        c.strokeStyle = '#6b4a2e';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x - 8, y);
        c.lineTo(x - 7, y - 12);
        c.lineTo(x + 7, y - 12);
        c.lineTo(x + 8, y);
        c.moveTo(x - 7, y - 12);
        c.lineTo(x - 9, y - 28);
        c.stroke();
        R(x - 9, y - 14, 18, 3, '#c9a66b');
        for (let k = 0; k < 3; k++) R(x - 10, y - 26 + k * 4, 3, 2, '#c9a66b');
      } else if (q === 'pneu') {
        c.strokeStyle = '#1b1b22';
        c.lineWidth = 5;
        c.beginPath();
        c.ellipse(x, y - 6, 12, 6, -0.2, 0, 7);
        c.stroke();
      } else if (q === 'panneau') {
        c.save();
        c.translate(x, y);
        c.rotate(0.35);
        R(-1, -40, 3, 40, '#9aa3ad');
        rond(0, -44, 9, '#d9342b');
        R(-6, -45, 12, 3, '#ffffff');
        c.restore();
      } else if (q === 'scooter') {
        c.fillStyle = '#7fb8c9';
        c.beginPath();
        c.moveTo(x - 20, y - 8);
        c.lineTo(x + 6, y - 8);
        c.lineTo(x + 12, y - 24);
        c.lineTo(x + 16, y - 24);
        c.lineTo(x + 14, y - 8);
        c.lineTo(x + 20, y - 8);
        c.lineTo(x + 18, y - 14);
        c.quadraticCurveTo(x - 4, y - 20, x - 20, y - 14);
        c.fill();
        R(x - 16, y - 20, 14, 4, '#3a2a22');
        R(x + 12, y - 28, 9, 2, '#c8ccd4');
        rond(x - 14, y - 5, 5, '#222');
        rond(x + 15, y - 5, 5, '#222');
        rond(x - 14, y - 5, 2, '#9aa3ad');
        rond(x + 15, y - 5, 2, '#9aa3ad');
      } else if (q === 'poubelle') {
        R(x - 11, y - 30, 22, 30, '#2f6b4a');
        R(x - 12, y - 32, 24, 4, '#3d8a5f');
        for (let k = -7; k <= 7; k += 5) R(x + k, y - 26, 1, 22, '#25553b');
      } else if (q === 'minitel') {
        c.save();
        c.translate(x, y);
        c.rotate(-0.12);
        R(-16, -26, 32, 26, '#d8c9a8');
        R(-12, -23, 24, 16, '#10303d');
        for (let k = 0; k < 3; k++)
          R(-10, -21 + k * 5, 8 + k * 5, 2, `rgba(95, 251, 238, ${0.5 + Math.sin(e.t * 3 + k) * 0.3})`);
        R(-14, -5, 28, 3, '#b8a888');
        c.restore();
      }
    }
    // bouteilles
    N.bouteilles.forEach(([x0, y0], i) => {
      if (e.bout[i]) return;
      const x = x0 - cam,
        y = y0 + Math.sin(e.t * 2 + i) * 3;
      if (x < -20 || x > W + 20) return;
      c.globalAlpha = 0.22;
      rond(x, y, 11, '#a7ffd1');
      c.globalAlpha = 1;
      R(x - 4, y - 8, 8, 16, '#4fae7f');
      R(x - 2, y - 13, 4, 6, '#4fae7f');
      R(x - 2, y - 15, 4, 3, '#c9a66b');
      R(x - 2, y - 4, 4, 8, '#f4ead2');
      R(x - 3, y - 7, 2, 8, '#a7ffd1');
    });
    // méduses
    e.med.forEach((m, i) => {
      const x = m.x - cam;
      if (x < -30 || x > W + 30 || m.ko > 3) return;
      const p = Math.sin(e.t * 3 + i) * 2,
        k = m.ko ? '#7a6a80' : '#ff8fd0';
      c.globalAlpha = m.ko ? Math.max(0, 0.7 - m.ko * 0.25) : 0.25;
      rond(x, m.y, 16, k);
      c.globalAlpha = m.ko ? Math.max(0, 0.9 - m.ko * 0.3) : 0.85;
      c.fillStyle = k;
      c.beginPath();
      c.ellipse(x, m.y, 11 + p * 0.5, m.ko ? 4 : 8 - p * 0.4, 0, Math.PI, 0);
      c.fill();
      R(x - 11, m.y - 1, 22, 3, m.ko ? '#5e5266' : '#ffc4ea');
      c.strokeStyle = k;
      c.lineWidth = 1.5;
      for (let t = -2; t <= 2; t++) {
        c.beginPath();
        c.moveTo(x + t * 4, m.y + 2);
        c.quadraticCurveTo(x + t * 4 + Math.sin(e.t * 4 + t + i) * 4, m.y + 10, x + t * 3, m.y + 18 + p);
        c.stroke();
      }
      if (!m.ko) {
        R(x - 4, m.y - 4, 2, 2, '#2a0b20');
        R(x + 3, m.y - 4, 2, 2, '#2a0b20');
      }
      c.globalAlpha = 1;
    });
  }
  function quais() {
    // quai de départ (gauche) et quai d'arrivée (droite), avec l'échelle de sortie
    for (const [x0, x1] of [
      [0, 56],
      [N.long - 72, N.long],
    ]) {
      const x = x0 - cam,
        w = x1 - x0;
      if (x > W || x + w < 0) continue;
      R(x, 100, w, H - 100, '#5a5f70');
      for (let y = 104; y < H; y += 12)
        for (let k = ((y / 12) % 2) * 12; k < w; k += 24) R(x + k, y, 22, 10, '#666b7d');
      R(x, 96, w, 6, '#8a8f9f');
    }
    const e = N.long - 88 - cam;
    if (e > -20 && e < W + 20) {
      R(e - 8, 92, 2, SURF + 40 - 92, '#c8ccd4');
      R(e + 8, 92, 2, SURF + 40 - 92, '#c8ccd4');
      for (let y = 98; y < SURF + 40; y += 9) R(e - 8, y, 18, 2, '#c8ccd4');
      c.font = '14px VT323, monospace';
      c.textAlign = 'center';
      R(e - 26, 70, 52, 16, '#0d1b2e');
      c.fillStyle = '#7dff9a';
      c.fillText('SORTIE ↑', e, 82);
    }
    // vaguelettes de la surface
    for (let x = -(cam % 12); x < W; x += 12)
      R(x, SURF - 1 + Math.sin((x + cam) / 20 + e.t * 2) * 1.5, 7, 2, 'rgba(200, 230, 255, .5)');
  }
  function aimant() {
    const ox = e.x - cam;
    if (e.cible) {
      // le rayon de l'aimant : rouge et bleu, en zigzag
      const [tx, ty] = [e.cible[0] - cam, e.cible[1]],
        n = 10;
      for (let i = 0; i < n; i++) {
        const a = i / n,
          b = (i + 1) / n,
          j = (i % 2 ? 3 : -3) * Math.sin(e.t * 30 + i);
        c.strokeStyle = i % 2 ? '#5aa9ff' : '#ff5f5f';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(ox + (tx - ox) * a, e.y + (ty - e.y) * a + j);
        c.lineTo(ox + (tx - ox) * b, e.y + (ty - e.y) * b - j);
        c.stroke();
      }
      c.strokeStyle = '#ff5f5f';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(tx, ty, 8 + Math.sin(e.t * 12) * 2, 0, 7);
      c.stroke();
    } else {
      // le métal à portée clignote doucement
      for (const [x, y] of N.metal)
        if (Math.hypot(x - e.x, y - e.y) < 150) {
          c.globalAlpha = 0.35 + Math.sin(e.t * 5) * 0.2;
          c.strokeStyle = '#ff5f5f';
          c.lineWidth = 1;
          c.beginPath();
          c.arc(x - cam, y, 7, 0, 7);
          c.stroke();
          c.globalAlpha = 1;
        }
    }
  }

  function dessiner() {
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.imageSmoothingEnabled = false;
    cam += (Math.max(0, Math.min(N.long - W, e.x - 250)) - cam) * 0.1;
    decor();
    passants();
    eau();
    N.silures.forEach(rocher);
    lit();
    e.crabes.forEach(crabe);
    objets();
    aBord();
    e.sil.forEach(cage);
    e.sil.forEach(silure);
    e.pir.forEach(piranha);
    aimant();
    const nom = e.fini
      ? 'content'
      : e.inv > 0.8
        ? 'peur'
        : e.cible
          ? 'fonce'
          : Math.hypot(e.vx, e.vy) > 20 || e.y > SURF
            ? 'vole'
            : 'repos';
    if (!(e.inv && Math.floor(e.t * 12) % 2)) octet(nom, e.t, e.x - cam, e.y, e.sens > 0);
    for (let i = 0; i < 4; i++) {
      const k = (e.t * 0.8 + i / 4) % 1;
      if (e.y > SURF + 6)
        rond(
          e.x - cam - e.sens * 8 + Math.sin(k * 9 + i) * 2,
          e.y - 14 - k * 26,
          1.5,
          `rgba(220, 240, 255, ${0.7 - k * 0.7})`,
        );
    }
    quais();
    if (N.noir) nuit();
    if (etat === 'jeu') barre();
  }
  // les eaux noires : tout est sombre, sauf autour de la lampe d'Octet
  const voile = document.createElement('canvas');
  voile.width = W;
  voile.height = H;
  const v = voile.getContext('2d');
  function nuit() {
    v.globalCompositeOperation = 'source-over';
    v.clearRect(0, 0, W, H);
    v.fillStyle = 'rgba(2, 5, 12, .78)';
    v.fillRect(0, SURF + 4, W, H);
    v.globalCompositeOperation = 'destination-out';
    const g = v.createRadialGradient(e.x - cam, e.y, 10, e.x - cam, e.y, 120);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    v.fillStyle = g;
    v.fillRect(0, 0, W, H);
    for (const m of e.med)
      if (!m.ko) {
        const h = v.createRadialGradient(m.x - cam, m.y, 2, m.x - cam, m.y, 26);
        h.addColorStop(0, 'rgba(0,0,0,.9)');
        h.addColorStop(1, 'rgba(0,0,0,0)');
        v.fillStyle = h;
        v.fillRect(m.x - cam - 26, m.y - 26, 52, 52);
      } // les méduses brillent
    c.drawImage(voile, 0, 0);
  }

  // ── la barre en jeu ──
  const duree = (t) => `${(t / 60) | 0}:${String((t % 60) | 0).padStart(2, '0')}`;
  let avantBarre = '';
  function barre() {
    const k = [e.bout.filter(Boolean).length, e.bat, e.vies, e.rare, e.t | 0].join();
    if (k === avantBarre) return;
    avantBarre = k;
    $('nom-niv').textContent = n ? `Seine · bonus ${n + 1}` : '6 · Seine';
    $('nb-bout').textContent = `${e.bout.filter(Boolean).length}/${N.bouteilles.length}`;
    [...$('batterie').children].forEach((b, i) => b.classList.toggle('vide', i >= e.bat));
    $('vies').textContent = '♥'.repeat(Math.max(0, e.vies)) + '♡'.repeat(e.viesMax - Math.max(0, e.vies));
    $('pastille-rare').classList.toggle('trouvee', e.rare);
    $('chrono').textContent = duree(e.t);
  }
  let minuterie = 0;
  function dire(txt, ms = 4200) {
    clearTimeout(minuterie);
    $('message').hidden = !txt;
    $('message').textContent = txt;
    if (txt)
      minuterie = setTimeout(() => {
        $('message').hidden = true;
      }, ms);
  }

  // ── ce que disent les règles (e.bruit) : un son et, parfois, un message ──
  const MOTS = { meduse: 'Bzz, une méduse !', crabe: 'Aïe, une pince !', piranha: 'Croc !' };
  function bruits() {
    for (const [q, x] of e.bruit.splice(0)) {
      const son = {
        bouteille: 'disquette',
        rare: 'trouve',
        blesse: 'choc',
        mort: 'mort',
        bouee: 'borne',
        aimant: 'vise',
        bat: 'detruit',
        pris: 'grille',
        rate: 'coince',
        piranhas: 'alerte',
        fini: 'victoire',
      }[q];
      // (26/12, fiche de Sica) méduse : jumpscare · crabe : Creature-hurt · silure : pot break + Shatter death · piranhas : Bomb-fuse + Impact
      const vrai =
        q === 'blesse'
          ? { meduse: 'sursaut', crabe: 'creature' }[x]
          : q === 'mort' && x === 'silure'
            ? 'pot'
            : q === 'piranhas'
              ? 'meche'
              : null;
      if (son || vrai) window.Sons?.jouer?.(vrai || son);
      if (q === 'mort' && x === 'silure')
        window.Effets?.jouer('brisure', e.x, e.y - 6, 0.9, { vitesse: 1.4 });
      if (q === 'piranhas') window.Effets?.jouer('impact', cam + W - 70, e.y, 0.5, { vitesse: 0.8 });
      if (q === 'fini') window.Sons?.jouer?.('boite-musique');
      if (q === 'bouteille') dire(`« ${x} »  — C.`);
      else if (q === 'rare') dire('La disquette rare, dans le vieux coffre !', 2600);
      else if (q === 'bouee') dire('Bouée : point de reprise ✓', 1800);
      else if (q === 'blesse') dire(MOTS[x] || '', 1300);
      else if (q === 'mort')
        dire(
          x === 'silure' ? "Le silure t'a percuté ! Une vie en moins." : 'Batterie vide ! Une vie en moins.',
          2400,
        );
      else if (q === 'conseil')
        dire(
          "Un silure ! Attends près du levier qu'il entre dans la cage, puis tire le levier avec l'aimant (Espace).",
          6000,
        );
      else if (q === 'pris') dire('Pris ! Le silure est en cage, le passage est libre.', 2600);
      else if (q === 'rate') dire('Raté, la cage était vide… Elle se rouvre.', 1600);
      else if (q === 'piranhas') dire('Un banc de piranhas arrive !', 1500);
      else if (q === 'courant')
        dire(
          "Attention au courant ! Sous le pont, il te pousse vers la gauche : accroche-toi au métal avec l'aimant (Espace).",
          4500,
        );
    }
  }

  // ── les écrans ──
  const ouvert = (k) => k === 0 || Progres.etoiles(CLES[k - 1]) > 0; // un niveau bonus s'ouvre quand le précédent est fini
  function ecran(nom) {
    etat = nom;
    for (const k of ['debut', 'pause', 'fin']) $(k).hidden = k !== nom;
    $('barre').hidden = $('bouton-pause').hidden = nom === 'debut' || nom === 'fin';
    if (nom !== 'jeu') $('message').hidden = true;
    window.Sons?.pause?.(nom === 'pause');
    if (nom === 'debut')
      document.querySelectorAll('#niveaux button').forEach((b, k) => {
        b.disabled = !ouvert(k);
        b.querySelector('small').textContent = ouvert(k)
          ? Progres.texte(Progres.etoiles(CLES[k]))
          : '🔒 finis le niveau ' + k;
      });
    document.querySelector(`#${nom} button:not([hidden]):not(:disabled)`)?.focus();
  }
  function jouer(k = n) {
    n = k;
    e = T.nouvelEtat(n, { facile: Aventure.difficulte() === 'facile' });
    N = e.N;
    cam = 0;
    avantBarre = '';
    for (const q in tenu) tenu[q] = false;
    window.Sons?.demarrer?.();
    document.activeElement?.blur();
    ecran('jeu');
    dire('');
  }
  function finir() {
    const et = T.etoiles(e),
      nb = e.bout.filter(Boolean).length;
    Progres.garder(CLES[n], et);
    $('nom-niveau').textContent = n ? `Niveau bonus ${n + 1} · ${N.nom}` : `Chapitre 6 · ${N.nom}`;
    $('titre-fin').textContent = N.fin[0];
    $('souvenir').textContent = N.fin[1];
    $('etoiles-fin').textContent = Progres.texte(et);
    $('f-bout').textContent = `${nb}/${N.bouteilles.length}`;
    $('f-rare').textContent = e.rare ? 'trouvée' : 'non';
    $('f-pops').textContent = e.pops;
    $('f-temps').textContent = duree(e.fini);
    // d'abord l'étoile qui manque (sinon on ne sait pas pourquoi on a 2 étoiles), puis les bonus débloqués (pas en Aventure)
    const manque =
      et === 3
        ? 'Les 3 étoiles : bravo !'
        : nb < N.bouteilles.length
          ? 'Pour une étoile de plus : ramasse toutes les bouteilles.'
          : 'Pour une étoile de plus : la disquette rare dort dans un coffre au fond.';
    $('conseil').textContent =
      n === 0 && et && !Aventure.actif()
        ? `${manque} 🎁 2 niveaux bonus débloqués : le cimetière des vélos et les eaux noires (menu ou Atelier).`
        : manque;
    $('suivant').hidden = n === T.NIVEAUX.length - 1 || !!Aventure.actif();
    ecran('fin');
    Aventure.terminer(document.querySelector('#fin .carte-fin'), 'aventure.html');
  }

  // ── les touches (codes physiques : ZQSD en AZERTY, WASD en QWERTY) ──
  const TOUCHES = {
    ArrowLeft: 'gauche',
    ArrowRight: 'droite',
    ArrowUp: 'haut',
    ArrowDown: 'bas',
    KeyA: 'gauche',
    KeyD: 'droite',
    KeyW: 'haut',
    KeyS: 'bas',
    Space: 'aimant',
  };
  addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.code === 'Escape' && !ev.repeat && (etat === 'jeu' || etat === 'pause'))
      return ecran(etat === 'jeu' ? 'pause' : 'jeu');
    if (ev.code === 'KeyM' && !ev.repeat) window.Sons?.muet?.();
    if (etat === 'jeu' && ev.code in TOUCHES) {
      tenu[TOUCHES[ev.code]] = true;
      ev.preventDefault();
    }
  });
  addEventListener('keyup', (ev) => {
    if (ev.code in TOUCHES) tenu[TOUCHES[ev.code]] = false;
  });
  addEventListener('blur', () => {
    for (const q in tenu) tenu[q] = false;
    if (etat === 'jeu') ecran('pause');
  });
  document.querySelectorAll('#niveaux button').forEach((b, k) => {
    b.onclick = () => jouer(k);
  });
  $('reprendre').onclick = () => ecran('jeu');
  $('recommencer').onclick = $('rejouer').onclick = () => jouer();
  $('bouton-pause').onclick = () => ecran('pause');
  $('suivant').onclick = () => jouer(n + 1);

  // ── la boucle ──
  e = T.nouvelEtat(0);
  N = e.N;
  let avant = performance.now(),
    reste = 0;
  function boucle(m) {
    reste = Math.min(0.1, reste + (m - avant) / 1000);
    avant = m;
    while (reste >= 1 / 120) {
      if (etat === 'jeu') {
        T.pas(e, tenu, 1 / 120, cam);
        bruits();
        window.Effets?.avancer(1 / 120);
        {
          const haut = e.y < T.SURF + 8;
          if (haut && !enHaut && e.t - vagueT > 3) {
            vagueT = e.t;
            window.Sons?.jouer?.('vague');
          }
          enHaut = haut;
        } // (26/12) les vagues quand Octet remonte à la surface
        if (e.recommence) {
          window.Sons?.jouer?.('perdu');
          jouer();
          dire('Plus de vies : le niveau recommence.', 2600);
        } else if (e.fini && e.t - e.fini > 1) finir();
      } else if (etat === 'debut') e.t += 1 / 120;
      reste -= 1 / 120;
    }
    dessiner();
    if (window.Effets) {
      c.setTransform(2, 0, 0, 2, -2 * cam, 0);
      Effets.dessiner(c);
    }
    requestAnimationFrame(boucle);
  }
  let vagueT = -9,
    enHaut = true;
  requestAnimationFrame(boucle);
  Aventure.habiller();
  const h = location.hash.match(/^#niveau([123])$/);
  if (Aventure.actif()) jouer(0);
  else if (h) jouer(+h[1] - 1);
  else if (location.hash === '#jouer') jouer(0);
  else ecran('debut');
  window.TraverseeTest = { etat: () => e, tenu, jouer, ecran };
}
