// 🌑 Chapitre 8 · Le Silence : le dessin, les touches, les écrans. Les règles sont dans silence-regles.js.
// Les dessins viennent de la maquette validée par Sica le 22/12 (artifact « Octet · Le Silence »).
{
  const T = Silence,
    cv = document.getElementById('jeu'),
    c = cv.getContext('2d'),
    $ = (id) => document.getElementById(id);
  const {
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
    PLATS,
    DISQ,
    CLE,
    BUGS,
    COURTS,
    PICS,
    PICS_BAS,
    PRISES,
    TERMINAL,
    PORT,
    ZONES,
  } = T;
  const TAU = Math.PI * 2;
  c.scale(4, 4);
  c.imageSmoothingEnabled = false;
  const CAMILLE = 'Merci, Octet. Le Silence est parti. Je rentre a la maison. -- Camille';
  let s,
    etat = 'debut';
  const tenu = {},
    appui = {};
  // ═════ Octet (sprites du compagnon, palette Minitel) ═════
  const images = new Map();
  const teinte = (h, f) =>
    [1, 3, 5].map((i) => {
      const v = parseInt(h.slice(i, i + 2), 16);
      return Math.round(v + ((f > 0 ? 255 : 0) - v) * Math.abs(f));
    });
  function image(m) {
    if (images.has(m)) return images.get(m);
    const [k, e, y, p] = OCTET.palettes.Minitel,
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
  function octet(nom, t, x, pieds, miroir, gris) {
    const l = OCTET.anims[nom].images;
    let q = (t * 1000) % l.reduce((n, m) => n + m.ms, 0),
      i = 0;
    while (q >= l[i].ms) q -= l[i++].ms;
    c.save();
    c.translate(Math.round(x), Math.round(pieds));
    if (miroir) c.scale(-1, 1);
    c.scale(0.62, 0.62);
    if (gris) c.filter = 'grayscale(1)';
    c.drawImage(image(l[i]), -32, -62);
    c.restore();
  }
  const R = (x, y, w, h, k) => {
    c.fillStyle = k;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const rond = (x, y, r, k) => {
    c.fillStyle = k;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  };
  const ovale = (x, y, rx, ry, k) => {
    c.fillStyle = k;
    c.beginPath();
    c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU);
    c.fill();
  };
  let graine = 1;
  const r = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const hasard = Math.random;

  // ═════ les écritures animées (effets du Studio SICA) ═════
  const GLYPHES = '!@#$%&*+=?01ABCDEF<>/\\';
  function ecrire(txt, x, y, taille, k, effet, p, align = 'center') {
    c.font = `${taille}px VT323, monospace`;
    const l = c.measureText('M').width,
      n = txt.length,
      x0 = align === 'center' ? x - (n * l) / 2 : align === 'right' ? x - n * l : x,
      base = c.globalAlpha;
    for (let i = 0; i < n; i++) {
      let ch = txt[i],
        kk = k,
        dx = 0,
        dy = 0,
        a = 1;
      const g = ((i * 7919) % 97) / 97;
      if (effet === 'typewriter' && p * n * 1.05 < i) continue;
      if (effet === 'decrypt' && p < 0.25 + g * 0.65) {
        ch = ch === ' ' ? ' ' : GLYPHES[(i + Math.floor(s.t * 24)) % GLYPHES.length];
        kk = '#5a7f86';
      }
      if (effet === 'errorcorrect' && p < 0.7 && g < 0.3 && ch !== ' ') {
        if (p < 0.35 + g) {
          ch = GLYPHES[(i * 3 + Math.floor(s.t * 10)) % GLYPHES.length];
          kk = '#ff5f7a';
        } else kk = '#7dff9a';
      }
      if (effet === 'crumble') {
        const q = Math.max(0, p * 1.6 - g * 0.6);
        dy = q * q * 90;
        dx = (g - 0.5) * q * 30;
        a = Math.max(0, 1 - q * 1.2);
        if (q > 0 && ch !== ' ') kk = '#8a5cff';
      }
      c.globalAlpha = base * a;
      c.fillStyle = kk;
      c.fillText(ch, x0 + i * l + dx, y + dy);
    }
    c.globalAlpha = base;
  }

  // ═════ le dessin ═════
  const couleur = () => s.bits[0] || s.fin;
  const K = (vif, gris) => (couleur() ? vif : gris);
  function fond() {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, K('#120d2e', '#141414'));
    g.addColorStop(0.6, K('#0b0820', '#0c0c0c'));
    g.addColorStop(1, K('#06040c', '#050505'));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    let off = -(s.cam * 0.3) % 44; // baies lointaines
    for (let i = -1; i < 13; i++) {
      const x = off + i * 44;
      R(x + 4, 70, 34, 150, K('#140f2a', '#151515'));
      for (let j = 0; j < 12; j++) {
        graine = (i + Math.floor((s.cam * 0.3) / 44)) * 53 + j;
        if (r() < 0.35) R(x + 30, 76 + j * 12, 1, 1, K('#3b6fa0', '#444'));
      }
    }
    for (let k = 0; k < 3; k++) {
      c.fillStyle = K('rgba(120,90,255,.05)', 'rgba(200,200,200,.03)');
      c.fillRect(0, 150 + k * 22 + Math.sin(s.t * 0.5 + k) * 4, W, 10);
    }
    off = -(s.cam * 0.6) % 72; // baies proches : étiquettes, voyants, ventilateurs
    for (let i = -1; i < 9; i++) {
      const x = off + i * 72,
        n = i + Math.floor((s.cam * 0.6) / 72);
      R(x + 6, 46, 54, 184, K('#1d1740', '#1c1c1c'));
      R(x + 8, 48, 50, 180, K('#100c24', '#101010'));
      R(x + 14, 52, 26, 6, K('#2a2350', '#2a2a2a'));
      ecrire(
        `3615-${String(Math.abs(n) % 40).padStart(2, '0')}`,
        x + 27,
        57,
        7,
        K('#7a6ac0', '#666'),
        'typewriter',
        1,
      );
      for (let j = 0; j < 9; j++) {
        R(x + 12, 64 + j * 16, 30, 3, K('#2a2350', '#262626'));
        graine = n * 31 + j + 1000;
        const on = r() < 0.55 && Math.sin(s.t * (2 + (j % 4)) + n * j) > -0.3;
        if (on)
          R(x + 46, 64 + j * 16, 2, 2, K(['#5ffbee', '#7dff9a', '#ffd65a', '#ff5fa2'][(n + j) & 3], '#aaa'));
      }
      const a = s.t * (s.bits[2] ? 8 : 0) + n;
      for (let k = 0; k < 4; k++) {
        const an = a + (k * Math.PI) / 2;
        R(x + 33 + Math.cos(an) * 5 - 1, 212 + Math.sin(an) * 5 - 1, 2, 2, K('#3b3370', '#333'));
      }
      rond(x + 33, 212, 2, K('#5ffbee55', '#555'));
    }
    if (s.etape < 0 && Math.sin(s.t * 0.6) > 0.5)
      for (const d of [0, 16]) ovale(400 + d + Math.sin(s.t) * 14, 40, 3, 6, '#efe6ff44');
  }
  function plafond(a, b) {
    // chemins de câbles, néons (certains en panne), câbles qui pendent
    R(a, 0, b - a, PLAF, K('#0c0a18', '#0c0c0c'));
    R(a, PLAF - 4, b - a, 4, K('#2a2350', '#2a2a2a'));
    for (let x = Math.floor(a / 160) * 160; x < b; x += 160) {
      graine = x * 7 + 11;
      const panne = r() < 0.35,
        on = !panne || Math.sin(s.t * 23 + x) > 0.3;
      R(x + 40, PLAF, 50, 3, on ? K('#d9f7ff', '#ddd') : '#333');
      if (on) {
        const g = c.createLinearGradient(0, PLAF, 0, SOL);
        g.addColorStop(0, K('rgba(160,230,255,.10)', 'rgba(220,220,220,.08)'));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(x + 40, PLAF + 3);
        c.lineTo(x + 90, PLAF + 3);
        c.lineTo(x + 120, SOL);
        c.lineTo(x + 10, SOL);
        c.fill();
      }
      c.strokeStyle = K('#2b2650', '#2b2b2b');
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x + 100, PLAF);
      c.quadraticCurveTo(x + 130, PLAF + 26, x + 160, PLAF);
      c.stroke();
      c.lineWidth = 1;
    }
  }
  function monde() {
    plafond(s.cam - 10, s.cam + W + 10);
    for (const [a, b] of PICS) {
      // (25/12) pics de données effacées sous le plafond
      if (b < s.cam - 20 || a > s.cam + W + 20) continue;
      R(a - 4, PLAF - 4, b - a + 8, 4, K('#ff5f7a', '#999'));
      for (let x = a; x < b; x += 10) {
        graine = x * 17 + 3;
        const h = PICS_BAS - PLAF - 12 + r() * 12,
          lu = Math.sin(s.t * 3 + x * 0.3) > 0.6;
        c.fillStyle = K('#1b0f33', '#1a1a1a');
        c.beginPath();
        c.moveTo(x, PLAF);
        c.lineTo(x + 5, PLAF + h);
        c.lineTo(x + 10, PLAF);
        c.fill();
        c.strokeStyle = K(lu ? '#ff5fa2' : '#8a5cff', '#888');
        c.beginPath();
        c.moveTo(x, PLAF);
        c.lineTo(x + 5, PLAF + h);
        c.stroke();
        if (lu) R(x + 4, PLAF + h - 2, 2, 2, '#ffd0e4');
      }
    }
    for (const [a, b] of SOLS) {
      R(a, SOL, b - a, 40, K('#1a1430', '#1a1a1a'));
      R(a, SOL, b - a, 2, K('#5ffbee', '#888'));
      for (let x = a; x < b; x += 16) {
        R(x, SOL + 2, 1, 38, '#ffffff0d');
        R(x + 3, SOL + 6, 10, 1, K('#5ffbee22', '#ffffff10'));
      }
    }
    for (const [a, b] of [...TROUS, PONT])
      for (let y = SOL; y < H; y += 6)
        for (let x = a; x < b; x += 6) {
          graine = x * 13 + y;
          if (r() < 0.1) R(x, y + Math.sin(s.t * 3 + x) * 2, 3, 2, '#8a5cff66');
        }
    if (s.bits[0]) {
      R(PONT[0], SOL, PONT[1] - PONT[0], 5, '#ff5fa2');
      R(PONT[0], SOL + 5, PONT[1] - PONT[0], 3, '#a8326a');
      for (let x = PONT[0]; x < PONT[1]; x += 14) R(x, SOL + 5, 2, 10, '#a8326a');
    } else {
      c.strokeStyle = '#666';
      c.setLineDash([3, 3]);
      c.strokeRect(PONT[0] + 0.5, SOL + 0.5, PONT[1] - PONT[0], 5);
      c.setLineDash([]);
    }
    R(MUR.x, MUR.y, MUR.w, SOL - MUR.y, K('#241d48', '#242424'));
    R(MUR.x, MUR.y, MUR.w, 2, K('#5ffbee', '#888'));
    for (let j = 0; j < 7; j++) {
      R(MUR.x + 5, MUR.y + 10 + j * 15, 22, 2, '#ffffff14');
      R(MUR.x + 31, MUR.y + 10 + j * 15, 2, 2, K('#ffd65a', '#aaa'));
    }
    for (const [a, b, y] of PLATS) {
      R(a, y, b - a, 5, K('#5ffbee', '#999'));
      R(a, y + 5, b - a, 3, K('#2a8f88', '#555'));
      R(a + 4, y + 8, 2, 6, K('#2a8f8899', '#444'));
      R(b - 6, y + 8, 2, 6, K('#2a8f8899', '#444'));
    }
    const figee = !s.bits[2];
    for (const z of T.rayons(s)) {
      for (let x = z.a; x < z.b; x += 3) {
        graine = x + Math.floor(s.t * 30) * (figee ? 0 : 1);
        R(
          x,
          z.y - 2 + (figee ? 0 : (r() - 0.5) * 4),
          2,
          4,
          figee ? '#bfe9ff' : r() < 0.5 ? '#fff' : '#9aa4ad',
        );
      }
      if (figee) R(z.a, z.y + 2, z.b - z.a, 1, '#5ffbee');
    }
    for (const g of s.pluie) {
      if (s.bits[0]) {
        R(g.x - 1, g.y - 5, 3, 8, '#b48cff');
        R(g.x, g.y - 4, 1, 3, '#efe6ff');
      } else R(g.x, g.y - 5, 1, 8, '#555');
    }
    COURTS.forEach((x, i) => {
      // câble cassé qui pend, flaque, arc électrique
      const e = T.tempsAvance(s) ? T.court(s, i) : 'off';
      R(x - 1, PLAF, 2, 50, '#3a3260');
      R(x - 3, PLAF + 48, 6, 4, '#777');
      ovale(x, SOL + 1, 14, 2, K('#5ffbee33', '#ffffff22'));
      if (e === 'pret')
        for (let k = 0; k < 4; k++) R(x - 4 + hasard() * 8, PLAF + 52 + hasard() * 8, 1, 1, '#ffd65a');
      if (e === 'on') {
        c.strokeStyle = '#bff6ff';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x, PLAF + 52);
        for (let y = PLAF + 60; y <= SOL; y += 12) c.lineTo(x + (hasard() - 0.5) * 12, y);
        c.stroke();
        c.strokeStyle = '#5ffbee55';
        c.lineWidth = 7;
        c.stroke();
        c.lineWidth = 1;
        rond(x, SOL, 6, '#bff6ff88');
      }
    });
    for (const p of s.paquets) {
      // paquets corrompus
      if (p.alerte > 0) {
        if (Math.floor(s.t * 12) % 2) {
          R(p.x - 6, PLAF + 2, 12, 3, '#ff5f7a');
          ecrire('!', p.x, PLAF + 14, 12, '#ff5f7a', 'typewriter', 1);
        }
        continue;
      }
      R(p.x - 7, p.y - 7, 14, 14, K('#8a5cff', '#777'));
      R(p.x - 6, p.y - 6, 12, 12, '#05030a');
      ecrire('#', p.x, p.y + 4, 11, K('#ff5fa2', '#aaa'), 'typewriter', 1);
      R(p.x - 2, p.y - 16, 4, 8, K('#8a5cff44', '#ffffff22'));
    }
    BUGS.forEach(([x], i) => {
      // insectes-bugs : scarabées glitchés, pattes, yeux rouges
      if (!s.bugs[i]) return;
      const y = T.bugY(s, i),
        p = T.tempsAvance(s) ? Math.sin(s.t * 20 + i) * 2 : 0;
      rond(x, y, 13, K('#ff5f7a1c', '#ffffff10'));
      c.strokeStyle = K('#c9a0ff', '#aaa');
      for (const d of [-1, 1])
        for (let k = -1; k <= 1; k++) {
          c.beginPath();
          c.moveTo(x + d * 4, y + k * 3);
          c.lineTo(x + d * 9, y + k * 4 + (k ? p : -p));
          c.stroke();
        }
      ovale(x, y, 6, 7, '#05030a');
      ovale(x, y - 1, 5, 6, K('#3d2a7a', '#444'));
      R(x - 0.5, y - 6, 1, 12, '#05030a');
      rond(x - 2, y - 5, 1.6, '#ff5f7a');
      rond(x + 2, y - 5, 1.6, '#ff5f7a');
      R(x - 2, y - 10, 1, 4, K('#c9a0ff', '#aaa'));
      R(x + 1, y - 10, 1, 4, K('#c9a0ff', '#aaa'));
      if (hasard() < 0.4) R(x - 8 + hasard() * 16, y - 8 + hasard() * 16, 2, 1, '#8a5cff');
    });
    DISQ.forEach(([x, y], i) => {
      if (s.disq[i]) return;
      const yy = y + Math.sin(s.t * 3 + i) * 2;
      rond(x, yy, 9, '#5ffbee18');
      R(x - 5, yy - 5, 10, 10, '#5ffbee');
      R(x - 3, yy - 5, 6, 3, '#efe6ff');
      R(x - 3, yy + 1, 6, 4, '#12091f');
    });
    if (!s.cle) {
      const y = CLE.y + Math.sin(s.t * 3) * 2;
      rond(CLE.x, y, 11, '#ffd65a33');
      R(CLE.x - 6, y - 3, 10, 7, '#2c2c3a');
      R(CLE.x - 5, y - 2, 8, 2, '#ffd65a');
      R(CLE.x + 4, y - 2, 4, 5, '#c9ced6');
    }
    terminal();
  }
  function terminal() {
    if (s.cam < ARENE - 480) return;
    R(TERMINAL - 26, SOL - 58, 52, 58, '#2a2350');
    R(TERMINAL - 22, SOL - 54, 44, 30, '#020a06');
    if (s.etape >= 2) {
      ecrire('REAPER', TERMINAL, SOL - 42, 10, K('#7dff9a', '#aaa'), 'decrypt', Math.min(1, s.tEtape));
      R(TERMINAL - 18, SOL - 34, 36, 4, '#0b2414');
      R(TERMINAL - 18, SOL - 34, (36 * s.charge) / 100, 4, K('#7dff9a', '#aaa'));
    } else ecrire(s.etape === 1 ? 'USB ?' : '3615', TERMINAL, SOL - 35, 10, '#3fae6a', 'typewriter', 1);
    R(PORT.x - 4, PORT.y - 3, 8, 6, '#0b0816');
    R(PORT.x - 3, PORT.y - 1, 6, 2, '#c9ced6');
    const att = s.etape === 1 || (s.etape === 2 && !s.branchee && s.clePos?.pris);
    if (att) {
      rond(PORT.x, PORT.y, 9 + Math.sin(s.t * 6) * 2, '#ffd65a33');
      if (s.tenir > 0) {
        c.strokeStyle = '#ffd65a';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(PORT.x, PORT.y, 12, -Math.PI / 2, -Math.PI / 2 + (TAU * s.tenir) / (s.etape === 1 ? 1.2 : 0.6));
        c.stroke();
        c.lineWidth = 1;
      }
    }
    if (s.branchee) {
      R(PORT.x + 4, PORT.y - 3, 10, 6, '#2c2c3a');
      R(PORT.x + 6, PORT.y - 2, 7, 2, '#ffd65a');
      if (Math.floor(s.t * 4) % 2) R(PORT.x + 12, PORT.y - 3, 2, 2, '#7dff9a');
    }
    const k = s.clePos;
    if (k && !k.pris) {
      rond(k.x, k.y, 10, '#ffd65a44');
      R(k.x - 6, k.y - 3, 10, 7, '#2c2c3a');
      R(k.x - 5, k.y - 2, 8, 2, '#ffd65a');
      R(k.x + 4, k.y - 2, 4, 5, '#c9ced6');
    }
    if (s.bonus) {
      const b = s.bonus,
        y = b.y + Math.sin(s.t * 4) * 3,
        cl = b.t > 4.5 && Math.floor(s.t * 8) % 2;
      if (!cl) {
        rond(b.x, y, 14 + Math.sin(s.t * 6) * 2, '#5ffbee22');
        c.fillStyle = '#5ffbee';
        c.beginPath();
        c.moveTo(b.x, y - 9);
        c.lineTo(b.x + 8, y - 5);
        c.lineTo(b.x + 7, y + 3);
        c.lineTo(b.x, y + 9);
        c.lineTo(b.x - 7, y + 3);
        c.lineTo(b.x - 8, y - 5);
        c.fill();
        c.fillStyle = '#0b3a3a';
        c.beginPath();
        c.moveTo(b.x, y - 5);
        c.lineTo(b.x + 4, y - 3);
        c.lineTo(b.x + 4, y + 2);
        c.lineTo(b.x, y + 5);
        c.lineTo(b.x - 4, y + 2);
        c.lineTo(b.x - 4, y - 3);
        c.fill();
        R(b.x - 1, y - 3, 2, 6, '#5ffbee');
      }
    }
    if (s.bouclier > 0) {
      const a = 0.35 + Math.sin(s.t * 12) * 0.1;
      c.strokeStyle = `rgba(95,251,238,${a + 0.3})`;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(TERMINAL + 6, SOL, 44, Math.PI, 0);
      c.stroke();
      c.fillStyle = `rgba(95,251,238,${a * 0.35})`;
      c.fill();
      c.lineWidth = 1;
    }
    PRISES.forEach(([px, py], i) => {
      // arrachée : le câble claque et se rétracte dans le Silence, avec des étincelles
      R(px - 7, py - 6, 14, 12, '#2a2350');
      R(px - 4, py - 3, 8, 6, s.prises[i] >= 1 ? '#222' : '#8a5cff');
      const ex = BORD + 8,
        ey = 110 + i * 34;
      if (s.prises[i] >= 1) {
        const q = Math.min(1, (s.t - s.arrache[i]) / 0.7);
        if (q >= 1 || s.fin) return;
        const hx = px + (ex - px) * q,
          hy = py + (ey - py) * q - Math.sin(q * Math.PI) * 40;
        c.strokeStyle = '#8a5cff';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(hx, hy);
        c.quadraticCurveTo((hx + ex) / 2, Math.max(hy, ey) + 20 * (1 - q), ex, ey);
        c.stroke();
        c.lineWidth = 1;
        R(hx - 3, hy - 3, 6, 6, '#c9ced6');
        for (let j = 0; j < 4; j++) R(hx - 6 + hasard() * 12, hy - 6 + hasard() * 12, 2, 2, '#ffd65a');
        return;
      }
      const tire = s.prises[i],
        tr = tire * 4 * Math.sin(s.t * 40);
      c.strokeStyle = `rgba(138,92,255,${0.6 + Math.sin(s.t * 6 + i) * 0.3})`;
      c.lineWidth = 2 + tire * 2;
      c.beginPath();
      c.moveTo(px + tr, py);
      c.bezierCurveTo(px + 30, py - 30 + i * 10, ex - 60, ey + 20, ex, ey);
      c.stroke();
      c.lineWidth = 1;
      for (let j = 0; j < 3; j++) {
        const q = (s.t * 0.8 + j / 3 + i * 0.2) % 1;
        rond(px + (ex - px) * q, py + (ey - py) * q - Math.sin(q * Math.PI) * 10, 1.5, '#efe6ff');
      }
      if (tire > 0)
        for (let j = 0; j < 3; j++) R(px - 5 + hasard() * 10, py - 8 + hasard() * 6, 1, 1, '#ffd65a');
      if (s.etape === 0 && Math.hypot(s.x - px, s.y - 14 - py) < 24) {
        ecrire('E', px, py - 10, 12, '#ffd65a', 'typewriter', 1);
        if (tire > 0) {
          R(px - 10, py + 8, 20, 3, '#2a2342');
          R(px - 10, py + 8, 20 * tire, 3, '#ffd65a');
        }
      }
    });
  }
  function silence() {
    if (s.etape < 0 && s.noir > s.cam - 200) {
      // le mur noir qui poursuit : yeux qui suivent Octet, bouche, vrilles
      const x = s.noir;
      c.fillStyle = '#05030a';
      c.beginPath();
      c.moveTo(x - 600, 0);
      c.lineTo(x, 0);
      for (let y = 0; y <= H; y += 8) {
        graine = y + Math.floor(s.t * 10);
        c.lineTo(x + Math.sin(y * 0.05 + s.t * 3) * 7 + (r() - 0.5) * 7, y);
      }
      c.lineTo(x - 600, H);
      c.fill();
      for (let k = 0; k < 5; k++) {
        const y = 50 + k * 42,
          l = 18 + Math.sin(s.t * 3 + k * 1.7) * 14;
        c.strokeStyle = '#05030a';
        c.lineWidth = 4 - (k % 2);
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + l * 0.6, y - 10, x + l, y + Math.sin(s.t * 5 + k) * 8);
        c.stroke();
      }
      c.lineWidth = 1;
      for (let k = 0; k < 24; k++) {
        graine = k * 9 + Math.floor(s.t * 10);
        R(x - 14 + r() * 26, r() * H, 3, 2, K('#8a5cff', '#777'));
      }
      const ey = Math.max(70, Math.min(170, s.y - 60)),
        cl = Math.sin(s.t * 1.3) > 0.96 ? 0.15 : 1;
      for (const d of [-14, 14]) {
        ovale(x - 26 + d, ey, 7, 15 * cl, '#efe6ff');
        ovale(x - 24 + d, ey + 2, 2.5, 5 * cl, '#05030a');
      }
      c.strokeStyle = '#efe6ff66';
      c.beginPath();
      c.moveTo(x - 46, ey + 34);
      for (let k = 0; k <= 8; k++)
        c.lineTo(x - 46 + k * 5, ey + 34 + (k % 2 ? 4 : -2) * (1 + Math.sin(s.t * 4)));
      c.stroke();
    }
    if (s.cam < ARENE - 300) return;
    const k = s.fin ? Math.min(1, (s.t - s.fin) / 2.5) : 0,
      tremble = s.cri > 0 ? Math.sin(s.t * 60) * 3 : 0;
    if (k < 1) {
      // la grande masse du cœur
      const bx = (y) => BORD + Math.sin(y * 0.04 + s.t * 2) * 8 + tremble;
      c.fillStyle = '#05030a';
      c.beginPath();
      c.moveTo(ARENE + 500, 0);
      c.lineTo(bx(0), 0);
      for (let y = 0; y <= H; y += 8) {
        graine = y + Math.floor(s.t * 10);
        c.lineTo(bx(y) + (r() - 0.5) * 6, y);
      }
      c.lineTo(ARENE + 500, H);
      c.fill();
      for (let j = 0; j < 30; j++) {
        graine = j * 17 + Math.floor(s.t * 9);
        const y = r() * H;
        R(
          bx(y) - 10 + r() * 30,
          y,
          2 + r() * 6,
          2 + r() * 3,
          j % 3 ? '#05030a' : s.cri ? '#ff5fa2' : K('#8a5cff', '#666'),
        );
      }
      const fer = s.cri > 0 ? 0.2 : 1;
      for (const d of [0, 34]) {
        ovale(
          BORD + 50 + d + tremble,
          120 + Math.sin(s.t * 2) * 5,
          9,
          20 * fer + Math.sin(s.t * 9) * 2,
          '#efe6ff',
        );
        if (fer === 1) ovale(BORD + 47 + d + tremble, 124, 3, 7, '#05030a');
      }
      if (s.cri > 0) {
        c.strokeStyle = '#efe6ff';
        c.beginPath();
        c.ellipse(BORD + 68, 170, 16, Math.max(0.1, 10 * s.cri), 0, 0, TAU);
        c.stroke();
      }
      if (k > 0)
        for (let y = 0; y < H; y += 4)
          for (let x = BORD - 14; x < ARENE + 480; x += 4) {
            graine = x * 7 + y * 13;
            if (r() < k * 1.2) R(x, y, 4, 4, '#141036');
          }
      if (s.fin)
        ecrire('SILENCE.EXE', BORD + 60, 70, 18, '#efe6ff', 'crumble', Math.min(1, (s.t - s.fin - 0.3) / 2));
    }
    const cg = s.etape >= 1 ? 1 : s.prises.every((p) => p >= 1) ? Math.min(1, s.cage / 1.2) : 0;
    if (cg > 0 && (!s.fin || s.t - s.fin < 3)) {
      // la cage de quarantaine
      c.save();
      c.globalAlpha = s.fin ? Math.max(0, 1 - (s.t - s.fin - 2)) : 1;
      const bas = 30 + cg * (SOL - 30);
      c.strokeStyle = '#ffd65a';
      c.lineWidth = 2;
      for (let x = BORD - 16; x <= ARENE + 480; x += 14) {
        c.beginPath();
        c.moveTo(x, 20);
        c.lineTo(x, bas);
        c.stroke();
      }
      c.strokeRect(BORD - 16, 20, 150, bas - 20);
      if (cg >= 1) {
        R(BORD, 26, 96, 12, '#ffd65a');
        ecrire('QUARANTAINE', BORD + 48, 36, 10, '#12091f', 'typewriter', 1);
      }
      c.restore();
    }
  }
  function attaques() {
    const vu = s.bits[0] ? 1 : 0.22; // sans couleur : ses attaques sont presque invisibles
    c.save();
    c.globalAlpha = vu;
    for (const f of s.frappes) {
      if (f.t < 0.9) {
        c.strokeStyle = '#ff5f7a';
        c.setLineDash([4, 4]);
        c.strokeRect(f.x - 10.5, PLAF + 0.5, 21, SOL - PLAF);
        c.setLineDash([]);
        if (Math.floor(f.t * 10) % 2) ecrire('!', f.x, PLAF + 16, 14, '#ff5f7a', 'typewriter', 1);
      } else {
        const q = Math.min(1, (f.t - 0.9) / 0.12),
          a = Math.max(0, 1 - Math.max(0, f.t - 1.25) / 0.35);
        c.globalAlpha = vu * a;
        const h = (SOL - PLAF) * q;
        R(f.x - 10, PLAF, 20, h, '#05030a');
        R(f.x - 11, PLAF, 2, h, '#8a5cff');
        R(f.x + 9, PLAF, 2, h, '#8a5cff');
        for (let j = 0; j < 3; j++) R(f.x - 9 + j * 7, PLAF + h - 2, 4, 8, '#05030a');
        c.globalAlpha = vu;
      }
    }
    for (const b of s.boules) {
      rond(b.x, b.y, 8, '#8a5cff');
      rond(b.x, b.y, 6, '#05030a');
      rond(b.x - 2, b.y - 2, 1, '#efe6ff');
    }
    for (const o of s.ondes) {
      // onde de silence : une vague de parasites
      const crete = (i) => SOL - Math.sin((i / 16) * Math.PI) * 16 + Math.sin(s.t * 40 + i) * 1.5;
      c.fillStyle = '#05030a';
      c.beginPath();
      c.moveTo(o.x - 16, SOL);
      for (let i = 0; i <= 16; i++) c.lineTo(o.x - 16 + i * 2, crete(i));
      c.fill();
      c.strokeStyle = '#ff5fa2';
      c.lineWidth = 1.5;
      c.beginPath();
      for (let i = 0; i <= 16; i++) c.lineTo(o.x - 16 + i * 2, crete(i));
      c.stroke();
      c.lineWidth = 1;
      for (let i = 0; i < 4; i++) R(o.x - 10 + hasard() * 20, SOL - 20 - hasard() * 8, 2, 1, '#ff5fa2');
    }
    for (const v of s.vers) {
      // vers Creeper : anneaux verts, gros yeux
      for (let i = 4; i >= 0; i--) {
        const sx = v.x + i * 5,
          sy = SOL - 5 - Math.abs(Math.sin(v.t * 9 - i * 0.8)) * 3;
        rond(sx, sy, i ? 4 : 5.5, '#7dff9a');
        rond(sx, sy, i ? 3 : 4.5, i % 2 ? '#2e8a4c' : '#1d6b39');
      }
      const hy = SOL - 6 - Math.abs(Math.sin(v.t * 9)) * 3;
      rond(v.x - 2, hy - 2, 2, '#fff');
      rond(v.x + 2, hy - 2, 2, '#fff');
      R(v.x - 2.5, hy - 2, 1, 1, '#05030a');
      R(v.x + 1.5, hy - 2, 1, 1, '#05030a');
      R(v.x - 3, hy + 2, 6, 1, '#05030a');
    }
    c.restore();
    for (const e of s.eclats) {
      c.globalAlpha = Math.max(0, e.v);
      R(e.x - 1, e.y - 1, 3, 3, e.k);
    }
    c.globalAlpha = 1;
  }
  function interface_() {
    if (s.titre) {
      const k = (s.t - s.titre.t0) / 3;
      if (k < 1.3) {
        c.save();
        c.globalAlpha = Math.min(1, Math.max(0, 1.3 - k) * 2);
        R(0, 52, W, 26, '#05030acc');
        ecrire(s.titre.txt, W / 2, 72, 22, '#5ffbee', s.titre.effet, Math.min(1, k * 1.6));
        c.restore();
      }
    }
    if (s.etape === 2 && !s.fin) {
      // la fenêtre de REAPER
      const x = 6,
        y = 84,
        w = 70,
        gris = !s.bits[0];
      R(x, y, w, 27, '#020a06e8');
      c.strokeStyle = gris ? '#666' : '#3fae6a';
      c.strokeRect(x + 0.5, y + 0.5, w, 27); // (24/12) fenêtre réduite : petite mais lisible
      ecrire(
        'REAPER',
        x + 3,
        y + 8,
        8,
        gris ? '#999' : '#7dff9a',
        'typewriter',
        Math.min(1, s.tEtape / 1.5),
        'left',
      );
      ecrire(`${Math.floor(s.charge)} %`, x + w - 3, y + 8, 8, '#7dff9a', 'typewriter', 1, 'right');
      ecrire(
        !s.branchee ? 'CLÉ ARRACHÉE !' : !s.bits[2] ? 'figé…' : 'suppression…',
        x + 3,
        y + 16,
        7,
        s.branchee && s.bits[2] ? '#3fae6a' : '#ffd65a',
        'typewriter',
        1,
        'left',
      );
      R(x + 3, y + 20, w - 6, 4, '#0b2414');
      R(x + 3, y + 20, ((w - 6) * s.charge) / 100, 4, gris ? '#999' : '#7dff9a');
    }
    if (!s.bits[2] && !s.fin) {
      c.fillStyle = '#5ffbee14';
      c.fillRect(0, 0, W, H);
    }
    if (!s.fin) return;
    const k = s.t - s.fin;
    if (k < 0.5) {
      c.fillStyle = `rgba(255,255,255,${0.9 - k * 1.8})`;
      c.fillRect(0, 0, W, H);
    }
    if (k > 1.6 && k < 4.2) {
      const vx = Math.min(W, ((k - 1.6) / 2) * W);
      c.globalCompositeOperation = 'saturation';
      R(vx, 0, W - vx, H, '#808080');
      c.globalCompositeOperation = 'source-over';
      R(vx - 2, 0, 4, H, '#5ffbee');
    }
    if (k > 4) {
      R(0, 92, W, 92, '#05030ad0');
      ecrire('0 1 0 0 1 1 1 1', W / 2, 128, 34, '#5ffbee', 'decrypt', Math.min(1, (k - 4) / 1.8));
    }
    if (k > 5.8)
      ecrire('= « O »  comme Octet', W / 2, 150, 16, '#ffd65a', 'errorcorrect', Math.min(1, (k - 5.8) / 1.2));
    if (k > 7) ecrire(CAMILLE, W / 2, 172, 12, '#c8ffd6', 'decrypt', Math.min(1, (k - 7) / 3));
    // (24/12, idée de Sica) le Silence lâche un dossier : il tombe en brillant sur Octet, qui le récupère
    if (k > 10.2 && !s.dossierPris) {
      const p = Math.min(1, (k - 10.2) / 1.2),
        ox = s.x - s.cam,
        y = -20 + (s.y - 40 + 20) * (1 - (1 - p) ** 2),
        a = Math.sin(k * 6) * 0.15;
      c.save();
      c.globalAlpha = 0.35 + Math.sin(k * 10) * 0.15;
      c.fillStyle = '#ffd65a';
      c.beginPath();
      c.arc(ox, y, 16, 0, 7);
      c.fill();
      c.globalAlpha = 1;
      c.translate(ox, y);
      c.rotate(a);
      R(-11, -7, 9, 3, '#c9a24a');
      R(-11, -5, 22, 14, '#e8c070');
      R(-11, -5, 22, 2, '#f6dc9a');
      R(-6, 0, 12, 1, '#8a6a2a');
      R(-6, 3, 9, 1, '#8a6a2a');
      c.restore();
      if (p >= 1) {
        s.dossierPris = true;
        window.Sons?.jouer?.('trouve');
        window.Sons?.jouer?.('message');
        window.Effets?.jouer('confettis', s.x, s.y - 40, 1.2); // (26/12) confettis + « message » quand le dossier tombe sur Octet
        $('toast-dossier').hidden = false;
        $('toast-dossier').classList.remove('sort');
        void $('toast-dossier').offsetWidth;
        $('toast-dossier').classList.add('sort');
        try {
          localStorage.setItem('octet-dossiers-camille', '1');
        } catch (_) {}
      }
    }
  }
  function dessiner() {
    graine = 1;
    c.save();
    if (s.secousse > 0)
      c.translate(((hasard() - 0.5) * 6 * s.secousse) / 0.3, ((hasard() - 0.5) * 6 * s.secousse) / 0.3);
    fond();
    c.save();
    c.translate(-Math.round(s.cam), 0);
    monde();
    silence();
    attaques();
    window.Effets?.dessiner(c);
    const tire = s.etape === 0 && s.prises.some((p) => p > 0 && p < 1),
      pres = tire || (tenu.action && s.tenir > 0);
    const nom = s.fin
      ? 'content'
      : pres
        ? 'branche'
        : s.inv > 0.9
          ? 'peur'
          : s.dash > 0
            ? 'fonce'
            : !s.bits[1]
              ? 'vole'
              : !s.sol
                ? s.vy < 0
                  ? 'saute'
                  : 'tombe'
                : Math.abs(s.vx) > 15
                  ? 'marche'
                  : 'repos';
    if (!(s.inv > 0 && Math.floor(s.t * 20) % 2))
      octet(nom, s.t, s.x + (tire ? Math.sin(s.t * 50) : 0), s.y + 2, s.sens > 0, !couleur());
    if (s.bouclier > 0) {
      const a = Math.min(1, s.bouclier);
      c.strokeStyle = `rgba(95,251,238,${0.5 + Math.sin(s.t * 14) * 0.2})`;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(s.x, s.y - 16, 22, 0, TAU);
      c.stroke();
      c.fillStyle = 'rgba(95,251,238,.12)';
      c.fill();
      c.strokeStyle = '#ffffff';
      c.beginPath();
      c.arc(s.x, s.y - 16, 25, -Math.PI / 2, -Math.PI / 2 + (TAU * s.bouclier) / 3);
      c.stroke();
      c.lineWidth = 1;
    }
    if (!s.bits[1] || s.vol < s.volMax - 0.05) {
      // (25/12) jauge d'énergie de vol au-dessus d'Octet
      const q = s.vol / s.volMax,
        k = q < 0.3 ? '#ff5f7a' : '#5ffbee';
      R(s.x - 13, s.y - 52, 26, 4, '#05030acc');
      R(s.x - 12, s.y - 51, 24 * q, 2, K(k, '#ccc'));
    }
    if (s.cle && !s.branchee && !s.clePos && !s.fin) {
      R(s.x - 4, s.y - 44, 8, 5, '#2c2c3a');
      R(s.x - 3, s.y - 43, 5, 2, '#ffd65a');
      R(s.x + 4, s.y - 43, 3, 3, '#c9ced6');
    }
    c.restore();
    interface_();
    c.restore();
  }
  function barre() {
    [...$('batterie').children].forEach((b, i) => b.classList.toggle('vide', i >= s.bat));
    ['c', 'v', 'b'].forEach((k, i) => $('bit-' + k).classList.toggle('eteint', !s.bits[i]));
    $('o-cle').hidden = !s.cle;
    $('disq').textContent = `💾 ${s.disq.filter(Boolean).length}/${DISQ.length}`;
    $('lieu').textContent = ZONES[Math.max(0, s.zone)][1].toLowerCase().replace(/^./, (m) => m.toUpperCase());
    $('etapes').hidden = s.etape < 0;
    [...$('etapes').children].forEach((e, i) => {
      e.classList.toggle('faite', i < s.etape || !!s.fin);
      e.classList.toggle('active', i === s.etape && !s.fin);
    });
  }

  // ═════ ce que disent les règles (s.bruit) : un son, un message, des éclats ═════
  let minuterie = 0;
  function dire(t, ms = 5200) {
    clearTimeout(minuterie);
    $('message').hidden = false;
    $('message').textContent = t;
    minuterie = setTimeout(() => {
      $('message').hidden = true;
    }, ms);
  }
  const eclater = (x, y, n, k) => {
    for (let i = 0; i < n; i++)
      s.eclats.push({
        x,
        y,
        vx: (hasard() - 0.5) * 240,
        vy: (hasard() - 0.8) * 220,
        v: 1,
        k: k || ['#5ffbee', '#ffd65a', '#ff5fa2', '#7dff9a'][i % 4],
      });
  };
  function bruits() {
    for (const [q, a, b, n, k] of s.bruit.splice(0)) {
      if (q === 'dire') dire(a, b);
      else if (q === 'son') window.Sons?.jouer?.(a);
      else if (q === 'eclat') eclater(a, b, n, k);
      else if (q === 'effet') window.Effets?.jouer(a, b, n, k, { vitesse: 1.3 });
    }
  }

  // ═════ les écrans ═════
  const duree = (t) => `${(t / 60) | 0}:${String((t % 60) | 0).padStart(2, '0')}`;
  function ecran(nom) {
    etat = nom;
    for (const k of ['debut', 'pause', 'fin']) $(k).hidden = k !== nom;
    $('barre').hidden = $('bouton-pause').hidden = nom === 'debut' || nom === 'fin';
    if (nom === 'debut' || nom === 'fin') $('message').hidden = true;
    window.Sons?.pause?.(nom === 'pause');
    document.querySelector(`#${nom} button:not([hidden])`)?.focus();
  }
  function jouer() {
    s = T.nouvelEtat({ facile: Aventure.difficulte() === 'facile', graine: ((Math.random() * 1e9) | 0) + 1 });
    s.cam = 0;
    s.eclats = [];
    $('batterie').replaceChildren(...Array.from({ length: s.batMax }, () => document.createElement('i')));
    for (const k in tenu) tenu[k] = false;
    window.Sons?.demarrer?.();
    window.Sons?.danger?.(true);
    document.activeElement?.blur();
    ecran('jeu');
  }
  function finir() {
    const et = T.etoiles(s);
    if (et) Progres.garder('silence', et);
    $('etoiles-fin').textContent = Progres.texte(et);
    $('f-temps').textContent = duree(s.fin);
    $('f-chutes').textContent = s.morts;
    $('f-touches').textContent = s.coups;
    $('f-disq').textContent = `${s.disq.filter(Boolean).length}/${DISQ.length}`;
    $('conseil').textContent =
      et === 3
        ? "Les 3 étoiles : le Silence n'a jamais eu une chance !"
        : s.morts
          ? 'Pour une étoile de plus : finis sans retourner au repère.'
          : 'Pour une étoile de plus : ramasse les 12 disquettes.';
    ecran('fin');
    window.Sons?.danger?.(false);
    $('vers-camille').href = Aventure.avecProgres('camille.html');
    $('vers-camille').hidden = !s.dossierPris; // le bouton des dossiers (s'ouvre dans un autre onglet)
    setTimeout(() => {
      $('toast-dossier').hidden = true;
    }, 5000);
    Aventure.terminer(document.querySelector('#fin .carte-fin'), 'aventure.html');
    // les 8 fragments retrouvés : 2,5 s après la carte de fin, Octet demande à être adopté
    $('adopter').hidden = Aventure.fragments() !== 8;
    $('adopter').onclick = () =>
      window.Adoption?.proposer(
        document.querySelector('#fin')?.parentElement || document.body,
        '..',
        s.dossierPris ? Aventure.avecProgres('camille.html') : null,
      ); // (26/12) rouvrir après « Plus tard »
    if (Aventure.actif() && Aventure.fragments() === 8)
      setTimeout(
        () =>
          window.Adoption?.proposer(
            document.querySelector('#fin')?.parentElement || document.body,
            '..',
            s.dossierPris ? Aventure.avecProgres('camille.html') : null,
          ),
        2500,
      );
  }

  // ═════ les touches : flèches (↑ saute, ↓ descend), Espace, lettres par caractère (AZERTY et QWERTY) ═════
  const FLECHES = { ArrowLeft: 'gauche', ArrowRight: 'droite', ArrowUp: 'haut', ArrowDown: 'bas' };
  addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
    if (ev.code === 'Escape' && !ev.repeat && (etat === 'jeu' || etat === 'pause'))
      return ecran(etat === 'jeu' ? 'pause' : 'jeu');
    const l = ev.key.toLowerCase();
    if (l === 'm' && !ev.repeat) window.Sons?.muet?.();
    if (etat !== 'jeu') return;
    if (ev.code in FLECHES) {
      tenu[FLECHES[ev.code]] = true;
      if (!ev.repeat && ev.code === 'ArrowUp') appui.saut = true;
      if (!ev.repeat && ev.code === 'ArrowDown') appui.bas = true;
    } else if (l === 'e' || ev.code === 'Enter') {
      if (!ev.repeat) appui.action = true;
      tenu.action = true;
    } else if (ev.repeat) {
      if (ev.code === 'Space' || 'xcvb'.includes(l)) ev.preventDefault();
      return;
    } else if (ev.code === 'Space') appui.saut = true;
    else if (l === 'x') appui.dash = true;
    else if (l === 'c') T.basculer(s, 0);
    else if (l === 'v') T.basculer(s, 1);
    else if (l === 'b') T.basculer(s, 2);
    else return;
    ev.preventDefault();
  });
  addEventListener('keyup', (ev) => {
    if (ev.code in FLECHES) tenu[FLECHES[ev.code]] = false;
    if (ev.key.toLowerCase() === 'e' || ev.code === 'Enter') tenu.action = false;
  });
  addEventListener('blur', () => {
    for (const k in tenu) tenu[k] = false;
    if (etat === 'jeu') ecran('pause');
  });
  $('jouer').onclick = $('rejouer').onclick = $('recommencer').onclick = jouer;
  $('reprendre').onclick = () => ecran('jeu');
  $('bouton-pause').onclick = () => ecran('pause');

  // ═════ la boucle ═════ (à l'accueil : le couloir du Silence, un court-circuit, un insecte)
  s = T.nouvelEtat();
  Object.assign(s, {
    x: 2750,
    y: SOL - 60,
    sol: true,
    cam: 2600,
    zone: 4,
    noir: 2610,
    cle: true,
    eclats: [],
  });
  let avant = performance.now(),
    reste = 0;
  function boucle(m) {
    reste = Math.min(0.1, reste + (m - avant) / 1000);
    avant = m;
    while (reste >= 1 / 120) {
      const dt = 1 / 120;
      if (etat === 'jeu') {
        T.pas(s, tenu, appui, dt);
        bruits();
        s.cam +=
          ((s.etape >= 0 ? ARENE : Math.max(0, Math.min(ARENE, s.x - 170))) - s.cam) * Math.min(1, dt * 5);
        if (s.fin && Math.abs(s.t - s.fin - 0.3) < dt / 2) window.Sons?.jouer?.('fin');
        if (s.fin && Math.abs(s.t - s.fin - 2.5) < dt / 2) window.Sons?.jouer?.('boite-musique');
        window.Effets?.avancer(dt);
        if (s.fin && s.t - s.fin > 14.8) finir();
      } else if (etat === 'debut') {
        s.t += dt;
        s.tB += dt;
      }
      for (const e of s.eclats) {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.vy += 300 * dt;
        e.v -= dt * 0.9;
      }
      s.eclats = s.eclats.filter((e) => e.v > 0);
      reste -= dt;
    }
    if (etat === 'jeu') barre();
    dessiner();
    requestAnimationFrame(boucle);
  }
  document.fonts.load('20px VT323').finally(() => requestAnimationFrame(boucle));
  Aventure.habiller();
  if (Aventure.actif() || location.hash === '#jouer') jouer();
  else ecran('debut');
  window.SilenceTest = { etat: () => s, tenu, appui, jouer, ecran, finir };
}
