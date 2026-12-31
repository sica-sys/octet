// 🏢 Chapitre 2 · Les disjoncteurs : le dessin, les touches, les écrans. Les règles sont dans disjoncteurs-regles.js.
// Les dessins de l'immeuble et des voisins viennent de la maquette maquettes/immeuble/ (20/12/2026).
{
  const DJ = Disjoncteurs,
    $ = (id) => document.getElementById(id);

  const cv = document.getElementById('jeu'),
    c = cv.getContext('2d'),
    { W, H, G, D } = DJ;
  AMIS.octet.anims = { ...OCTET.anims, ...AMIS.octet.anims };
  const teinte = (h, f) =>
    [1, 3, 5].map((i) => {
      const v = parseInt(h.slice(i, i + 2), 16);
      return Math.round(v + ((f > 0 ? 255 : 0) - v) * Math.abs(f));
    });
  for (const a of Object.values(AMIS)) {
    const [k, e, y, p] = a.couleurs,
      t = teinte;
    a.pal = [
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
  }
  const image = (q, m) => {
    if (m.img) return m.img;
    const k = document.createElement('canvas');
    k.width = k.height = 64;
    const x = k.getContext('2d'),
      d = x.createImageData(64, 64);
    for (let i = 0; i < 4096; i++) {
      const r = AMIS[q].pal[parseInt(m.g[i], 16)];
      if (r) {
        d.data.set(r, i * 4);
        d.data[i * 4 + 3] = 255;
      }
    }
    x.putImageData(d, 0, 0);
    return (m.img = k);
  };
  const perso = (q, nom, s, x, y, miroir) => {
    const a = AMIS[q].anims[nom],
      l = a.images;
    let t = (s * 1000) % l.reduce((n, m) => n + m.ms, 0),
      i = 0;
    while (t >= l[i].ms) t -= l[i++].ms;
    c.save();
    c.translate(Math.round(x), Math.round(y));
    if (miroir) c.scale(-1, 1);
    c.drawImage(image(q, l[i]), -32, -62);
    c.restore();
  };
  const R = (x, y, w, h, k) => {
    c.fillStyle = k;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const rond = (x, y, r, k) => {
    c.fillStyle = k;
    for (let j = -r; j <= r; j++) {
      const l = Math.round(Math.sqrt(r * r - j * j));
      c.fillRect(Math.round(x) - l, Math.round(y) + j, l * 2 + 1, 1);
    }
  };
  const hasard = (g) => () => (g = (g * 16807) % 2147483647) / 2147483647;
  const cadre = (x, y, w, h, b, k) => {
    R(x, y, w, h, b);
    R(x + 1, y + 1, w - 2, h - 2, k);
  };

  let e = DJ.nouvelEtat(),
    etat = 'debut',
    robotMemo = null;
  const tenu = {};

  // ── ce que le chapitre 2 ajoute à la maquette ──
  function ajouts(coul, temps) {
    // les fusibles : un petit cylindre de verre avec des bouts en métal, qui brille
    DJ.FUSIBLES.forEach(([x, y], i) => {
      if (e.fus[i]) return;
      const b = Math.sin(e.t * 4 + i) * 2;
      c.globalAlpha = 0.35 + Math.sin(e.t * 5 + i) * 0.15;
      rond(x, y - 14 + b, 9, '#ffd27a');
      c.globalAlpha = 1;
      R(x - 7, y - 17 + b, 3, 7, '#c9ccd6');
      R(x + 4, y - 17 + b, 3, 7, '#c9ccd6');
      R(x - 4, y - 18 + b, 8, 9, '#fff3c9');
      R(x - 4, y - 14 + b, 8, 1, '#e0a04e');
    });
    // la disquette rare
    if (!e.rare) {
      const [x, y] = DJ.RARE,
        b = Math.sin(e.t * 3) * 2;
      c.globalAlpha = 0.3;
      rond(x, y + b, 10, '#ff5f8f');
      c.globalAlpha = 1;
      R(x - 6, y - 6 + b, 12, 12, '#ff5f8f');
      R(x - 4, y - 6 + b, 8, 4, '#f7eedb');
      R(x - 3, y + 1 + b, 6, 4, '#231c3b');
    }
    // l'aspirateur : un traîneau rouge avec son tuyau ; débranché, il est gris et sa prise traîne
    {
      const a = e.aspi,
        x = a.x,
        y = DJ.ASPI.y,
        k = a.ko ? '#77707e' : '#d9473f',
        h = a.ko ? '#9a94a2' : '#f07a6a',
        d = a.sens;
      R(x - 15, y - 13, 30, 11, k);
      R(x - 13, y - 16, 22, 4, h);
      R(x - 15, y - 3, 30, 1, '#231c3b');
      R(x - 6, y - 10, 8, 4, a.ko ? '#5e5866' : '#7a1f1a'); // le corps
      rond(x - 9, y - 2, 3, '#231c3b');
      rond(x + 9, y - 2, 3, '#231c3b');
      rond(x - 9, y - 2, 1, '#c9ccd6');
      rond(x + 9, y - 2, 1, '#c9ccd6'); // les roues
      R(x + (d > 0 ? 11 : -14), y - 28, 3, 16, '#3a3050');
      R(x + (d > 0 ? 11 : -22), y - 30, 11, 3, '#3a3050');
      R(x + (d > 0 ? 20 : -24), y - 30, 4, 5, '#3a3050'); // le tuyau
      if (a.ko) {
        R(x - 36, y - 2, 21, 1, '#231c3b');
        R(x - 40, y - 5, 5, 5, '#c9ccd6');
        R(x - 43, y - 4, 3, 1, '#c9ccd6');
        R(x - 43, y - 2, 3, 1, '#c9ccd6');
      } // débranché : la prise traîne
      else if (temps)
        for (let i = 0; i < 3; i++)
          R(x - d * (19 + i * 6), y - 4 - (i % 2) * 3, 2, 2, 'rgba(255,255,255,.6)');
    }
  }

  // ── Décor fixe ──
  const fixe = document.createElement('canvas');
  fixe.width = W;
  fixe.height = H;
  function peindreFixe() {
    const vrai = c.canvas,
      g = fixe.getContext('2d'),
      r = hasard(84),
      P = (x, y, w, h, k) => {
        g.fillStyle = k;
        g.fillRect(x, y, w, h);
      };
    ['#1d1733', '#2a2045', '#3a2a57', '#543a67', '#75506f'].forEach((k, i) => P(0, i * 62, W, 130, k));
    for (let i = 0; i < 60; i++) P((r() * W) | 0, (r() * 120) | 0, 1, 1, '#e9dcff');
    for (let y = 0; y < 190; y++) {
      const l = y < 10 ? 0 : 1 + (y / 190) ** 2.7 * 30;
      P(Math.round(602 - l), 70 + y, Math.round(l * 2 + 1), 1, '#2c2148');
    }
    P(590, 150, 25, 4, '#2c2148');
    P(582, 206, 41, 5, '#2c2148');
    for (let x = 560; x < W; x += 1) if (x % 26 < 5) P(x, 262, 1, 80, '#31284b');
    P(556, 256, 84, 8, '#463a63');
    P(556, 264, 84, 2, '#241b3c'); // viaduc du métro
    // immeuble d'à côté, en brique
    P(0, 96, 104, 250, '#5b2f3c');
    for (let y = 100; y < 342; y += 6)
      for (let x = (((y / 6) | 0) % 2) * 6 - 6; x < 104; x += 12)
        P(Math.max(0, x), y, x < 0 ? 5 : 10, 4, r() < 0.25 ? '#6d3b46' : '#653541');
    P(0, 90, 108, 8, '#8d7563');
    P(0, 98, 106, 2, '#3b1f2c');
    // façade en coupe
    P(G - 8, 54, 8, 290, '#dcc9a2');
    P(D, 54, 8, 290, '#dcc9a2');
    for (let y = 62; y < 342; y += 14) {
      P(G - 8, y, 8, 1, '#b59f78');
      P(D, y, 8, 1, '#b59f78');
    }
    P(G - 8, 54, 2, 290, '#f1e3c4');
    P(D + 6, 54, 2, 290, '#a08a66');
    P(0, 342, W, 18, '#1a1430');
    P(0, 342, W, 3, '#8a7d95');
    for (let x = 0; x < W; x += 22) P(x, 345, 1, 5, '#3a3050');
    // pièces
    P(336, 276, 224, 66, '#8fb08a');
    P(336, 312, 224, 30, '#5b7f66');
    P(336, 311, 224, 2, '#d8e3bd');
    for (let x = 336; x < 560; x += 8) P(x, 339, 4, 3, '#efe6cf'); // entrée
    P(112, 276, 224, 66, '#f0d9a8');
    for (let x = 112; x < 336; x += 12) P(x, 276, 6, 66, '#e9cd94');
    P(112, 326, 224, 16, '#b4703f'); // boulangerie
    P(336, 204, 224, 66, '#a9d8cb');
    for (let y = 204; y < 270; y += 8) P(336, y, 224, 1, '#8dc2b5');
    for (let x = 336; x < 560; x += 8) P(x, 204, 1, 66, '#8dc2b5'); // cuisine
    P(112, 204, 224, 66, '#d9733f');
    for (let y = 208; y < 270; y += 14)
      for (let x = 116 + (((y / 14) | 0) % 2) * 8; x < 334; x += 16) {
        P(x, y, 7, 7, '#e99a4c');
        P(x + 2, y + 2, 3, 3, '#f6d08a');
      } // salon
    P(336, 132, 224, 66, '#f2a7b5');
    for (let y = 132; y < 198; y += 10)
      for (let x = 336; x < 560; x += 10)
        P(x, y, Math.min(9, 560 - x), Math.min(9, 198 - y), ((x + y) / 10) % 2 < 1 ? '#f6b9c4' : '#f2a7b5'); // salle de bain
    P(112, 132, 224, 66, '#34447f');
    for (let i = 0; i < 46; i++)
      P((114 + r() * 218) | 0, (134 + r() * 50) | 0, 2, 2, r() < 0.4 ? '#ffd27a' : '#6679bd'); // chambre
    P(112, 56, 448, 70, '#7a4b34');
    for (let x = 112; x < 560; x += 14) P(x, 56, 1, 70, '#5f3827');
    for (const x of [168, 256, 336, 424, 504]) P(x, 56, 6, 70, '#9a6444');
    P(112, 84, 448, 5, '#9a6444'); // grenier
    // cloisons avec passage
    for (const [y, k] of [
      [276, '#cbb78e'],
      [204, '#cbb78e'],
      [132, '#cbb78e'],
    ]) {
      P(333, y, 6, 10, k);
      P(331, y + 9, 10, 2, '#7d5a3c');
    }
    // dalles
    for (const [a, b, y] of DJ.DALLES)
      if (y < 342) {
        P(a, y, b - a, 6, '#5a3b2e');
        P(a, y, b - a, 2, '#c08a55');
        P(a, y + 5, b - a, 1, '#2c1a1a');
      }
    // toit en zinc
    g.fillStyle = '#6f7fa0';
    g.beginPath();
    g.moveTo(98, 60);
    g.lineTo(124, 34);
    g.lineTo(548, 34);
    g.lineTo(574, 60);
    g.fill();
    for (let x = 130; x < 548; x += 22) P(x, 34, 1, 26, '#54628a');
    P(96, 58, 480, 5, '#c3cde0');
    P(124, 32, 424, 3, '#9aa8c6');
    for (const x of [140, 500]) {
      P(x, 12, 30, 24, '#a65a48');
      P(x - 2, 10, 34, 4, '#c98568');
      for (let i = 0; i < 3; i++) P(x + 3 + i * 9, 3, 5, 8, '#d98e5c');
    }
    // tableau électrique accroché au mur de brique
    P(8, 150, 88, 152, '#241b2c');
    P(10, 152, 84, 148, '#b9b3a6');
    P(10, 152, 84, 3, '#e2ddd0');
    P(14, 172, 76, 124, '#8e887c');
    for (const [x, y] of [
      [13, 155],
      [89, 155],
      [13, 296],
      [89, 296],
    ])
      P(x, y, 2, 2, '#5e594f');
    for (let y = 302; y < 342; y++) P(50, y, 4, 1, '#241b2c');
    P(96, 220, 9, 3, '#241b2c');
  }

  // ── Objets : ils flottent quand la gravité est coupée ──
  const objet = (x, y, f, i = 1) => {
    const k = e.flot;
    c.save();
    c.translate(0, Math.round(-k * (10 + ((i * 7) % 13)) + k * Math.sin(e.t * 1.6 + i * 2) * 4));
    f(Math.round(x + k * Math.sin(e.t + i) * 3), y);
    c.restore();
  };
  function objets() {
    const t = e.tm;
    // entrée : boîtes aux lettres, porte, plante
    cadre(522, 290, 30, 52, '#3a2a22', '#8c4a35');
    R(526, 295, 22, 18, '#ffd27a');
    R(545, 320, 3, 3, '#ffd27a');
    for (let i = 0; i < 8; i++) {
      const x = 372 + (i % 4) * 12,
        y = 288 + (i >> 2) * 10;
      cadre(x, y, 11, 9, '#3f3a35', '#d8b465');
      R(x + 3, y + 3, 5, 1, '#3f3a35');
    }
    objet(
      352,
      342,
      (x, y) => {
        R(x, y - 12, 12, 12, '#c56b45');
        for (const [a, b] of [
          [-3, 26],
          [2, 32],
          [8, 28],
          [12, 22],
        ])
          R(x + a, y - b, 4, b - 10, '#2f7d4c');
      },
      1,
    );
    // boulangerie
    for (const y of [292, 304]) {
      R(178, y, 128, 2, '#7d4a2a');
      for (let i = 0; i < 9; i++) R(182 + i * 14, y - 5, 11, 5, i % 3 ? '#d9984a' : '#c47c35');
    }
    R(196, 318, 96, 24, '#7d4a2a');
    R(194, 315, 100, 4, '#f6ead0');
    for (let i = 0; i < 5; i++)
      objet(
        202 + i * 18,
        315,
        (x, y) => {
          R(x, y - 5, 10, 5, '#e0a04e');
          R(x + 2, y - 6, 2, 5, '#f4c983');
          R(x + 6, y - 6, 2, 5, '#f4c983');
        },
        i + 2,
      );
    // salon de Cassette
    R(262, 214, 24, 20, '#4b2433');
    R(264, 216, 20, 16, '#f6d08a');
    rond(274, 224, 5, '#2b2036');
    rond(274, 224, 1, '#ff5f8f');
    objet(
      188,
      270,
      (x, y) => {
        R(x, y - 22, 56, 14, '#9e2f48');
        R(x - 4, y - 16, 8, 14, '#b83a55');
        R(x + 52, y - 16, 8, 14, '#b83a55');
        R(x + 2, y - 10, 52, 8, '#c9486a');
        R(x, y - 2, 3, 2, '#3a1d22');
        R(x + 53, y - 2, 3, 2, '#3a1d22');
      },
      3,
    );
    objet(
      304,
      270,
      (x, y) => {
        cadre(x, y - 34, 18, 34, '#1d1626', '#4a3a52');
        rond(x + 9, y - 10, 6, '#1d1626');
        rond(x + 9, y - 10, 2 + (Math.sin(t * 12) > 0), '#8d7aa0');
        rond(x + 9, y - 25, 4, '#1d1626');
      },
      4,
    );
    // cuisine de Pixel
    cadre(346, 216, 26, 54, '#4d6a70', '#f3f6ee');
    R(346, 236, 26, 1, '#4d6a70');
    R(350, 224, 2, 8, '#8aa3a5');
    R(350, 241, 2, 10, '#8aa3a5');
    R(384, 244, 56, 26, '#c96f4a');
    R(382, 241, 60, 4, '#f6ead0');
    R(392, 250, 18, 16, '#2b2036');
    R(394, 252, 14, 9, '#ff9a4a');
    R(416, 250, 20, 2, '#f6d08a');
    objet(
      396,
      241,
      (x, y) => {
        R(x, y - 9, 16, 9, '#566a86');
        R(x - 3, y - 7, 22, 2, '#3b4a61');
      },
      5,
    );
    if (e.flot < 0.4)
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.7 + i / 3) % 1;
        R(402 + Math.sin(k * 7 + i) * 3, 230 - k * 18, 3, 3, `rgba(255, 255, 255, ${0.7 - k * 0.7})`);
      }
    objet(
      424,
      241,
      (x, y) => {
        R(x, y - 8, 7, 8, '#ff5f8f');
        R(x + 7, y - 6, 2, 4, '#ff5f8f');
      },
      6,
    );
    // chambre de Bip
    objet(
      284,
      198,
      (x, y) => {
        R(x, y - 12, 46, 8, '#f6ead0');
        R(x, y - 8, 46, 6, '#e5584f');
        R(x - 2, y - 20, 4, 20, '#7d4a2a');
        R(x + 44, y - 14, 4, 14, '#7d4a2a');
        R(x + 3, y - 16, 12, 5, '#ffffff');
      },
      7,
    );
    objet(
      124,
      198,
      (x, y) => {
        R(x, y - 20, 26, 20, '#7d4a2a');
        R(x + 2, y - 17, 22, 7, '#9a6444');
        R(x + 2, y - 8, 22, 6, '#9a6444');
        R(x + 5, y - 28, 14, 8, '#e5584f');
        R(x + 2, y - 31, 20, 4, '#b83a3a');
        rond(x + 12, y - 24, 2, '#f6ead0');
      },
      8,
    );
    // salle de bain
    objet(
      380,
      198,
      (x, y) => {
        R(x, y - 18, 60, 14, '#ffffff');
        R(x - 3, y - 20, 66, 4, '#e4edf5');
        R(x + 4, y - 4, 5, 4, '#c9a24a');
        R(x + 51, y - 4, 5, 4, '#c9a24a');
        for (let i = 0; i < 7; i++)
          rond(x + 6 + i * 8, y - 22 - Math.abs(Math.sin(t * 2 + i)) * 3, 4, i % 2 ? '#ffffff' : '#d8f1ff');
      },
      9,
    );
    cadre(462, 144, 22, 26, '#a8688a', '#cfe9f5');
    R(465, 147, 3, 14, '#ffffff');
    objet(
      462,
      198,
      (x, y) => {
        R(x, y - 20, 22, 6, '#ffffff');
        R(x + 8, y - 14, 6, 14, '#e4edf5');
      },
      10,
    );
    // grenier et bureau de Camille
    rond(300, 80, 12, '#4a2c20');
    rond(300, 80, 10, '#8fa4d8');
    R(299, 70, 2, 21, '#4a2c20');
    R(290, 79, 21, 2, '#4a2c20');
    for (const [x, w, h, i] of [
      [232, 26, 20, 11],
      [238, 18, 34, 12],
      [374, 30, 22, 13],
    ])
      objet(
        x,
        126,
        (a, y) => {
          cadre(a, y - h, w, h > 30 ? 13 : h, '#5b3a22', '#c99a5e');
          R(a + w / 2 - 2, y - h, 4, h > 30 ? 13 : h, '#e6c48c');
        },
        i,
      );
    R(474, 106, 60, 4, '#c08a55');
    R(478, 110, 4, 16, '#7d4a2a');
    R(526, 110, 4, 16, '#7d4a2a');
    const eclat = e.fini ? 1 : 0.55 + Math.sin(t * 4) * 0.2;
    cadre(488, 80, 32, 26, '#4b3a2a', '#e4d2a8');
    R(492, 84, 24, 16, '#10303d');
    for (let i = 0; i < 4; i++) R(494, 86 + i * 4, 8 + ((i * 37) % 11), 2, `rgba(95, 251, 238, ${eclat})`);
    R(492, 103, 24, 2, '#b89f70');
    R(538, 92, 2, 14, '#2b2036');
    R(533, 88, 12, 5, '#ffd27a');
    // échelle cassée du deuxième étage
    R(184, 132, 2, 12, '#9a6444');
    R(206, 132, 2, 8, '#9a6444');
    R(184, 136, 22, 2, '#9a6444');
    R(188, 193, 24, 2, '#9a6444');
    R(192, 190, 2, 8, '#9a6444');
    R(204, 190, 2, 8, '#9a6444');
  }

  // ── Dessin complet ──
  const bulle = (x, y, txt, fond = '#f7eedb') => {
    c.font = '13px VT323, monospace';
    const l = txt.split('\n'),
      w = Math.max(...l.map((a) => c.measureText(a).width)) + 12,
      h = l.length * 11 + 7,
      g = Math.max(4, Math.min(W - w - 4, x - w / 2));
    R(g + 2, y - h, w - 4, h, fond);
    R(g, y - h + 2, w, h - 4, fond);
    R(x - 3, y, 6, 2, fond);
    R(x - 1, y + 2, 3, 2, fond);
    c.fillStyle = '#231c3b';
    c.textAlign = 'left';
    l.forEach((a, i) => c.fillText(a, g + 6, y - h + 12 + i * 11));
  };
  function dessiner() {
    const [coul, grav, temps] = e.bits,
      t = e.tm;
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.imageSmoothingEnabled = false;
    c.drawImage(fixe, 0, 0);
    {
      const x = 640 - ((t * 46) % 230);
      c.save();
      c.beginPath();
      c.rect(568, 200, 72, 60);
      c.clip();
      R(x, 240, 120, 16, '#e8e2cf');
      R(x, 249, 120, 4, '#3fa06b');
      for (let i = 0; i < 9; i++) R(x + 5 + i * 13, 242, 9, 6, '#ffd27a');
      c.restore();
    } // métro aérien
    {
      const r = hasard(9);
      for (let i = 0; i < 90; i++) {
        const x = r() * W,
          y = (r() * H + t * (150 + r() * 60)) % 342;
        if (x < 104 || x > 568 || y < 32) R(x, y, 1, temps ? 7 : 4, 'rgba(200, 205, 255, .4)');
      }
    }
    {
      const k = Math.sin(t * 23) > -0.93 || !temps;
      c.font = '27px VT323, monospace';
      c.textAlign = 'center';
      R(236, 33, 2, 3, '#231c3b');
      R(434, 33, 2, 3, '#231c3b');
      R(226, 8, 220, 26, '#1d1733');
      c.fillStyle = k ? '#ff5f8f' : '#7a3552';
      c.fillText('3615  OCTET', 336, 28);
      if (k) {
        c.globalAlpha = 0.13;
        R(220, 3, 232, 36, '#ff5f8f');
        c.globalAlpha = 1;
      }
    }
    objets();
    if (coul)
      for (let y = 272; y < 342; y += 8) {
        R(140, y, 20, 3, ['#ff5f8f', '#ffd27a', '#5fd38a', '#5aa9ff'][((y - 272) / 8) % 4]);
        R(138, y - 2, 3, 10, '#f7eedb');
        R(159, y - 2, 3, 10, '#f7eedb');
      }
    else {
      c.fillStyle = 'rgba(255, 255, 255, .5)';
      for (let y = 272; y < 342; y += 8) {
        c.fillRect(140, y, 3, 1);
        c.fillRect(148, y, 3, 1);
        c.fillRect(156, y, 3, 1);
      }
    }
    // ascenseur
    {
      const y = DJ.cabine(e);
      R(512, 132, 48, 60, '#2b2036');
      R(512, 192, 48, 78, '#2b2036');
      for (let k = 134; k < 270; k += 6) {
        R(514, k, 1, 4, '#544468');
        R(557, k, 1, 4, '#544468');
      }
      R(535, 132, 1, Math.max(0, y - 62 - 132), '#c9a24a');
      cadre(516, y - 62, 40, 62, '#c9a24a', '#8c4a35');
      R(519, y - 59, 34, 44, '#ffd27a');
      R(519, y - 59, 34, 3, '#fff3c9');
      R(516, y - 2, 40, 3, '#e8c66a');
    }
    for (const [q, nom, x, y] of [
      ['disko', 'repos', 430, 342, 0],
      ['cassette', 'danse', 260, 270, 1],
      ['pixel', 'repos', 466, 270, 1],
      ['bip', 'repos', 258, 198, 2],
    ]) {
      const k = e.flot;
      perso(
        q,
        k > 0.5 ? 'surpris' : e.fini ? 'danse' : nom,
        e.tm + x,
        x,
        y - k * (12 + Math.sin(e.t * 1.5 + x) * 4),
      );
    }
    // pièces pas encore visitées : dans le noir
    const zones = [
      [336, 276],
      [112, 276],
      [336, 204],
      [112, 204],
      [336, 132],
      [112, 132],
      [336, 56],
      [112, 56],
    ];
    zones.forEach(([x, y], i) => {
      const n = 0.74 * (1 - e.lum[i]);
      if (n > 0.01) R(x, y === 56 ? 63 : y, 224, y === 56 ? 63 : 66, `rgba(20, 14, 38, ${n})`);
    });
    // court-circuit entre l'entrée et la boulangerie
    {
      R(325, 276, 10, 5, '#3a3050');
      R(325, 337, 10, 5, '#3a3050');
      if (coul) {
        const r = hasard(1 + Math.floor(e.tm * 18) * 77);
        c.globalAlpha = 0.25;
        R(318, 281, 24, 56, '#ff3f5f');
        c.globalAlpha = 1;
        let x = 330;
        for (let y = 281; y < 337; y += 4) {
          const n = 330 + (r() - 0.5) * 14;
          R(Math.min(x, n), y, Math.abs(n - x) + 2, 2, '#ff8fa0');
          R(n, y, 2, 4, '#ffffff');
          x = n;
        }
      } else for (let y = 283; y < 336; y += 6) R(330, y, 1, 3, 'rgba(255, 255, 255, .5)');
    }
    if (!coul) {
      c.globalCompositeOperation = 'saturation';
      R(0, 0, W, H, '#808080');
      c.globalCompositeOperation = 'source-over';
    }
    if (!temps) {
      c.globalAlpha = 0.2;
      R(0, 0, W, H, '#6f9bff');
      c.globalAlpha = 1;
    }
    // tableau électrique
    c.textAlign = 'center';
    c.font = '13px VT323, monospace';
    c.fillStyle = '#3a2f2a';
    c.fillText('TABLEAU', 52, 166);
    [
      ['C', 'COULEUR', '#ff5f8f'],
      ['V', 'GRAVITÉ', '#5aa9ff'],
      ['B', 'TEMPS', '#ffb52e'],
    ].forEach(([k, nom, coulr], i) => {
      const y = 176 + i * 40,
        on = e.bits[i];
      cadre(18, y, 68, 36, '#241b2c', '#f1ead9');
      R(22, y + 4, 18, 28, '#241b2c');
      R(24, on ? y + 6 : y + 18, 14, 12, on ? coulr : '#77707e');
      R(26, on ? y + 8 : y + 20, 10, 2, '#ffffff');
      c.fillStyle = '#241b2c';
      c.font = '13px VT323, monospace';
      c.fillText(nom, 63, y + 13);
      c.font = '20px VT323, monospace';
      c.fillText(k, 56, y + 30);
      R(70, y + 21, 6, 6, on ? '#3fcf6b' : '#e23b4a');
    });
    // Octet, toujours en couleur
    const court = e.sol && Math.abs(e.vx) > 14,
      nom = e.choc
        ? 'surpris'
        : e.fini
          ? 'content'
          : !grav
            ? 'vole'
            : e.monte
              ? 'grimpe'
              : !e.sol
                ? 'saute'
                : court
                  ? 'marche'
                  : 'repos';
    perso('octet', nom, e.t, e.x, e.y, e.sens > 0);
    // les ajouts du chapitre 2 : fusibles, disquette rare, aspirateur
    ajouts(coul, temps);
    // indices des voisins (et du Minitel)
    const et = DJ.etage(e.y),
      pres = (x, d = 92) => Math.abs(e.x - x) < d,
      nf = e.fus.filter(Boolean).length;
    if (etat === 'debut') return;
    if (e.fini)
      bulle(440, 66, "14 NOV 1984, 23:47\nNe l'éteins pas. Il est encore vivant.\nCamille", '#8ffaf0');
    else if (et === 3 && e.x > 400)
      bulle(
        504,
        74,
        nf < 4
          ? `Le Minitel ne s'allume pas :\nil manque ${4 - nf} fusible${4 - nf > 1 ? 's' : ''}.`
          : 'Branche-toi !',
        '#8ffaf0',
      );
    else if (et === 0 && e.x > 330 && pres(430))
      bulle(
        430,
        290,
        coul ? 'Un court-circuit rouge ?\nCoupe la couleur : C' : 'Sans rouge, plus de danger.\nPasse !',
      );
    else if (et === 0 && e.x < 250)
      bulle(
        200,
        292,
        coul
          ? e.fus[0]
            ? "L'échelle colorée : ↑"
            : 'Un fusible derrière toi !'
          : "L'échelle a perdu ses couleurs…\nRemets-les : C",
      );
    else if (et === 1 && e.x < 330) bulle(260, 224, "Le grenier ? Prends l'ascenseur,\nau fond à droite.");
    else if (et === 1 && !e.aspi.ko && e.x < 500)
      bulle(
        420,
        222,
        temps
          ? "L'aspirateur ! Saute par-dessus,\nou fige-le (B) et saute dessus."
          : 'Il est figé :\nsaute dessus pour le débrancher !',
      );
    else if (et === 1 && e.x <= 512)
      bulle(
        452,
        214,
        temps
          ? "L'ascenseur ne s'arrête jamais !\nFige le temps : B"
          : 'Entre vite, puis remets\nle temps : B',
      );
    else if ((et === 1 || et === 2) && e.x > 512)
      bulle(
        470,
        160,
        temps ? 'Fige-le en haut : B' : 'Porte ouverte. Sors à gauche,\nou remets le temps : B',
      );
    else if (et === 2 && pres(230, 110))
      bulle(270, 152, grav ? "L'échelle a cassé, bip !\nCoupe la gravité : V" : 'Tu voles ! ↑ pour monter');
  }

  // ── la barre en jeu ──
  const duree = (t) => `${(t / 60) | 0}:${String((t % 60) | 0).padStart(2, '0')}`;
  let avantBarre = '';
  function barre() {
    const nf = e.fus.filter(Boolean).length,
      k = nf + duree(e.t) + e.rare + e.chocs;
    if (k === avantBarre) return;
    avantBarre = k;
    $('nb-fus').textContent = `${nf}/4`;
    $('chrono').textContent = duree(e.t);
    $('nb-chocs').textContent = e.chocs;
    $('pastille-rare').classList.toggle('trouvee', e.rare);
  }

  // ── les sons ──
  const SONS = {
    saut: 'saut',
    bit: 'bit',
    court: 'choc',
    aspire: 'rayon',
    debranche: 'detruit',
    fusible: 'disquette',
    rare: 'trouve',
    manque: 'alerte',
    gagne: 'porte',
  };

  // ── les écrans ──
  function ecran(nom) {
    etat = nom;
    for (const k of ['debut', 'pause', 'fin']) $(k).hidden = k !== nom;
    $('barre').hidden = $('bouton-pause').hidden = nom === 'debut' || nom === 'fin';
    window.Sons?.pause?.(nom === 'pause');
    if (nom === 'fin') {
      const et = DJ.etoiles(e);
      Progres.garder('disjoncteurs', et);
      $('etoiles-fin').textContent = Progres.texte(et);
      $('f-fus').textContent = `${e.fus.filter(Boolean).length}/4`;
      $('f-rare').textContent = e.rare ? 'trouvée' : 'non';
      $('f-aspi').textContent = e.aspi.ko ? 'débranché' : 'esquivé';
      $('f-temps').textContent = duree(e.t);
      $('conseil').textContent =
        et === 3
          ? 'Les 3 étoiles : bravo !'
          : !e.rare
            ? 'Pour une étoile de plus : la disquette rare flotte au fond de la chambre.'
            : "Pour une étoile de plus : fige l'aspirateur (B) et saute dessus.";
      $('suivant').hidden = !!Aventure.actif();
      Aventure.terminer(document.querySelector('#fin .carte-fin'), 'aventure.html');
    }
    document.querySelector(`#${nom} button`)?.focus();
  }
  function jouer(robot = false) {
    e = DJ.nouvelEtat();
    robotMemo = robot ? {} : null;
    for (const k in tenu) tenu[k] = false;
    window.Sons?.demarrer?.();
    document.activeElement?.blur();
    ecran('jeu');
  }

  // ── les touches (codes physiques : pareil en AZERTY et QWERTY) ──
  const TOUCHES = {
      ArrowLeft: 'gauche',
      ArrowRight: 'droite',
      ArrowUp: 'haut',
      ArrowDown: 'bas',
      Space: 'saut',
      KeyA: 'gauche',
      KeyD: 'droite',
      KeyW: 'haut',
      KeyS: 'bas',
    },
    BITS = { KeyC: 0, KeyV: 1, KeyB: 2 };
  addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.code === 'Escape' && !ev.repeat && (etat === 'jeu' || etat === 'pause'))
      return ecran(etat === 'jeu' ? 'pause' : 'jeu');
    if (ev.code === 'KeyM' && !ev.repeat) window.Sons?.muet?.();
    if (etat !== 'jeu') return;
    if (ev.code in TOUCHES) {
      tenu[TOUCHES[ev.code]] = true;
      ev.preventDefault();
    } else if (ev.code in BITS && !ev.repeat) DJ.couper(e, BITS[ev.code]);
  });
  addEventListener('keyup', (ev) => {
    if (ev.code in TOUCHES) tenu[TOUCHES[ev.code]] = false;
  });
  addEventListener('blur', () => {
    for (const k in tenu) tenu[k] = false;
    if (etat === 'jeu' && !robotMemo) ecran('pause');
  });
  // cliquer sur le tableau électrique coupe aussi un bit
  cv.onclick = (ev) => {
    if (etat !== 'jeu') return;
    const b = cv.getBoundingClientRect(),
      x = ((ev.clientX - b.left) / b.width) * W,
      y = ((ev.clientY - b.top) / b.height) * H;
    for (let i = 0; i < 3; i++) if (x > 18 && x < 86 && y > 176 + i * 40 && y < 212 + i * 40) DJ.couper(e, i);
  };
  $('jouer').onclick = () => jouer();
  $('reprendre').onclick = () => ecran('jeu');
  $('recommencer').onclick = $('rejouer').onclick = () => jouer();
  $('bouton-pause').onclick = () => ecran('pause');
  $('suivant').onclick = () => {
    location.href = 'grappin.html#jouer2';
  };

  // ── la boucle ──
  peindreFixe();
  dessiner();
  document.fonts?.load('13px VT323').then(() => {
    peindreFixe();
    dessiner();
  });
  let avant = performance.now(),
    reste = 0;
  function boucle(m) {
    reste = Math.min(0.1, reste + (m - avant) / 1000);
    avant = m;
    while (reste >= 1 / 120) {
      if (etat === 'jeu') {
        let t = tenu;
        if (robotMemo) {
          const r = DJ.robot(e, robotMemo);
          t = r.tenu;
          if (r.bit !== null) DJ.couper(e, r.bit);
        }
        DJ.pas(e, t, 1 / 120);
        for (const [nom] of e.bruit.splice(0)) {
          window.Sons?.jouer?.(SONS[nom]);
          // (26/12, fiche de Sica) court-circuit rouge : Lightning strike · aspirateur : Blunt-hit · victoire : boîte à musique
          if (nom === 'court') window.Effets?.jouer('foudre', e.x, e.y - 40, 0.6, { vitesse: 1.5 });
          if (nom === 'aspire') window.Effets?.jouer('coup', e.x, e.y - 30, 2, { vitesse: 1 });
          if (nom === 'gagne') window.Sons?.jouer?.('boite-musique');
        }
        window.Effets?.avancer(1 / 120);
        if (e.fini && e.t - e.fini > 2.2) ecran('fin');
      } else if (etat === 'debut') e.tm += 1 / 120;
      reste -= 1 / 120;
    }
    dessiner();
    if (window.Effets) {
      c.setTransform(2, 0, 0, 2, 0, 0);
      Effets.dessiner(c);
    }
    barre();
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
  Aventure.habiller();
  if (/^#robot/.test(location.hash)) jouer(true);
  else if (Aventure.actif() || location.hash === '#jouer') jouer();
  window.DisjTest = { etat: () => e, ecran };
}
