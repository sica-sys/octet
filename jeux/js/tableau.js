// 📞 Chapitre 7 · Le grand tableau : le dessin, les touches, les écrans. Les règles sont dans tableau-regles.js.
// Les dessins viennent de la maquette validée par Sica le 21/12 (artifact « Octet · Le grand tableau »).
{
  const T = Tableau,
    cv = document.getElementById('jeu'),
    c = cv.getContext('2d'),
    $ = (id) => document.getElementById(id);
  const { W, H, PRISES, SERVEUR, PLATEAUX, ANNUAIRE, prise } = T;
  c.scale(2, 2);
  c.imageSmoothingEnabled = false;
  let e,
    etat = 'debut';
  const tenu = {};

  // ── Octet (sprites du compagnon, palette Minitel) ──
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
  function octet(nom, t, x, pieds, miroir) {
    const l = OCTET.anims[nom].images;
    let q = (t * 1000) % l.reduce((n, m) => n + m.ms, 0),
      i = 0;
    while (q >= l[i].ms) q -= l[i++].ms;
    c.save();
    c.translate(Math.round(x), Math.round(pieds));
    if (miroir) c.scale(-1, 1);
    c.scale(0.8, 0.8);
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
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  const texte = (t, x, y, k, taille = 10, align = 'left', large) => {
    c.fillStyle = k;
    c.font = `${taille}px VT323, monospace`;
    c.textAlign = align;
    if (large) c.fillText(t, x, y, large);
    else c.fillText(t, x, y);
  };

  // ── le dessin ── (24/12, maquettes « Grand tableau v2 » et « Bonus Noël et 50 appels » validées par Sica)
  // le décor change avec le niveau : chapitre et bonus 2 = central ; bonus 3 = Noël ; bonus 4 = défi néon
  const theme = () => (e.niveau === 2 ? 'noel' : e.niveau === 3 ? 'defi' : 'central');
  const METIERS = {
    'Boul. Rossi': '#e0a526',
    'Chez Paulette': '#e0a526',
    'Cinéma Étoile': '#9b4fd1',
    Commissariat: '#2f6fd8',
    'Dr Martin': '#d8412f',
    "Gare de l'Est": '#2f8f83',
    'Hôtel du Nord': '#9b4fd1',
    Mairie: '#6b7a90',
    'Mme Lopez': '#6b7a90',
    Pharmacie: '#3aa35a',
    Pompiers: '#ff7a1a',
    'Taxis de nuit': '#2f8f83',
  };
  function piece() {
    const th = theme(),
      fondK =
        th === 'noel'
          ? ['#3a2114', '#24140b']
          : th === 'defi'
            ? ['#1f1240', '#120a26']
            : ['#13262b', '#0b1416'];
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, fondK[0]);
    g.addColorStop(1, fondK[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 32) R(x, 0, 1, 330, '#ffffff08'); // le papier peint rayé
    const l = c.createRadialGradient(380, 0, 10, 380, 0, 330);
    l.addColorStop(0, '#ffcc4a30');
    l.addColorStop(1, '#ffcc4a00');
    c.fillStyle = l;
    c.fillRect(0, 0, W, H);
    R(379, 0, 2, 14, '#2a2a2a');
    rond(380, 18, 6, '#ffe7a0'); // la lampe du plafond
    if (th === 'central' || th === 'defi') {
      // l'abat-jour vert et son cône de lumière
      c.fillStyle = th === 'defi' ? '#3c2a6e' : '#2f6b4a';
      c.beginPath();
      c.moveTo(366, 22);
      c.lineTo(394, 22);
      c.lineTo(386, 10);
      c.lineTo(374, 10);
      c.fill();
      c.globalAlpha = 0.07;
      c.fillStyle = '#ffe9a0';
      c.beginPath();
      c.moveTo(368, 22);
      c.lineTo(392, 22);
      c.lineTo(500, 330);
      c.lineTo(260, 330);
      c.fill();
      c.globalAlpha = 1;
    }
  }
  // la plante posée sur le cadre, en haut à gauche
  function plante() {
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i % 2 ? '#3aa35a' : '#2f8f83';
      c.beginPath();
      c.ellipse(116 + i * 4, 18 - (i % 3) * 4, 3.5, 9, (i - 3) * 0.4, 0, 7);
      c.fill();
    }
    R(110, 22, 26, 9, '#b8584a');
    R(110, 22, 26, 2, '#d0705a');
  }
  // l'horloge verte sur le bureau : l'heure de la nuit avance avec la partie
  function horloge() {
    const m = 20 + Math.floor(e.t / 6),
      h = theme() === 'noel' ? 23 : 0,
      t = `${String(h + Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    R(160, 335, 44, 20, '#141414');
    R(160, 335, 44, 1, '#444');
    texte(t, 182, 350, '#3ce07a', 16, 'center');
  }
  // Noël : neige, guirlande, nœuds, lanternes, cadeaux
  function noel() {
    c.fillStyle = '#f4f8ff';
    c.beginPath();
    c.moveTo(106, 33);
    for (let x = 106; x < 634; x += 14) c.quadraticCurveTo(x + 7, 22 - ((x * 7) % 5), x + 14, 33);
    c.lineTo(634, 38);
    c.lineTo(106, 38);
    c.fill();
    c.strokeStyle = '#1a1a1a';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, 6);
    for (let x = 0; x < W; x += 40) c.quadraticCurveTo(x + 20, 18, x + 40, 6);
    c.stroke();
    for (let x = 10, i = 0; x < W; x += 20, i++) {
      const y = 6 + Math.sin(((x % 40) / 40) * Math.PI) * 6,
        on = Math.floor(e.t * 2 + i) % 3;
      rond(x, y + 3, 2.5, on ? ['#ff4a3a', '#ffcc4a', '#3ce07a', '#4fa8ff'][i % 4] : '#5a4a3a');
    }
    for (const d of [-1, 1]) {
      const x = 380 + d * 50,
        y = 50;
      c.fillStyle = '#d8412f';
      c.beginPath();
      c.ellipse(x - 6, y, 8, 5, -0.5, 0, 7);
      c.ellipse(x + 6, y, 8, 5, 0.5, 0, 7);
      c.fill();
      rond(x, y, 3.5, '#a82a1c');
      R(x - 5, y + 2, 4, 12, '#d8412f');
      R(x + 1, y + 2, 4, 12, '#d8412f');
    }
    for (const x of [96, 638]) {
      R(x - 1, 40, 2, 8, '#2a2a2a');
      R(x - 6, 48, 12, 16, '#2a2a2a');
      R(x - 4, 50, 8, 12, '#ffcc4a');
      c.globalAlpha = 0.15;
      rond(x, 56, 18, '#ffcc4a');
      c.globalAlpha = 1;
    }
    for (const [x, k, r] of [
      [520, '#d8412f', '#ffcc4a'],
      [544, '#2f8f4a', '#d8412f'],
      [566, '#2f6fd8', '#ffffff'],
    ]) {
      R(x, 336, 20, 20, k);
      R(x + 8, 336, 4, 20, r);
      R(x, 344, 20, 4, r);
    }
    c.strokeStyle = '#2f8f4a';
    c.lineWidth = 5;
    c.beginPath();
    c.arc(225, 344, 9, 0, 7);
    c.stroke();
    rond(225, 335, 3, '#d8412f');
  }
  // défi : néon rose autour du cadre, bandes jaunes « attention »
  function defi() {
    c.save();
    c.strokeStyle = '#ff4fd8';
    c.lineWidth = 2;
    c.shadowColor = '#ff4fd8';
    c.shadowBlur = 8 + Math.sin(e.t * 3) * 3;
    c.strokeRect(108, 28, 524, 310);
    c.restore();
    for (let i = 0; i < 6; i++)
      for (const x0 of [140, 560]) {
        const x = x0 + i * 12;
        c.fillStyle = '#ffcc4a';
        c.beginPath();
        c.moveTo(x, 30);
        c.lineTo(x + 6, 30);
        c.lineTo(x + 2, 35);
        c.lineTo(x - 4, 35);
        c.fill();
      }
    c.save();
    c.strokeStyle = '#4ff0ff';
    c.lineWidth = 1.5;
    c.shadowColor = '#4ff0ff';
    c.shadowBlur = 6;
    c.strokeRect(342, 36, 76, 56);
    c.restore();
    R(470, 336, 12, 14, '#d8412f');
    R(481, 339, 4, 7, '#d8412f');
    c.globalAlpha = 0.45;
    for (let k = 0; k < 3; k++)
      rond(474 + k * 2 + Math.sin(e.t * 2 + k) * 2, 330 - k * 5 - ((e.t * 8) % 5), 2.5, '#ffffff');
    c.globalAlpha = 1;
  }
  function tableau() {
    const th = theme(),
      bois =
        th === 'defi'
          ? ['#2c1e5c', '#3c2a6e', '#4a3a8a', '#7a5cff', '#3c2a8a', '#c9b8ff']
          : ['#5b3520', '#3a2214', '#8a5a34', '#c9a24a', '#6b5220', '#ffe39a'];
    R(110, 30, 520, 306, bois[0]);
    R(116, 36, 508, 296, bois[1]); // le cadre en bois (en métal violet pour le défi)
    R(122, 42, 496, 286, '#16100c'); // le panneau en bakélite
    for (let y = 42; y < 328; y += 4) R(122, y, 496, 1, '#ffffff05');
    R(110, 30, 520, 3, bois[2]);
    // la plaque du serveur, tout en haut au milieu
    R(342, 36, 76, 56, '#2a3d48');
    R(344, 38, 72, 52, '#365566');
    texte('SERVEUR', 380, 47, '#ffffff', 11, 'center');
    texte('3615', 380, 88, '#9fe4ff', 12, 'center');
    // les étagères en laiton
    for (const p of PLATEAUX.slice(1)) {
      R(p.a, p.y, p.b - p.a, 4, bois[3]);
      R(p.a, p.y + 4, p.b - p.a, 2, bois[4]);
      R(p.a, p.y, p.b - p.a, 1, bois[5]);
      if (th === 'noel')
        for (let x = p.a; x < p.b - 8; x += 17) R(x, p.y - 2, 9 + ((x * 3) % 6), 2, '#f4f8ff');
    }
    // le bureau des opératrices, en bas
    R(0, 330, W, 30, th === 'defi' ? '#20163f' : '#6b4226');
    R(0, 330, W, 2, th === 'defi' ? '#7a5cff' : '#a06a3e');
    for (let x = 30; x < W; x += 90) R(x, 340, 40, 14, '#4a2c18');
  }
  function annuaire() {
    c.save();
    c.translate(4, 44); // droit (pas penché) : plus net à lire
    const th = theme(),
      vise = e.main && e.main !== e.final ? e.main.vers : null;
    R(3, 3, 102, 284, '#00000066');
    R(0, 0, 102, 284, '#fbf3dc');
    R(0, 0, 102, 22, th === 'noel' ? '#2f6b4a' : th === 'defi' ? '#2a1650' : '#c0532c');
    texte('ANNUAIRE', 51, 16, th === 'defi' ? '#4ff0ff' : '#ffffff', 14, 'center');
    ANNUAIRE.forEach(([nom, n], i) => {
      const y = 42 + i * 20.5;
      if (String(n) === vise) R(1, y - 14, 100, 20, Math.sin(e.t * 6) > 0 ? '#ffcc4a' : '#ffe08a');
      else if (i % 2) R(2, y - 13, 98, 19, '#efe2bf');
      R(5, y - 8, 5, 5, METIERS[nom] || '#888');
      texte(nom, 13, y, '#140d07', 13, 'left', 66);
      texte(String(n), 97, y, '#b02a10', 14, 'right');
    });
    if (th === 'noel') {
      c.fillStyle = '#f4f8ff';
      c.beginPath();
      c.ellipse(26, 0, 28, 5, 0, 0, 7);
      c.ellipse(80, 0, 26, 4, 0, 0, 7);
      c.fill();
    }
    R(45, -6, 12, 10, '#9aa4ad'); // la punaise
    c.restore();
  }
  function lampe(p) {
    const a = e.actifs.find((a) => a.de === p.n),
      branche = e.fils.find((f) => f.de === p.n || f.vers === p.n);
    let k = '#3b2e18';
    if (a) {
      const vite = a.reste !== undefined && a.reste < 8 ? 10 : 4;
      k = Math.sin(e.t * vite) > -0.2 ? (a === e.final ? '#7fd6ff' : '#ffcc4a') : '#5a4520';
    } else if (branche) k = '#6dff8a';
    if (e.fini && (e.t - e.fini) * 60 > PRISES.indexOf(p)) k = '#6dff8a';
    if (k !== '#3b2e18' && k !== '#5a4520') rond(p.x, p.y - 13, 6, k + '40');
    rond(p.x, p.y - 13, 3, k);
  }
  function prises() {
    for (const p of PRISES) {
      lampe(p);
      rond(p.x, p.y, 6, '#c9a24a');
      rond(p.x, p.y, 4.5, '#8a6a2a');
      rond(p.x, p.y, 3, '#060403');
      rond(p.x - 2, p.y - 2, 1, '#ffe39a');
      if (p !== SERVEUR) texte(p.n, p.x, p.y + 17, '#f3dfb0', 12, 'center');
    }
  }
  function cordon(ax, ay, bx, by, k) {
    const d = Math.hypot(bx - ax, by - ay),
      my = Math.max(ay, by) + 14 + d * 0.18;
    c.strokeStyle = '#00000066';
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(ax, ay + 2);
    c.quadraticCurveTo((ax + bx) / 2, my + 2, bx, by + 2);
    c.stroke();
    c.strokeStyle = k;
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(ax, ay);
    c.quadraticCurveTo((ax + bx) / 2, my, bx, by);
    c.stroke();
    R(ax - 2, ay - 2, 4, 6, '#c9a24a');
    R(bx - 2, by - 2, 4, 6, '#c9a24a');
  }
  function fils() {
    for (const f of e.fils) {
      const a = prise(f.de),
        b = prise(f.vers);
      cordon(a.x, a.y, b.x, b.y, f.k);
    }
    if (e.main) {
      const a = prise(e.main.de);
      cordon(a.x, a.y, e.x + e.sens * 12, e.y - 22, e.main.k);
    }
  }
  function parasite(p) {
    const y = p.sol - 9,
      a = p.ko ? 1 - p.ko * 2 : 1;
    if (a <= 0) return;
    c.globalAlpha = a;
    for (let i = 0; i < 18; i++) {
      const ang = i * 2.4 + e.t * 7 + p.ph,
        r = 4 + ((i * 7) % 5);
      R(p.x + Math.cos(ang) * r - 1, y + Math.sin(ang) * r - 1, 2, 2, i % 3 ? '#8b98a5' : '#dfe6ea');
    }
    rond(p.x, y, 5, '#5c6670');
    R(p.x - 3, y - 2, 2, 2, '#fff');
    R(p.x + 1, y - 2, 2, 2, '#fff');
    if (p.ronge > 0 && !p.ko)
      for (let i = 0; i < 3; i++)
        R(p.x - 6 + Math.random() * 12, y - 14 - Math.random() * 6, 2, 2, '#ffcc4a');
    c.globalAlpha = 1;
  }
  // ⚡ le boost posé devant une prise : un éclair jaune qui flotte (il clignote quand il va disparaître)
  function bonus(b) {
    if (b.vie < 2.5 && Math.floor(e.t * 8) % 2) return;
    const y = b.sol - 14 + Math.sin(e.t * 5) * 2;
    c.globalAlpha = 0.3;
    rond(b.x, y, 11, '#ffe27a');
    c.globalAlpha = 1;
    if (theme() === 'noel') {
      for (let k = 0; k < 6; k++) R(b.x - 1.5, y - 4 + k * 2, 3, 2, k % 2 ? '#ffffff' : '#d8412f');
      c.strokeStyle = '#d8412f';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(b.x - 3, y - 4, 4, 0, Math.PI, true);
      c.stroke();
      return;
    } // à Noël, le boost est un sucre d'orge
    c.fillStyle = '#ffcc4a';
    c.strokeStyle = '#2a1a0c';
    c.lineWidth = 1.5;
    c.beginPath();
    [
      [2, -9],
      [-5, 1],
      [0, 1],
      [-2, 9],
      [5, -2],
      [0, -2],
    ].forEach(([dx, dy], i) => (i ? c.lineTo(b.x + dx, y + dy) : c.moveTo(b.x + dx, y + dy)));
    c.closePath();
    c.fill();
    c.stroke();
  }
  function dessiner() {
    piece();
    tableau();
    if (theme() === 'noel') noel();
    if (theme() === 'defi') defi();
    else plante();
    annuaire();
    prises();
    fils();
    horloge();
    if (e.bonus) bonus(e.bonus);
    for (const p of e.parasites) parasite(p);
    for (const z of e.scies) {
      const y = z.sol - 9,
        a = e.t * 14 * Math.sign(z.v);
      c.fillStyle = '#c8ccd4';
      c.beginPath();
      for (let i = 0; i < 16; i++) {
        const r = i % 2 ? 6 : 9.5,
          b = a + (i * Math.PI) / 8;
        c.lineTo(z.x + Math.cos(b) * r, y + Math.sin(b) * r);
      }
      c.closePath();
      c.fill();
      rond(z.x, y, 3.5, '#5c6670');
      rond(z.x, y, 1.5, '#e8ecf0');
    } // la scie qui tourne
    if (e.boost > 0)
      for (let i = 1; i <= 3; i++) {
        c.globalAlpha = 0.18 * (4 - i);
        R(e.x - e.sens * i * 9 - 6, e.y - 26, 12, 22, '#ffcc4a');
      }
    c.globalAlpha = 1; // traînée du boost
    const anim = e.fini
      ? 'content'
      : e.peur
        ? 'peur'
        : e.geste
          ? 'branche'
          : !e.sol
            ? e.vy < 0
              ? 'saute'
              : 'tombe'
            : Math.abs(e.vx) > 5
              ? 'marche'
              : 'repos';
    octet(anim, e.t, e.x, e.y + 2, e.sens > 0);
    if (theme() === 'noel') {
      const x = e.x,
        y = e.y - 44,
        d = e.sens > 0 ? 1 : -1;
      c.fillStyle = '#d8412f';
      c.beginPath();
      c.moveTo(x - 13, y + 4);
      c.lineTo(x + 13, y + 4);
      c.lineTo(x - d * 16, y - 10);
      c.fill();
      R(x - 14, y + 2, 28, 5, '#ffffff');
      rond(x - d * 17, y - 10, 3.5, '#ffffff');
    } // le bonnet de Noël
    if (e.fini) {
      c.globalAlpha = Math.min(0.5, (e.t - e.fini) / 6);
      R(0, 0, W, H, '#ffffff');
      c.globalAlpha = 1;
    }
  }

  // ── la barre, les fiches d'appel (en haut à droite), la bulle ──
  const duree = (t) => `${(t / 60) | 0}:${String((t % 60) | 0).padStart(2, '0')}`;
  // une seule fiche en grand (celle qu'Octet tient, sinon la plus récente) ; les autres tiennent sur une ligne
  function tickets() {
    const grand = e.main || e.actifs[e.actifs.length - 1];
    // au plus 3 fiches courtes (les plus pressées) : les autres sont comptées sur une ligne
    const autres = e.actifs.filter((a) => a !== grand).sort((a, b) => (a.reste ?? 99) - (b.reste ?? 99)),
      cache = autres.length - 3;
    const lignes = [grand, ...autres.slice(0, 3)].filter(Boolean).map((a) => {
      // la grande fiche en premier, en haut
      const li = document.createElement('li');
      li.classList.toggle('final', a === e.final);
      li.classList.toggle('court', a !== grand && e.actifs.length > 1);
      const de = document.createElement('span');
      de.className = 'de';
      de.textContent = a === e.final ? '☎ Appel du 36 · inconnu' : `☎ Appel du ${a.de} · ${a.qui}`;
      const p = document.createElement('span');
      p.textContent = a.txt;
      li.append(de);
      if (a === grand && a !== e.final) {
        const n = document.createElement('strong');
        n.className = 'num';
        n.textContent = a.de;
        li.append(n);
        li.classList.add('grand');
      }
      li.append(p);
      if (a !== e.final) {
        const b = document.createElement('progress');
        b.max = a.duree;
        li.append(b);
        a.barre = b;
        a.li = li;
      }
      return li;
    });
    if (cache > 0) {
      const li = document.createElement('li');
      li.className = 'court attente';
      li.textContent = `+ ${cache} appel${cache > 1 ? 's' : ''} en attente`;
      lignes.push(li);
    }
    $('tickets').replaceChildren(...lignes);
  }
  function barre() {
    $('nb-faits').textContent = `${e.faits}/${e.total}`;
    $('boost').hidden = !(e.boost > 0);
    if (e.boost > 0) $('boost').textContent = `⚡ ${Math.ceil(e.boost)} s`;
    $('perdus').replaceChildren(
      ...Array.from({ length: e.N.sature }, (_, i) => {
        const l = document.createElement('i');
        l.className = 'lampe' + (i < e.perdus ? ' on' : '');
        return l;
      }),
    );
    $('progression').hidden = e.niveau === 0;
    $('progression-barre').style.width = `${(100 * (e.total - e.file.length - e.actifs.length)) / e.total}%`;
    $('chrono').textContent = duree(e.t);
    for (const a of e.actifs)
      if (a.barre) {
        a.barre.value = Math.max(0, a.reste);
        a.li.classList.toggle('urgent', a.reste < 8);
      }
  }
  let minuterie = 0;
  function dire(t, ms = 2800) {
    clearTimeout(minuterie);
    $('bulle').hidden = false;
    $('bulle').textContent = t;
    minuterie = setTimeout(() => {
      $('bulle').hidden = true;
    }, ms);
  }

  // ── ce que disent les règles (e.bruit) : un son, un message ──
  function bruits() {
    let fiches = false;
    for (const [q, x] of e.bruit.splice(0)) {
      const son = {
        appel: 'borne',
        prend: 'vise',
        branche: 'disquette',
        faux: 'coince',
        raccroche: 'choc',
        sature: 'mort',
        parasite: 'alerte',
        ronge: 'craque',
        ecrase: 'detruit',
        lache: 'touche',
        bzz: 'touche',
        saut: 'saut',
        final: 'porte',
        fini: 'victoire',
      }[q];
      if (son) window.Sons?.jouer?.(son);
      if (['appel', 'branche', 'raccroche', 'ronge', 'final', 'fini'].includes(q)) fiches = true;
      if (q === 'prend') fiches = true;
      if (q === 'prend')
        dire(
          x === e.final
            ? 'La fiche du 36… elle est froide.'
            : `Fiche du ${x.de} prise. Quel numéro ? Regarde l'annuaire.`,
        );
      else if (q === 'rien')
        dire(x === 'occupe' ? 'Cette ligne est déjà branchée.' : "Personne n'appelle ici.");
      else if (q === 'repose') dire('Fiche reposée.');
      else if (q === 'faux')
        dire(
          x === 'SERVEUR'
            ? "Le serveur ne répond qu'à un seul appel…"
            : `Le ${x} ? « Allô ? Mauvais numéro ! »`,
        );
      else if (q === 'branche')
        dire(`« Allô ? ${x.vers === '11' ? "Les pompiers, j'écoute !" : "Oui, j'écoute !"} »`);
      else if (q === 'raccroche') dire(`${x.qui} a raccroché…`);
      else if (q === 'ronge') dire(`Un parasite a rongé le fil du ${x.de} ! Rebranche-le.`);
      else if (q === 'ecrase') dire('Pschitt ! Parasite écrasé.', 1400);
      else if (q === 'lache') dire('Bzzz ! Octet a lâché la fiche.');
      else if (q === 'final') dire("Toutes les lampes s'éteignent… sauf une. Attention aux scies !", 3500);
      else if (q === 'scie') dire('Aïe ! Saute par-dessus les scies.', 1600);
      else if (q === 'fini')
        dire(
          e.niveau
            ? 'Tous les appels sont passés ! Le standard respire.'
            : '« Merci, Octet. La porte est ouverte. »',
          3500,
        );
      else if (q === 'bonus') dire('⚡ Un boost est apparu devant une prise !', 2200);
      else if (q === 'boost') dire('⚡ Boost ! 7 secondes pour foncer.', 1800);
    }
    if (fiches) tickets();
  }

  // ── les écrans ──
  function ecran(nom) {
    etat = nom;
    for (const k of ['debut', 'pause', 'fin']) $(k).hidden = k !== nom;
    $('barre').hidden = $('bouton-pause').hidden = nom === 'debut' || nom === 'fin';
    if (nom !== 'jeu') $('bulle').hidden = true;
    $('tickets').hidden = nom === 'debut' || nom === 'fin';
    window.Sons?.pause?.(nom === 'pause');
    document.querySelector(`#${nom} button:not([hidden])`)?.focus();
  }
  let niveau = 0;
  function jouer(n = niveau) {
    niveau = Aventure.actif() ? 0 : n;
    e = T.nouvelEtat({
      facile: Aventure.difficulte() === 'facile',
      graine: ((Math.random() * 1e9) | 0) + 1,
      niveau,
    });
    $('nom-pastille').textContent = [
      '7 · Central',
      'Bonus 2 · Le soir',
      'Bonus 3 · Noël',
      'Défi · 50 appels',
    ][niveau];
    document.body.dataset.theme = theme();
    for (const k in tenu) tenu[k] = false;
    tickets();
    window.Sons?.demarrer?.();
    document.activeElement?.blur();
    ecran('jeu');
  }
  function finir() {
    const et = T.etoiles(e);
    if (et) Progres.garder('tableau', et);
    const bonus = niveau > 0,
      N = e.N;
    $('nom-niveau').textContent = bonus
      ? `Niveau bonus ${niveau + 1} · ${N.nom}`
      : 'Chapitre 7 · Le grand tableau';
    $('titre-fin').textContent = e.perdu
      ? 'Le central sature'
      : bonus
        ? 'Tous les appels sont passés !'
        : 'La dernière porte est rebranchée';
    $('etoiles-fin').textContent = Progres.texte(et);
    $('f-faits').textContent = `${e.faits}/${e.total}`;
    $('f-perdus').textContent = e.perdus;
    $('f-coupes').textContent = e.coupes;
    $('f-temps').textContent = duree(e.fini || e.t);
    const tolere = bonus ? Math.floor(e.total / 10) : 0;
    $('conseil').textContent = e.perdu
      ? `${N.sature} appels ont raccroché. Regarde l'annuaire avant de partir avec la fiche, et prends les boosts ⚡.`
      : et === 3
        ? 'Les 3 étoiles : opératrice en chef !'
        : e.perdus > tolere
          ? bonus
            ? `Pour une étoile de plus : ${tolere} appels perdus au plus.`
            : 'Pour une étoile de plus : ne laisse raccrocher personne.'
          : "Pour une étoile de plus : écrase les parasites avant qu'ils rongent un fil.";
    $('suivant').hidden = !bonus || e.perdu || niveau === T.NIVEAUX.length - 1;
    $('souvenir').textContent =
      e.perdu || bonus
        ? ''
        : "Derrière le tableau, une porte s'ouvre sur le serveur 3615. Tout au fond, quelque chose ne fait aucun bruit : le Silence.";
    ecran('fin');
    if (!e.perdu && !bonus) Aventure.terminer(document.querySelector('#fin .carte-fin'), 'aventure.html');
  }

  // ── les touches (codes physiques : ZQSD en AZERTY, WASD en QWERTY) ──
  const TOUCHES = { ArrowLeft: 'gauche', ArrowRight: 'droite', KeyA: 'gauche', KeyD: 'droite' },
    SAUT = ['ArrowUp', 'Space', 'KeyW'],
    BAS = ['ArrowDown', 'KeyS'];
  addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.code === 'Escape' && !ev.repeat && (etat === 'jeu' || etat === 'pause'))
      return ecran(etat === 'jeu' ? 'pause' : 'jeu');
    if (ev.code === 'KeyM' && !ev.repeat) window.Sons?.muet?.();
    if (etat !== 'jeu') return;
    if (ev.code in TOUCHES) tenu[TOUCHES[ev.code]] = true;
    else if (SAUT.includes(ev.code)) {
      if (!ev.repeat) tenu.saut = true;
    } else if (BAS.includes(ev.code)) {
      if (!ev.repeat) tenu.bas = true;
    } else if (ev.code === 'KeyE' || ev.code === 'Enter') {
      if (!ev.repeat) T.interagir(e);
    } else return;
    ev.preventDefault();
  });
  addEventListener('keyup', (ev) => {
    if (ev.code in TOUCHES) tenu[TOUCHES[ev.code]] = false;
    if (SAUT.includes(ev.code)) tenu.saut = false;
  });
  addEventListener('blur', () => {
    for (const k in tenu) tenu[k] = false;
    if (etat === 'jeu') ecran('pause');
  });
  $('jouer').onclick = () => jouer(0);
  $('rejouer').onclick = $('recommencer').onclick = () => jouer();
  $('suivant').onclick = () => jouer(niveau + 1);
  // les niveaux bonus (pas en Aventure : un seul niveau par chapitre)
  $('niveaux').replaceChildren(
    ...T.NIVEAUX.slice(1).map((N, i) => {
      const b = document.createElement('button');
      b.className = 'discret';
      b.textContent = `Bonus ${i + 2} · ${N.nom} (${N.appels} appels)`;
      b.onclick = () => jouer(i + 1);
      return b;
    }),
  );
  $('reprendre').onclick = () => ecran('jeu');
  $('bouton-pause').onclick = () => ecran('pause');

  // ── la boucle ── (à l'accueil : une scène posée, deux fils branchés et un appel qui clignote)
  e = T.nouvelEtat();
  e.fils.push({ de: '31', vers: '17', k: '#d8412f' }, { de: '24', vers: '35', k: '#2f6fd8' });
  e.actifs.push({ de: '12', reste: 20 });
  e.x = 300;
  e.y = 250;
  let avant = performance.now(),
    reste = 0;
  function boucle(m) {
    reste = Math.min(0.1, reste + (m - avant) / 1000);
    avant = m;
    while (reste >= 1 / 120) {
      if (etat === 'jeu') {
        T.pas(e, tenu, 1 / 120);
        bruits();
        if (e.perdu || (e.fini && e.t - e.fini > 3.2)) {
          window.Sons?.jouer?.(e.perdu ? 'perdu' : 'boite-musique');
          finir();
        }
      } else if (etat === 'debut') e.t += 1 / 120;
      reste -= 1 / 120;
    }
    if (etat === 'jeu') barre();
    dessiner();
    requestAnimationFrame(boucle);
  }
  document.fonts.load('10px VT323').finally(() => requestAnimationFrame(boucle));
  Aventure.habiller();
  if (Aventure.actif() || location.hash === '#jouer') jouer();
  else ecran('debut');
  window.TableauTest = {
    etat: () => e,
    tenu,
    jouer,
    ecran,
    avancer: (dt) => {
      T.pas(e, tenu, dt);
      bruits();
      tickets();
      barre();
      dessiner();
    },
  };
}
