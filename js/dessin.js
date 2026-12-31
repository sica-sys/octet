// Tout ce qui se voit. Les décors sont peints une seule fois, puis recollés : le jeu reste léger sans carte graphique.
const Dessin = (() => {
  const { T, LARG, HAUT } = Moteur,
    VW = 960,
    VH = 540,
    TAU = Math.PI * 2;
  const hasard = (g) => () => (g = (g * 16807) % 2147483647) / 2147483647;
  const toile = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')];
  };
  const ligne = (c, pts, coul, ep) => {
    c.strokeStyle = coul;
    c.lineWidth = ep;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  };
  const rond = (c, x, y, r, coul) => {
    c.fillStyle = coul;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  };
  const boite = (c, x, y, w, h, r, coul) => {
    c.fillStyle = coul;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };

  // Les décors sont peints à la taille exacte de l'écran : les recoller à chaque image ne coûte presque rien
  let ech = 0;
  const grande = (w, h) => {
    const [i, c] = toile(Math.ceil(w * ech), Math.ceil(h * ech));
    c.scale(ech, ech);
    return [i, c];
  };
  const coller = (c, img, x, y) => {
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(img, Math.round(x * ech), Math.round(y * ech));
    c.restore();
  };
  let fondLoin,
    fondPres,
    blocs = [],
    lueurs = {},
    aPeindre = true;

  function peindreFonds() {
    let c,
      r = hasard(1984);
    [fondLoin, c] = grande(1280, VH);
    const d = c.createLinearGradient(0, 0, 0, VH);
    d.addColorStop(0, '#0fa9ac');
    d.addColorStop(0.55, '#19cfc2');
    d.addColorStop(1, '#0c8f9c');
    c.fillStyle = d;
    c.fillRect(0, 0, 1280, VH);
    c.lineJoin = 'round';
    for (let i = 0; i < 46; i++) {
      let x = 40 + r() * 1150,
        y = r() * VH;
      const pts = [[x, y]];
      for (let k = 0; k < 3; k++) {
        if (k % 2) y += (r() < 0.5 ? -1 : 1) * (25 + r() * 70);
        else x += (r() < 0.5 ? -1 : 1) * (30 + r() * 80);
        x = Math.max(15, Math.min(1265, x));
        pts.push([x, y]);
      }
      ligne(c, pts, 'rgba(120,255,238,.38)', 3);
      rond(c, x, y, 6, 'rgba(120,255,238,.55)');
      rond(c, x, y, 2.5, '#12b0ae');
    }

    [fondPres, c] = grande(1440, VH + 60);
    c.scale(1, (VH + 60) / VH);
    r = hasard(3615);
    c.lineJoin = 'round';
    for (let i = 0; i < 6; i++) {
      const x = 30 + i * 240 + r() * 40,
        w = 90 + r() * 40,
        haut = 60 + r() * 150;
      const m = c.createLinearGradient(x, 0, x + w, 0);
      m.addColorStop(0, '#0b4f70');
      m.addColorStop(0.3, '#1787a0');
      m.addColorStop(1, '#0a3f5e');
      boite(c, x, haut, w, VH, 10, m);
      boite(c, x - 12, haut + 18, w + 24, 22, 6, '#0d5674');
      boite(c, x - 12, haut + 18, w + 24, 5, 3, '#3fd6d8');
      for (let k = 0; k < 4; k++) rond(c, x + 14 + (k * (w - 28)) / 3, haut + 62, 6, '#08364f');
      if (i % 2) {
        // tubes lumineux
        boite(c, x + w / 2 - 22, haut + 110, 44, 110, 10, '#08364f');
        for (const k of [-1, 1]) {
          boite(c, x + w / 2 + k * 10 - 7, haut + 118, 14, 94, 6, '#b7e86a');
          boite(c, x + w / 2 + k * 10 - 4, haut + 124, 4, 82, 2, '#f2ffc4');
        }
      } else
        for (let k = 0; k < 5; k++)
          boite(c, x + 16, haut + 100 + k * 34, w - 32, 14, 5, k % 2 ? '#0a3f5e' : '#2ab7c4');
      if (i < 5) {
        const a = [
          [x + w, haut + 260],
          [x + w + 50, haut + 260],
          [x + w + 90, haut + 310],
          [x + 290, haut + 310],
        ];
        ligne(c, a, '#0a3f5e', 26);
        ligne(c, a, '#1787a0', 18);
        ligne(
          c,
          a.map(([X, Y]) => [X, Y - 4]),
          '#49e0dd',
          3,
        );
      }
    }
  }

  // Le décor solide : carte électronique sombre, bordée d'un tuyau doré
  function peindreBlocs(n) {
    const { L, H } = n,
      par = 24,
      vide = (x, y) => x >= 0 && x < L && y >= 0 && y < H && n.g[y][x] !== '#';
    blocs = [];
    for (let b = 0; b * par < L; b++) {
      const [img, c] = grande(par * T, H * T),
        r = hasard(77 + b * 131);
      for (let y = 0; y < H; y++)
        for (let i = 0; i < par; i++) {
          const x = b * par + i,
            X = i * T,
            Y = y * T;
          if (x >= L || vide(x, y)) continue;
          c.fillStyle = (Math.floor(x / 5) * 7 + Math.floor(y / 4) * 3) % 4 === 0 ? '#163f39' : '#123630';
          c.fillRect(X, Y, T, T);
          const k = r();
          if (k < 0.16) {
            boite(c, X + 5, Y + 7, 30, 26, 4, '#1d1233');
            for (let q = 0; q < 4; q++) {
              c.fillStyle = '#b9a339';
              c.fillRect(X + 8 + q * 7, Y + 3, 3, 5);
              c.fillRect(X + 8 + q * 7, Y + 32, 3, 5);
            }
          } else if (k < 0.62) {
            const v = r() < 0.5,
              fx = r() < 0.5,
              fy = r() < 0.5,
              long = r() < 0.3;
            const pts = (
              long
                ? [
                    [0, 20],
                    [20, 20],
                    [T, 20],
                  ]
                : v
                  ? [
                      [12, 0],
                      [12, 16],
                      [26, 28],
                    ]
                  : [
                      [0, 12],
                      [14, 12],
                      [27, 26],
                    ]
            ).map(([a, b]) => [X + (fx ? T - a : a), Y + (fy ? T - b : b)]);
            ligne(c, pts, '#0a211f', 6);
            ligne(c, pts, '#93922f', 3);
            if (!long) {
              rond(c, pts[2][0], pts[2][1], 5, '#d2b646');
              rond(c, pts[2][0], pts[2][1], 2, '#123630');
            }
          } else if (k < 0.72) {
            c.fillStyle = '#2c6b58';
            c.font = '9px monospace';
            c.fillText(r() < 0.5 ? '0110' : '1001', X + 8, Y + 24);
          }
        }
      const E = 10;
      const tuyau = (X, Y, w, h, hor) => {
        c.fillStyle = '#d98a22';
        c.fillRect(X, Y, w, h);
        c.fillStyle = '#ffce6b';
        hor ? c.fillRect(X, Y + 2, w, 3) : c.fillRect(X + 2, Y, 3, h);
        c.fillStyle = '#8a4a12';
        hor
          ? (c.fillRect(X, Y + h - 2, w, 2), c.fillRect(X, Y, 2, h))
          : (c.fillRect(X + w - 2, Y, 2, h), c.fillRect(X, Y, w, 2));
      };
      for (let y = 0; y < H; y++)
        for (let i = 0; i < par; i++) {
          const x = b * par + i,
            X = i * T,
            Y = y * T;
          if (x >= L || vide(x, y)) continue;
          const h = vide(x, y - 1),
            B = vide(x, y + 1),
            g = vide(x - 1, y),
            d = vide(x + 1, y);
          if (g) tuyau(X, Y, E, T, false);
          if (d) tuyau(X + T - E, Y, E, T, false);
          if (h) tuyau(X, Y, T, E, true);
          if (B) tuyau(X, Y + T - E, T, E, true);
          for (const [dx, dy, a, z] of [
            [-1, -1, g, h],
            [1, -1, d, h],
            [-1, 1, g, B],
            [1, 1, d, B],
          ]) {
            const cx = X + (dx < 0 ? E / 2 : T - E / 2),
              cy = Y + (dy < 0 ? E / 2 : T - E / 2);
            if ((a && z) || (!a && !z && vide(x + dx, y + dy))) {
              rond(c, cx, cy, 7.5, '#8a4a12');
              rond(c, cx, cy, 6, '#f0a233');
              rond(c, cx - 1.5, cy - 1.5, 2.2, '#ffe3a1');
            }
          }
        }
      blocs.push(img);
    }
  }

  function lueur(nom, coul, r) {
    const [img, c] = toile(r * 2, r * 2),
      d = c.createRadialGradient(r, r, 0, r, r, r);
    d.addColorStop(0, coul);
    d.addColorStop(1, coul.replace(/[\d.]+\)$/, '0)'));
    c.fillStyle = d;
    c.fillRect(0, 0, r * 2, r * 2);
    lueurs[nom] = img;
  }
  function preparer(n) {
    aPeindre = true; // nouveau niveau : son décor sera peint à la prochaine image
    if (!lueurs.rose) (lueur('rose', 'rgba(255,120,180,.6)', 40), lueur('cyan', 'rgba(130,255,245,.75)', 60));
    if (n.monde || lueurs.rouge) return;
    lueur('rouge', 'rgba(255,90,100,.75)', 60);
    lueur('cyan', 'rgba(130,255,245,.75)', 60);
    lueur('vert', 'rgba(120,255,150,.7)', 60);
    lueur('rose', 'rgba(255,120,180,.6)', 40);
  }
  const poserLueur = (c, nom, x, y, r) => c.drawImage(lueurs[nom], x - r, y - r, r * 2, r * 2);

  function eclair(c, x, y1, y2, r, amp) {
    const pts = [];
    for (let y = y1; y < y2; y += 15) pts.push([x + (r() - 0.5) * amp, y]);
    pts.push([x, y2]);
    c.lineJoin = 'round';
    ligne(c, pts, 'rgba(255,80,98,.6)', 13);
    ligne(c, pts, '#ff9fa8', 6);
    ligne(c, pts, '#fff', 2.6);
  }
  function borneEclair(c, x, y, actif, versBas) {
    c.save();
    c.translate(x, y);
    if (versBas) c.scale(1, -1);
    boite(c, -16, -26, 32, 26, 7, '#4a1a2c');
    boite(c, -13, -23, 26, 20, 5, actif ? '#ff9aa2' : '#8d6a78');
    boite(c, -5, -33, 10, 9, 3, '#d9c7cc');
    c.fillStyle = '#4a1a2c';
    c.beginPath();
    c.moveTo(-9, -18);
    c.lineTo(-2, -14);
    c.lineTo(-9, -11);
    c.moveTo(9, -18);
    c.lineTo(2, -14);
    c.lineTo(9, -11);
    c.fill();
    c.fillRect(-5, -8, 10, 2);
    c.restore();
  }

  // Octet : les mêmes images que le compagnon de bureau (compagnon/dessiner_octet.py)
  const images = {};
  function teinte(h, f) {
    const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    return v.map((x) => Math.round(x + ((f > 0 ? 255 : 0) - x) * Math.abs(f)));
  }
  function imageOctet(nom, i) {
    const cle = nom + i;
    if (images[cle]) return images[cle];
    const [co, e, y, a] = OCTET.palettes.Minitel,
      t = teinte,
      pal = [
        null,
        t(co, -0.8),
        t(co, 0.38),
        t(co, 0),
        t(co, -0.22),
        [255, 255, 255],
        t(e, 0),
        t(e, 0.14),
        t(y, 0),
        [255, 255, 255],
        [255, 127, 159],
        t(a, 0),
        t(a, -0.28),
        [223, 230, 234],
        [139, 152, 165],
      ];
    const [img, c] = toile(128, 128);
    [...OCTET.anims[nom].images[i].g].forEach((v, k) => {
      const r = pal[parseInt(v, 16)];
      if (r) {
        c.fillStyle = `rgb(${r})`;
        c.fillRect((k % 64) * 2, (k >> 6) * 2, 2, 2);
      }
    });
    return (images[cle] = img);
  }
  function octet(c, o) {
    const { x, y, sens = 1, nom = 'repos', t = 0, pas = null, sx = 1, sy = 1, bas = false, alpha = 1 } = o,
      l = OCTET.anims[nom].images;
    let i = 0;
    if (pas !== null) i = Math.floor(pas) % l.length;
    else {
      let q = (t * 1000) % l.reduce((z, m) => z + m.ms, 0);
      while (q >= l[i].ms) q -= l[i++].ms;
    }
    c.save();
    c.globalAlpha *= alpha;
    c.translate(x, y + 2);
    c.scale(-sens * sx, sy * (bas ? 0.62 : 1));
    c.drawImage(imageOctet(nom, i), -30, -58, 60, 60);
    c.restore();
  }

  function foreuse(c, f, t) {
    const x = f.x + (f.mode === 1 ? Math.sin(t * 70) * 3 : 0),
      y = f.y;
    c.save();
    c.translate(x, y);
    c.fillStyle = 'rgba(225,255,252,.75)';
    const a = Math.sin(t * 60) * 6;
    for (const k of [-1, 1]) {
      c.beginPath();
      c.ellipse(k * 17, -9, 12, 5, k * (0.5 + a * 0.05), 0, TAU);
      c.fill();
    }
    c.beginPath();
    c.moveTo(-11, 2);
    c.lineTo(11, 2);
    c.lineTo(0, 27);
    c.closePath();
    c.fillStyle = '#e9eef0';
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = '#38203f';
    c.stroke();
    const d = (t * 30) % 8;
    c.strokeStyle = '#7e8b96';
    c.lineWidth = 2;
    c.beginPath();
    for (let k = 0; k < 3; k++) {
      const Y = 4 + k * 8 + d * 0.5,
        w = Math.max(0, (27 - Y) * 0.42);
      c.moveTo(-w, Y);
      c.lineTo(w, Y - 3);
    }
    c.stroke();
    boite(c, -16, -16, 32, 21, 9, '#38203f');
    boite(c, -13, -13, 26, 15, 6, f.mode === 1 ? '#ffe0a0' : '#f29a2e');
    c.fillStyle = '#b4471f';
    c.fillRect(-13, -2, 26, 3);
    rond(c, 0, -6, 6, '#38203f');
    rond(c, 0, -6, 3.6, '#ff4d5e');
    rond(c, 1, -7, 1.3, '#fff');
    c.restore();
  }

  function disquette(c, x, y, t, i) {
    const w = Math.cos(t * 2.2 + i),
      Y = y + Math.sin(t * 2.6 + i) * 4;
    poserLueur(c, 'rose', x, Y, 34);
    c.save();
    c.translate(x, Y);
    c.scale(Math.abs(w) * 0.75 + 0.25, 1);
    boite(c, -14, -14, 28, 28, 4, '#40163a');
    boite(c, -12, -12, 24, 24, 3, '#ff5fa2');
    c.fillStyle = '#e8eef2';
    c.fillRect(-6, -12, 12, 8);
    c.fillStyle = '#40163a';
    c.fillRect(1, -11, 3, 6);
    boite(c, -8, 0, 16, 12, 1, '#fffbe9');
    c.fillStyle = '#ff9cc5';
    c.fillRect(-6, 3, 12, 2);
    c.fillRect(-6, 7, 8, 2);
    c.restore();
  }

  function minitel(c, x, y, actif, t, grand) {
    const k = grand ? 1.6 : 1;
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    if (actif) poserLueur(c, 'cyan', 0, -26, 46);
    boite(c, -20, -46, 40, 38, 6, '#2a1633');
    boite(c, -17, -43, 34, 32, 4, '#e2cfa8');
    boite(c, -13, -40, 26, 21, 3, actif ? '#5ffbee' : '#0b2b3a');
    if (actif) {
      c.fillStyle = '#0b2b3a';
      c.font = 'bold 9px monospace';
      c.textAlign = 'center';
      c.fillText(grand ? 'SORTIE' : t % 1 < 0.6 ? 'OK_' : 'OK', 0, -26, 24);
    }
    boite(c, -22, -9, 44, 9, 3, '#2a1633');
    boite(c, -19, -7, 38, 5, 2, '#b9a079');
    c.restore();
  }

  function rame(c, x, r, figee, t) {
    boite(c, x, r.y, r.w, r.h - 6, 12, '#131c3a');
    boite(c, x + 3, r.y + 3, r.w - 6, r.h - 12, 10, figee ? '#9fb6ff' : '#1fb58f');
    boite(c, x + 3, r.y + 44, r.w - 6, 10, 2, '#f3f6f4');
    for (let k = 14; k < r.w - 30; k += 38)
      boite(c, x + k, r.y + 13, 28, 22, 5, figee ? '#dfe8ff' : '#ffe9a0');
    for (let k = 26; k < r.w; k += 62) rond(c, x + k, r.y + r.h - 8, 8, '#131c3a');
    if (!figee) for (const k of [8, r.w - 8]) rond(c, x + k, r.y + 58, 5, '#ff4d5e');
    else {
      c.fillStyle = '#fff';
      c.fillRect(x + 8, r.y + 4, r.w - 16, 3);
    }
    if (!figee && r.haut < r.y) {
      // la caténaire : des arcs électriques du toit au plafond (mortels tant qu'elle roule)
      c.save();
      c.globalAlpha = 0.45 + 0.35 * Math.abs(Math.sin(t * 23));
      c.fillStyle = 'rgba(255,214,90,.10)';
      c.fillRect(x + 10, r.haut, r.w - 20, r.y - r.haut);
      c.strokeStyle = '#ffe27a';
      c.lineWidth = 2;
      c.shadowColor = '#ffd65a';
      c.shadowBlur = 8;
      for (const k of [0.3, 0.7]) {
        c.beginPath();
        let yy = r.y;
        c.moveTo(x + r.w * k, yy);
        while (yy > r.haut) {
          yy = Math.max(r.haut, yy - 14);
          c.lineTo(x + r.w * k + Math.sin(t * 40 + yy * 0.7 + k * 9) * 9, yy);
        }
        c.stroke();
      }
      c.restore();
    }
  }
  function porteCode(c, k, etat) {
    const ok = etat === k.code;
    c.globalAlpha = ok ? 0.2 : 1;
    boite(c, k.x + 4, k.y, 32, k.h, 6, '#0c5a38');
    c.fillStyle = '#8dffab';
    c.font = 'bold 15px monospace';
    c.textAlign = 'center';
    for (let y = 22; y < k.h; y += 20) c.fillText(k.code, k.x + 20, k.y + y);
    c.globalAlpha = 1;
    boite(c, k.x - 22, k.y + 150, 84, 62, 10, '#071a1c');
    boite(c, k.x - 18, k.y + 154, 76, 54, 8, ok ? '#7dff9c' : '#12392c');
    c.fillStyle = ok ? '#071a1c' : '#7dff9c';
    c.font = 'bold 30px monospace';
    c.fillText(k.code, k.x + 20, k.y + 191);
  }

  // Octet, ses traînées et les éclats : les mêmes dans tous les mondes
  function personnages(c, n, s, v, humeur) {
    for (const f of v.fantomes) octet(c, { ...f, alpha: f.vie * 1.8, nom: 'fonce' });
    if (s.mort <= 0) {
      const p = s.p,
        t = s.t,
        court = p.sol && Math.abs(p.vx) > 20,
        nom =
          p.dash > 0
            ? 'fonce'
            : s.fini
              ? 'content'
              : !s.bits[1]
                ? 'vole'
                : !p.sol
                  ? p.vy < 0
                    ? 'saute'
                    : 'tombe'
                  : humeur
                    ? humeur
                    : s.silence !== null
                      ? 'peur'
                      : v.joie > 0 && !court
                        ? 'content'
                        : court
                          ? 'marche'
                          : 'repos';
      octet(c, {
        x: p.x + LARG / 2,
        y: p.y + p.h,
        sens: p.mur && !p.sol ? -p.mur : p.sens,
        nom,
        pas: nom === 'marche' || nom === 'peur' ? v.pas : null,
        sx: v.ex,
        sy: v.ey,
        t,
        bas: p.h < HAUT,
      });
    }
    for (const q of v.particules) {
      c.globalAlpha = Math.min(1, q.vie * 2.5);
      if (q.rond) rond(c, q.x, q.y, q.r * Math.min(1, q.vie * 3), q.coul);
      else {
        c.fillStyle = q.coul;
        c.fillRect(q.x - q.r, q.y - q.r, q.r * 2, q.r * 2);
      }
    }
    c.globalAlpha = 1;
  }

  function dessiner(c, n, s, v) {
    if (ech !== c.canvas.width / VW) {
      ech = c.canvas.width / VW;
      fondLoin = null;
      aPeindre = true;
    }
    if (n.monde) {
      if (aPeindre) n.monde.dessin.peindre(n);
      aPeindre = false;
      return n.monde.dessin.dessiner(c, n, s, v);
    }
    if (!fondLoin) peindreFonds();
    if (aPeindre) peindreBlocs(n);
    aPeindre = false;
    const t = s.t,
      p = s.p,
      cx = Math.round(v.camX + v.sx),
      cy = Math.round(v.camY + v.sy),
      r = hasard(1 + ((Math.floor(t * 20) * 7919) % 99991));
    const a = (((cx * 0.2) % 1280) + 1280) % 1280;
    coller(c, fondLoin, -a, 0);
    if (a > 1280 - VW) coller(c, fondLoin, 1280 - a, 0);
    const b = (((cx * 0.45) % 1440) + 1440) % 1440,
      fy = 60 - cy * 0.18;
    coller(c, fondPres, -b, fy);
    if (b > 1440 - VW) coller(c, fondPres, 1440 - b, fy);
    c.save();
    c.translate(-cx, -cy);
    const vu = (x, w) => x + w > cx - 80 && x < cx + VW + 80;

    // Halo des éclairs, derrière le décor
    for (const e of n.eclairs)
      if (s.bits[0] && vu(e.x, e.w) && Moteur.etatEclair(e, s.tm) === 2) {
        const m = e.x + e.w / 2,
          R = e.w / 2 + 55,
          d = c.createLinearGradient(m - R, 0, m + R, 0);
        d.addColorStop(0, 'rgba(255,80,95,0)');
        d.addColorStop(0.5, 'rgba(255,80,95,.6)');
        d.addColorStop(1, 'rgba(255,80,95,0)');
        c.fillStyle = d;
        c.fillRect(m - R, e.y, R * 2, e.h);
      }
    blocs.forEach((img, i) => {
      const x = i * 24 * T;
      if (vu(x, 24 * T)) coller(c, img, x - cx, -cy);
    });

    // Câble de la prise à la porte
    const pr = n.prise,
      po = n.porte;
    if (pr && vu(pr.x - 100, 400)) {
      const cab = [
        [pr.x, pr.y],
        [pr.x + 41, pr.y],
        [pr.x + 41, po.y - 20],
        [po.x + 20, po.y - 20],
        [po.x + 20, po.y],
      ];
      c.lineJoin = 'round';
      ligne(c, cab, '#071a1c', 9);
      ligne(c, cab, s.ouverte ? '#7dff9c' : '#456a58', 4);
      boite(c, pr.x - 17, pr.y - 17, 34, 34, 8, '#2a1633');
      boite(c, pr.x - 14, pr.y - 14, 28, 28, 6, s.ouverte ? '#7dff9c' : '#f4e3bd');
      rond(c, pr.x, pr.y, 9, '#2a1633');
      rond(c, pr.x - 4, pr.y, 2, '#f4e3bd');
      rond(c, pr.x + 4, pr.y, 2, '#f4e3bd');
      poserLueur(c, s.ouverte ? 'vert' : 'cyan', pr.x, pr.y, 40 + Math.sin(t * 4) * 8);
      const ouv = v.porte,
        hp = po.h * (1 - ouv);
      if (hp > 2) {
        c.save();
        c.beginPath();
        c.rect(po.x, po.y, po.w, hp);
        c.clip();
        c.fillStyle = '#0c5a38';
        c.fillRect(po.x, po.y, po.w, po.h);
        c.fillStyle = '#8dffab';
        c.font = 'bold 15px monospace';
        c.textAlign = 'center';
        for (let k = 0; k < 11; k++)
          c.fillText(
            ((k * 37 + Math.floor(t * 5) * 11) % 16).toString(2).padStart(4, '0'),
            po.x + 20,
            po.y + k * 16 + 8,
          );
        c.restore();
        rond(c, po.x + 20, po.y + hp / 2, 13, '#0c5a38');
        rond(c, po.x + 20, po.y + hp / 2, 8, '#d7ffe0');
      }
      boite(c, po.x - 7, po.y - 5, 54, 13, 4, '#d5dde0');
      boite(c, po.x - 7, po.y + po.h - 9, 54, 13, 4, '#d5dde0');
    }

    n.plaques.forEach((q, i) => {
      if (!vu(q.x, q.w)) return;
      if (q.couleur) {
        for (let k = 0; k < q.w; k += 40) {
          if (s.bits[0]) {
            boite(c, q.x + k + 1, q.y, 38, 20, 6, '#2a1633');
            boite(
              c,
              q.x + k + 3,
              q.y + 2,
              34,
              15,
              4,
              ['#ff5fa2', '#ffce3d', '#5fe07a', '#5aa9ff'][(k / 40) % 4],
            );
            c.fillStyle = 'rgba(255,255,255,.7)';
            c.fillRect(q.x + k + 8, q.y + 5, 14, 3);
          } else {
            c.setLineDash([5, 5]);
            c.strokeStyle = 'rgba(255,255,255,.45)';
            c.lineWidth = 2;
            c.strokeRect(q.x + k + 4, q.y + 3, 32, 13);
            c.setLineDash([]);
          }
        }
        return;
      }
      const o = s.plaques[i],
        tr = o.t > 0 && o.dy === 0 ? Math.sin(t * 80) * 2 : 0,
        y = q.y + o.dy;
      boite(c, q.x + tr, y, q.w, 17, 8, '#101c36');
      boite(c, q.x + tr + 3, y + 2, q.w - 6, 5, 3, q.tombe ? '#ff8a5c' : '#3d6b8f');
      for (let k = 12; k < q.w - 14; k += 26) {
        c.fillStyle = q.tombe ? '#ffce6b' : '#4ff5e6';
        c.fillRect(q.x + tr + k, y + 11, 13, 2.5);
      }
    });
    n.bornes.forEach((m, i) => {
      if (vu(m.x, 40)) minitel(c, m.x, m.y, i <= s.borne, t);
    });
    if (vu(n.sortie.x, 80)) minitel(c, n.sortie.x, n.sortie.y, true, t, true);
    n.disquettes.forEach((d, i) => {
      if (!s.pris[i] && vu(d.x, 30)) disquette(c, d.x, d.y, t, i);
    });

    for (const q of n.trouvailles)
      if (!s.dispo[q.k] && vu(q.x, 40)) {
        const y = q.y + Math.sin(t * 3) * 5;
        poserLueur(c, 'cyan', q.x, y, 52 + Math.sin(t * 5) * 6);
        for (const k of [-11, 0, 11]) {
          c.fillStyle = '#ffce6b';
          c.fillRect(q.x - 27, y + k - 2, 54, 4);
          c.fillRect(q.x + k - 2, y - 27, 4, 54);
        }
        boite(c, q.x - 21, y - 21, 42, 42, 8, '#2a1633');
        boite(c, q.x - 18, y - 18, 36, 36, 6, ['#ff5fa2', '#5aa9ff', '#ffce3d'][q.k]);
        c.fillStyle = '#2a1633';
        c.font = 'bold 26px monospace';
        c.textAlign = 'center';
        c.fillText('CVB'[q.k], q.x, y + 9);
      }
    for (const e of n.eclairs)
      if (vu(e.x, e.w)) {
        const etat = s.bits[0] ? Moteur.etatEclair(e, s.tm) : 3,
          r = hasard(1 + ((Math.floor(s.tm * 20) * 7919 + e.x) % 99991));
        for (let x = e.x + 20; x < e.x + e.w; x += 40) {
          if (etat === 3) {
            c.globalAlpha = 0.28;
            ligne(
              c,
              [
                [x, e.y + 24],
                [x, e.y + e.h - 24],
              ],
              '#fff',
              2,
            );
            c.globalAlpha = 1;
          } else if (etat === 2) {
            eclair(c, x, e.y + 20, e.y + e.h - 24, r, 22);
            eclair(c, x, e.y + 20, e.y + e.h - 24, r, 12);
            poserLueur(c, 'rouge', x, e.y + e.h - 18, 42);
          } else if (etat === 1 && t % 0.1 < 0.05)
            ligne(
              c,
              [
                [x, e.y + 24],
                [x, e.y + e.h - 24],
              ],
              'rgba(255,190,195,.8)',
              2,
            );
          borneEclair(c, x, e.y + e.h, etat === 1 || etat === 2);
          borneEclair(c, x, e.y, etat === 1 || etat === 2, true);
        }
      }
    s.foreuses.forEach((f) => {
      if (f.vie && vu(f.x, 40)) foreuse(c, f, t);
    });

    for (const q of n.rames) rame(c, Moteur.placeRame(q, s.tm), q, !s.bits[2], t);
    for (const k of n.codes) porteCode(c, k, Moteur.code(s));
    if (!s.bits[0]) {
      c.globalCompositeOperation = 'saturation';
      c.fillStyle = '#808080';
      c.fillRect(cx, cy, VW, VH);
      c.globalCompositeOperation = 'source-over';
    }
    if (!s.bits[2]) {
      c.fillStyle = 'rgba(90,120,255,.22)';
      c.fillRect(cx, cy, VW, VH);
    }
    if (!s.bits[1])
      for (let k = 0; k < 34; k++) {
        const x = cx + ((k * 317) % VW),
          y = cy + VH - ((t * (30 + (k % 5) * 14) + k * 97) % VH);
        c.fillStyle = 'rgba(255,255,255,.6)';
        c.fillRect(x, y, 3 + (k % 3), 3 + (k % 3));
      }
    personnages(c, n, s, v);

    // Le Silence : il efface le monde derrière Octet
    if (s.silence !== null) {
      const x = s.silence;
      c.fillStyle = '#05030a';
      c.beginPath();
      c.moveTo(cx - 20, cy - 20);
      c.lineTo(x, cy - 20);
      for (let y = cy - 20; y <= cy + VH + 20; y += 20)
        c.lineTo(x - 18 + r() * 30 + Math.sin(y * 0.03 + t * 5) * 16, y);
      c.lineTo(cx - 20, cy + VH + 20);
      c.fill();
      for (let k = 0; k < 26; k++) {
        const g = 4 + r() * 14;
        c.fillStyle = k % 4 ? '#05030a' : '#8a5cff';
        c.fillRect(x + r() * 70 - 10, cy + r() * VH, g, g * 0.6);
      }
      const oy = cy + 250 + Math.sin(t * 2) * 30;
      for (const k of [0, 1]) {
        c.fillStyle = '#efe6ff';
        c.beginPath();
        c.ellipse(x - 95 + k * 52, oy, 11, 22 + Math.sin(t * 9) * 3, 0, 0, TAU);
        c.fill();
      }
    }
    c.restore();
    if (v.flash > 0) {
      c.fillStyle = `rgba(255,240,240,${v.flash})`;
      c.fillRect(0, 0, VW, VH);
    }
  }
  return {
    VW,
    VH,
    preparer,
    dessiner,
    octet,
    personnages,
    disquette,
    minitel,
    toile,
    grande,
    coller,
    boite,
    rond,
    ligne,
    hasard,
  };
})();
