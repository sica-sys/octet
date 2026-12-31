// Monde 3, l'image : une affiche de vacances, grands aplats de couleur et plein soleil.
Mondes.rue.dessin = (() => {
  const T = 40,
    SOL = 600,
    TAU = Math.PI * 2,
    PAN = 24 * T,
    { toile, grande, coller, boite, rond, ligne, hasard } = Dessin;
  const C = {
    ciel: '#ffcf6b',
    soleil: '#fff1c2',
    loin: '#f7b56a',
    mur: ['#f7a072', '#f28a64', '#f9b384', '#ee9a7a'],
    toit: '#5b7fa6',
    toitSombre: '#466689',
    volet: '#8c3f4b',
    vitre: '#ffe9b0',
    brique: '#c24f4a',
    vert: '#2f8f83',
    blanc: '#fffaf0',
    sable: '#e0c39a',
    pave: '#c9a679',
    encre: '#5c2a3a',
    rouge: '#e4463a',
  };
  let pans = [],
    fond,
    foule = [];
  const poly = (c, pts, coul) => {
    c.fillStyle = coul;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fill();
  };
  const R = (c, x, y, w, h, coul) => {
    c.fillStyle = coul;
    c.fillRect(x, y, w, h);
  };

  // Les taureaux viennent de ennemis/ennemis.py ; le grand porte d'autres couleurs
  const images = {};
  function imageTaureau(i, grand) {
    const k = i + (grand ? 'g' : '');
    if (images[k]) return images[k];
    const t = (h, f) =>
      `rgb(${[1, 3, 5].map((j) => {
        const v = parseInt(h.slice(j, j + 2), 16);
        return Math.round(v + ((f > 0 ? 255 : 0) - v) * Math.abs(f));
      })})`;
    const [k0, e, y, p] = grand ? ['#4a3a78', '#241a3d', '#ff5f4a', '#f0b429'] : ENNEMIS.taureau.couleurs,
      pal = [
        null,
        t(k0, -0.8),
        t(k0, 0.38),
        t(k0, 0),
        t(k0, -0.22),
        '#fff',
        t(e, 0),
        t(e, 0.14),
        t(y, 0),
        '#fff',
        'rgb(255,127,159)',
        t(p, 0),
        t(p, -0.28),
        'rgb(223,230,234)',
        'rgb(139,152,165)',
      ];
    const [img, c] = toile(128, 128);
    [...ENNEMIS.taureau.anims.va.images[i].g].forEach((v, j) => {
      const r = pal[parseInt(v, 16)];
      if (r) R(c, (j % 64) * 2, (j >> 6) * 2, 2, 2, r);
    });
    return (images[k] = img);
  }
  function taureau(c, b, t) {
    const e = b.grand ? 2.45 : 1.6,
      court = b.mode === 'court',
      i = court || b.mode === 'gratte' ? Math.floor(t * (court ? 13 : 7)) % 4 : 0;
    if (court)
      for (let k = 0; k < 5; k++) {
        c.globalAlpha = 0.6 - k * 0.1;
        rond(
          c,
          b.x - b.sens * (b.w * 0.5 + 8 + k * 15),
          b.y - 6 - ((k * 37 + Math.floor(t * 20) * 5) % 13),
          10 - k * 1.5,
          '#fff6dc',
        );
      }
    c.globalAlpha = 1;
    c.save();
    c.translate(b.x + (b.mode === 'coince' && b.t < 0.25 ? Math.sin(t * 90) * 3 : 0), b.y);
    c.scale(b.sens * e, e);
    if (b.mode === 'coince') c.rotate(0.05);
    c.drawImage(imageTaureau(i, b.grand), -32, -63, 64, 64);
    c.restore();
    const h = b.y - b.h * (b.grand ? 1.28 : 1.3);
    if (b.colere && b.mode !== 'mort')
      for (let k = 0; k < 3; k++) {
        const a = (t * 2.5 + k / 3) % 1,
          x = b.x + b.sens * (b.w * 0.5 + 4 + a * 26),
          y = b.y - b.h * 0.55 - a * 22;
        c.globalAlpha = 0.7 * (1 - a);
        rond(c, x, y, 5 + a * 9, '#ffffff');
        c.globalAlpha = 1;
      } // fâché : il souffle de la fumée par les naseaux
    if (b.mode === 'coince') {
      for (let k = 0; k < 4; k++) {
        const a = t * 5 + (k * TAU) / 4,
          x = b.x + b.sens * b.w * 0.3 + Math.cos(a) * 28,
          y = h - 6 + Math.sin(a) * 8;
        poly(
          c,
          [
            [x, y - 7],
            [x + 2.5, y - 2],
            [x + 7, y],
            [x + 2.5, y + 2],
            [x, y + 7],
            [x - 2.5, y + 2],
            [x - 7, y],
            [x - 2.5, y - 2],
          ],
          '#fff6b0',
        );
      }
      touche(c, b.x, h - 42 + Math.sin(t * 8) * 4, 'X');
    }
    if (b.grand && b.mode !== 'mort')
      for (let k = 0; k < 3; k++) {
        const x = b.x - 48 + k * 34,
          y = h - (b.mode === 'coince' ? 84 : 30);
        boite(c, x, y, 28, 13, 3, C.encre);
        boite(c, x + 2, y + 2, 24, 9, 2, k < b.vies ? '#ff5f4a' : '#b98d7a');
        if (k < b.vies) for (let j = 0; j < 4; j++) R(c, x + 5 + j * 5, y + 4, 3, 4, '#ffe9b0');
      }
  }
  function touche(c, x, y, l) {
    boite(c, x - 15, y - 13, 30, 30, 7, C.encre);
    boite(c, x - 13, y - 13, 26, 25, 6, C.blanc);
    c.fillStyle = C.encre;
    c.font = 'bold 18px monospace';
    c.textAlign = 'center';
    c.fillText(l, x, y + 6);
  }

  function immeuble(c, x, w, h, coul, r) {
    const haut = SOL - h;
    R(c, x, haut, w, h, coul);
    R(c, x, haut, 5, h, 'rgba(92,42,58,.12)');
    poly(
      c,
      [
        [x - 4, haut],
        [x + 12, haut - 44],
        [x + w - 12, haut - 44],
        [x + w + 4, haut],
      ],
      C.toit,
    );
    R(c, x + 12, haut - 47, w - 24, 5, C.toitSombre);
    R(c, x - 6, haut - 3, w + 12, 8, C.blanc);
    const ch = x + 30 + r() * (w - 90);
    R(c, ch, haut - 70, 26, 28, '#b8584a');
    R(c, ch + 3, haut - 78, 7, 9, '#8c3f4b');
    R(c, ch + 15, haut - 78, 7, 9, '#8c3f4b');
    const nb = Math.floor((w - 20) / 52),
      pas = (w - 20) / nb;
    for (let k = 0; k < nb; k++) {
      // lucarnes puis étages
      const a = x + 10 + pas * k + pas / 2;
      if (k % 2) {
        boite(c, a - 12, haut - 34, 24, 30, 4, C.blanc);
        R(c, a - 8, haut - 28, 16, 22, C.toitSombre);
      }
      for (let y = haut + 22; y < SOL - 130; y += 74) {
        R(c, a - 21, y, 9, 44, C.volet);
        R(c, a + 12, y, 9, 44, C.volet);
        R(c, a - 12, y, 24, 44, C.blanc);
        R(c, a - 10, y + 2, 20, 40, r() < 0.18 ? '#7fb6c9' : C.vitre);
        R(c, a - 1, y + 2, 2, 40, C.blanc);
        if (r() < 0.4) {
          R(c, a - 18, y + 42, 36, 7, '#a35a3a');
          for (let j = 0; j < 5; j++) rond(c, a - 14 + j * 7, y + 40, 4.5, j % 2 ? C.rouge : '#3f9a6a');
        } else {
          R(c, a - 18, y + 44, 36, 3, C.encre);
          for (let j = 0; j < 7; j++) R(c, a - 17 + j * 5.5, y + 32, 1.5, 13, C.encre);
        }
      }
      if (k % 3 !== 1) {
        R(c, a - 15, SOL - 92, 30, 92, C.encre);
        R(c, a - 12, SOL - 89, 24, 89, k % 2 ? C.vert : C.volet);
        rond(c, a + 6, SOL - 44, 2.5, '#ffd27a');
      } else {
        R(c, a - 18, SOL - 88, 36, 48, C.blanc);
        R(c, a - 15, SOL - 85, 30, 42, C.vitre);
      }
    }
    R(c, x, SOL - 114, w, 6, C.blanc);
  }
  const ENSEIGNES = [
    'BOULANGERIE',
    'CAFÉ OCTET',
    'LIBRAIRIE',
    'PHOTO 1984',
    'FROMAGER',
    'DISQUES',
    'FLEURS',
    'MINITEL & CO',
  ];
  function boutique(c, q, i) {
    const x = q.x - 8,
      w = q.w + 16,
      h = q.y;
    R(c, x, h - 6, w, SOL - h + 6, i % 2 ? '#2b6f8a' : C.brique);
    R(c, x + 10, h + 52, w - 70, SOL - h - 74, C.vitre);
    R(c, x + w - 50, h + 52, 38, SOL - h - 52, C.encre);
    R(c, x + w - 46, h + 56, 30, SOL - h - 80, C.vitre);
    for (let k = 0; k < (w - 80) / 22; k++) {
      boite(c, x + 16 + k * 22, SOL - 42, 16, 18, 5, ['#e4463a', '#f0b429', '#2f8f83'][k % 3]);
    }
    R(c, x, h - 34, w, 30, C.encre);
    c.fillStyle = '#ffe9b0';
    c.font = 'bold 17px "JetBrains Mono", monospace';
    c.textAlign = 'center';
    c.fillText(ENSEIGNES[i % 8], x + w / 2, h - 13, w - 12);
  }
  const store = (c, q) => {
    const n = Math.round(q.w / 20),
      w = q.w / n;
    for (let k = 0; k < n; k++) {
      const x = q.x + k * w;
      poly(
        c,
        [
          [x, q.y],
          [x + w, q.y],
          [x + w, q.y + 26],
          [x, q.y + 26],
        ],
        k % 2 ? C.blanc : C.vert,
      );
      c.fillStyle = k % 2 ? C.blanc : C.vert;
      c.beginPath();
      c.arc(x + w / 2, q.y + 26, w / 2, 0, Math.PI);
      c.fill();
    }
    R(c, q.x - 3, q.y - 2, q.w + 6, 6, C.encre);
  };

  function colonne(c, m) {
    // la colonne Morris, avec ses affiches
    const x = m.x * T,
      y = m.y * T,
      w = m.w * T,
      h = m.h * T;
    R(c, x, y, w, h, C.vert);
    R(c, x, y, 10, h, '#3fa999');
    R(c, x + w - 10, y, 10, h, '#1f6d64');
    R(c, x - 4, SOL - 12, w + 8, 12, '#1f6d64');
    R(c, x - 5, y - 4, w + 10, 12, '#1f6d64');
    c.fillStyle = C.vert;
    c.beginPath();
    c.ellipse(x + w / 2, y - 4, w / 2 + 2, 24, 0, Math.PI, TAU);
    c.fill();
    R(c, x + w / 2 - 3, y - 42, 6, 16, '#1f6d64');
    rond(c, x + w / 2, y - 44, 5, '#ffd27a');
    R(c, x + 12, y + 18, w - 24, 76, C.blanc);
    R(c, x + 15, y + 21, w - 30, 44, C.rouge);
    c.fillStyle = C.blanc;
    c.font = 'bold 19px monospace';
    c.textAlign = 'center';
    c.fillText('3615', x + w / 2, y + 50);
    c.fillStyle = C.encre;
    c.font = 'bold 13px monospace';
    c.fillText('OCTET', x + w / 2, y + 83);
  }
  function barricade(c, m, r) {
    // chaises, caisses et pavés empilés
    const x = m.x * T,
      y = m.y * T,
      w = m.w * T,
      h = m.h * T;
    R(c, x, y, w, h, '#7d4a2a');
    for (let b = 0; b < h / 25; b++)
      for (let a = -1; a < w / 40 + 1; a++) {
        const X = Math.max(x, x + a * 40 + (b % 2) * 20),
          X2 = Math.min(x + w, x + a * 40 + (b % 2) * 20 + 37);
        if (X2 > X)
          boite(
            c,
            X + 1,
            y + b * 25 + 1,
            X2 - X,
            22,
            4,
            ['#c98a4e', '#b97840', '#d99c5c'][Math.floor(r() * 3)],
          );
      }
    for (let a = 0; a < 3; a++)
      poly(
        c,
        [
          [x - 3 + a * 42, y],
          [x + 20 + a * 42, y - 13 - (a % 2) * 6],
          [x + 43 + a * 42, y],
        ],
        C.encre,
      );
    R(c, x - 3, y - 2, w + 6, 8, C.encre);
  }

  function peindre(n) {
    let c,
      r = hasard(75011);
    pans = [];
    [fond, c] = grande(1400, 300);
    for (let x = 0; x < 1400; x += 70) {
      const h = 60 + r() * 90;
      poly(
        c,
        [
          [x, 300],
          [x, 300 - h],
          [x + 10, 280 - h],
          [x + 60, 280 - h],
          [x + 70, 300 - h],
          [x + 70, 300],
        ],
        C.loin,
      );
      R(c, x + 20 + r() * 20, 262 - h, 9, 22, C.loin);
    }
    ligne(
      c,
      [
        [700, 300],
        [735, 190],
        [748, 90],
        [752, 20],
      ],
      '#eda45c',
      9,
    );
    ligne(
      c,
      [
        [804, 300],
        [769, 190],
        [756, 90],
        [752, 20],
      ],
      '#eda45c',
      9,
    );
    R(c, 722, 186, 60, 8, '#eda45c');
    R(c, 737, 108, 30, 6, '#eda45c');
    for (let y = 40; y < 290; y += 22) {
      const e = 4 + (y / 290) ** 2 * 44;
      ligne(
        c,
        [
          [752 - e, y],
          [752 + e, y + 18],
        ],
        '#eda45c',
        3,
      );
      ligne(
        c,
        [
          [752 + e, y],
          [752 - e, y + 18],
        ],
        '#eda45c',
        3,
      );
    }
    const maisons = [];
    for (let x = 0; x < n.L * T;) {
      const w = 220 + Math.floor(r() * 4) * 52;
      maisons.push([x, w, 236 + Math.floor(r() * 3) * 34, C.mur[maisons.length % 4]]);
      x += w + (r() < 0.3 ? 70 : 0);
    }
    // la foule aux fenêtres (idée de Sica, 24/12) : mêmes places que les fenêtres d'immeuble(), 4 fenêtres sur 5
    const f = hasard(1984);
    foule = [];
    for (const [x, w, h] of maisons) {
      const haut = SOL - h,
        nb = Math.floor((w - 20) / 52),
        pas = (w - 20) / nb;
      for (let k = 0; k < nb; k++)
        for (let y = haut + 22; y < SOL - 130; y += 74)
          if (f() < 0.8)
            foule.push({
              x: x + 10 + pas * k + pas / 2,
              y,
              peau: ['#f1c7a0', '#d9a074', '#a86b45', '#6b4329', '#f4d6b8'][Math.floor(f() * 5)],
              habit: [C.blanc, '#2f6fb0', C.vert, '#f0b429', '#7a4f9a'][Math.floor(f() * 5)],
              drapeau: f() < 0.7,
              cheveux: ['#2b1d16', '#6b3f22', '#d9b25a', '#1a1a1a', '#b8b8b8'][Math.floor(f() * 5)],
              p: f() * 7,
            });
    }
    foule = foule.filter(
      (q) => !n.plaques.some((b) => q.x + 30 > b.x - 8 && q.x - 12 < b.x + b.w + 8 && q.y + 44 > b.y - 40),
    ); // pas derrière l'enseigne d'une boutique
    for (let p = 0; p * 24 < n.L; p++) {
      const [img, d] = grande(PAN + 1, n.H * T),
        g = hasard(41 + p);
      d.translate(-p * PAN, 0);
      const la = (x, w) => x + w > p * PAN - 20 && x < (p + 1) * PAN + 20;
      maisons.forEach(([x, w, h, k], i) => {
        const rr = hasard(500 + i * 7);
        if (la(x, w)) immeuble(d, x, w, h, k, rr);
      });
      n.plaques.forEach((q, i) => {
        if (la(q.x, q.w)) boutique(d, q, i);
      });
      for (let x = p * 24; x < Math.min(n.L, (p + 1) * 24); x++) {
        const X = x * T,
          trou = n.g[15][x] === '.';
        if (trou) {
          R(d, X, SOL, T, 120, '#3b2233');
          for (let k = 0; k < 3; k++) R(d, X + g() * 30, SOL + 30 + g() * 70, 9, 4, '#57364a');
          continue;
        }
        R(d, X, SOL, T, 26, C.sable);
        R(d, X, SOL, T, 4, '#f3dcb6');
        if (x % 2) R(d, X, SOL + 5, 2, 21, C.pave);
        R(d, X, SOL + 26, T, 6, '#b98f63');
        R(d, X, SOL + 32, T, 88, '#d2ae80');
        for (let k = 0; k < 4; k++)
          for (let j = 0; j < 2; j++)
            boite(d, X + j * 20 + (k % 2) * 8, SOL + 38 + k * 20, 15, 12, 4, g() < 0.5 ? C.pave : '#c39d6d');
      }
      n.trous.forEach((t) => {
        if (!la(t.x - 20, t.w + 40)) return;
        for (const X of [t.x - 14, t.x + t.w]) {
          for (let k = 0; k < 4; k++) R(d, X, SOL + k * 30, 14, 30, k % 2 ? C.blanc : C.rouge);
        }
      });
      n.murs.forEach((m) => {
        if (la(m.x * T - 10, m.w * T + 20)) (m.w === 2 ? colonne : barricade)(d, m, hasard(9));
      });
      pans.push(img);
    }
  }

  // un spectateur dans sa fenêtre (20 × 40) : il saute sur place et agite un drapeau ou un foulard rouge, plus fort quand Octet passe
  function spectateur(c, q, t, pres) {
    const vite = pres ? 11 : 5,
      b = Math.abs(Math.sin(t * vite + q.p)) * (pres ? 4 : 2),
      x = q.x,
      y = q.y + 2;
    c.save();
    c.beginPath();
    c.rect(x - 10, y, 20, 40);
    c.clip();
    R(c, x - 8, y + 24 - b, 16, 22, q.habit);
    rond(c, x, y + 16 - b, 6.5, q.peau);
    R(c, x - 6.5, y + 9 - b, 13, 4, q.cheveux);
    R(c, x - 3, y + 15 - b, 2, 2, C.encre);
    R(c, x + 1.5, y + 15 - b, 2, 2, C.encre);
    R(c, x - 2, y + 20 - b, 4, 1.5, C.encre);
    c.restore();
    const a = Math.sin(t * vite * 1.3 + q.p),
      mx = x + 12 + a * 4,
      my = y + 4 - b + Math.cos(t * vite + q.p) * 2; // le bras levé sort de la fenêtre
    ligne(
      c,
      [
        [x + 6, y + 27 - b],
        [mx, my],
      ],
      q.peau,
      3,
    );
    if (q.drapeau) {
      ligne(
        c,
        [
          [mx, my + 4],
          [mx, my - 16],
        ],
        C.encre,
        1.5,
      );
      poly(
        c,
        [
          [mx, my - 16],
          [mx + 15 + a * 3, my - 12 + a * 2],
          [mx, my - 6],
        ],
        C.rouge,
      );
    } else
      poly(
        c,
        [
          [mx - 2, my - 2],
          [mx + 12, my - 6 + a * 4],
          [mx + 10, my + 2 + a * 3],
          [mx - 1, my + 3],
        ],
        C.rouge,
      );
  }
  function fondCiel(c, cx, cy, t) {
    const { VW, VH } = Dessin;
    R(c, 0, 0, VW, VH, C.ciel);
    rond(c, 760 - ((cx * 0.02) % 300), 96, 62, '#ffe19a');
    rond(c, 760 - ((cx * 0.02) % 300), 96, 48, C.soleil);
    const a = (cx * 0.18) % 1400;
    coller(c, fond, -a, 250 - cy);
    if (a > 440) coller(c, fond, 1400 - a, 250 - cy);
  }
  function fanions(c, cx, t) {
    for (let i = 0; i < 24; i++) {
      const x = ((((i * 46 - cx * 0.75) % 1104) + 1104) % 1104) - 60,
        y = 12 + Math.sin(x / 150) * 14,
        v = Math.sin(t * 4 + i) * 3;
      ligne(
        c,
        [
          [x - 2, y],
          [x + 44, 12 + Math.sin((x + 46) / 150) * 14],
        ],
        C.encre,
        2,
      );
      poly(
        c,
        [
          [x + 6, y + 1],
          [x + 34, y + 1],
          [x + 20 + v, y + 32],
        ],
        [C.rouge, C.vert, C.blanc][i % 3],
      );
    }
  }

  function dessiner(c, n, s, v) {
    const { VW, VH } = Dessin,
      t = s.t,
      r = s.rue,
      cx = Math.round(v.camX + v.sx),
      cy = Math.round(v.camY + v.sy),
      vu = (x, w) => x + w > cx - 90 && x < cx + VW + 90;
    fondCiel(c, cx, cy, t);
    pans.forEach((img, i) => {
      if (vu(i * PAN, PAN)) coller(c, img, i * PAN - cx, -cy);
    });
    c.save();
    c.translate(-cx, -cy);
    for (const q of n.plaques) if (vu(q.x, q.w)) store(c, q);
    const ox = s.p.x;
    for (const q of foule) if (vu(q.x - 20, 40)) spectateur(c, q, t, Math.abs(q.x - ox) < 420);
    for (const e of n.eau)
      if (vu(e.x, e.w)) {
        // la flaque, son câble et les étincelles
        boite(c, e.x, SOL - 5, e.w, 20, 9, '#2b7fb0');
        boite(c, e.x + 5, SOL - 3, e.w - 10, 7, 4, '#6cc4e4');
        const g = hasard(1 + Math.floor(t * 16) * 31);
        ligne(
          c,
          [
            [e.x + 46, SOL],
            [e.x + 52, SOL - 190],
            [e.x + 96, SOL - 204],
          ],
          C.encre,
          7,
        );
        rond(c, e.x + 100, SOL - 200, 11, '#ffe9b0');
        ligne(
          c,
          [
            [e.x + 54, SOL - 150],
            [e.x + 92, SOL - 70],
            [e.x + 130, SOL],
          ],
          C.encre,
          3,
        );
        for (let k = 0; k < e.w / 60; k++) {
          let x = e.x + g() * e.w,
            y = SOL - 4;
          const p = [[x, y]];
          for (let j = 0; j < 4; j++) p.push([(x += (g() - 0.5) * 26), (y -= 7 + g() * 7)]);
          ligne(c, p, '#3b6bff', 5);
          ligne(c, p, '#fff6b0', 2.2);
        }
      }
    n.caisses.forEach((k, i) => {
      if (r.caisses[i] && vu(k.x, T)) {
        boite(c, k.x + 1, k.y + 1, 38, 38, 4, C.encre);
        for (let j = 0; j < 3; j++) R(c, k.x + 4, k.y + 4 + j * 11, 32, 9, j % 2 ? '#c98a4e' : '#d99c5c');
        for (let j = 0; j < 4; j++) rond(c, k.x + 8 + j * 8, k.y + 2, 6, j % 2 ? '#f0902e' : '#ffb03a');
      }
    });
    n.bornes.forEach((m, i) => {
      if (vu(m.x, 40)) Dessin.minitel(c, m.x, m.y, i <= s.borne, t);
    });
    if (vu(n.sortie.x, 80)) Dessin.minitel(c, n.sortie.x, n.sortie.y, true, t, true);
    const gx = n.grille * T;
    if (vu(gx, T)) {
      const h = r.grille ? Math.max(0, 1 - v.porte) : 1,
        y0 = SOL - 220;
      R(c, gx - 8, y0 - 20, 56, 22, C.encre);
      if (h > 0) {
        c.save();
        c.beginPath();
        c.rect(gx - 10, y0, 60, 220 * h);
        c.clip();
        for (let k = 0; k < 4; k++) {
          R(c, gx + k * 11, y0, 6, 220, C.vert);
        }
        for (const y of [30, 110, 190]) R(c, gx - 2, y0 + y, 44, 7, '#1f6d64');
        c.restore();
      }
    }
    n.disquettes.forEach((d, i) => {
      if (!s.pris[i] && vu(d.x, 30)) Dessin.disquette(c, d.x, d.y, t, i);
    });
    for (const b of r.taureaux) if (vu(b.x - 60, 120)) taureau(c, b, t);
    if (r.boss && r.boss.mode !== 'mort') taureau(c, r.boss, t);
    Dessin.personnages(c, n, s, v, r.monte ? 'content' : r.horde !== null ? 'peur' : null);
    if (r.horde !== null) {
      for (let k = 0; k < 16; k++) {
        c.globalAlpha = 0.55;
        rond(
          c,
          r.horde - 330 + ((k * 71 + t * 300) % 380),
          SOL - 8 - ((k * 29 + Math.floor(t * 14) * 7) % 46),
          14 + (k % 4) * 4,
          '#fff6dc',
        );
      }
      c.globalAlpha = 1;
      for (let k = 5; k >= 0; k--)
        taureau(
          c,
          {
            x: r.horde - 44 - k * 62,
            y: SOL + (k % 2 ? 16 : 0) - Math.abs(Math.sin(t * 11 + k)) * 5,
            w: 84,
            h: 58,
            sens: 1,
            mode: 'court',
          },
          t + k * 0.13,
        );
    }
    c.restore();
    fanions(c, cx, t);
    if (r.alerte) {
      const x = r.alerte.sens > 0 ? 58 : VW - 58,
        k = 1 + Math.sin(t * 22) * 0.1;
      c.save();
      c.translate(x, 330);
      c.scale(k, k);
      rond(c, 0, 0, 37, C.blanc);
      rond(c, 0, 0, 32, C.rouge);
      c.fillStyle = C.blanc;
      c.font = 'bold 48px monospace';
      c.textAlign = 'center';
      c.fillText('!', 0, 17);
      c.restore();
    }
    if (v.flash > 0) {
      c.fillStyle = `rgba(255,250,235,${v.flash})`;
      c.fillRect(0, 0, VW, VH);
    }
  }
  return { peindre, dessiner };
})();
