// 🔌 Prise-grappin : le dessin, le clavier et la boucle (les règles sont dans grappin-regles.js)
(() => {
  const VH = 720,
    NIVEAUX = Grappin.NIVEAUX; // le monde fait 720 de haut ; la largeur vue suit la fenêtre
  const cv = document.getElementById('jeu'),
    c = cv.getContext('2d');
  const $ = (id) => document.getElementById(id);
  let n = 0,
    N = NIVEAUX[0],
    e = Grappin.nouvelEtat(N),
    etat = 'accueil',
    cam = 0,
    avant = 0,
    etincelles = [],
    flash = 0,
    flashCouleur = '255,77,94',
    VW = 1280,
    depuis = 0;
  const k = { g: false, d: false, saut: false, grappin: false, monte: false, descend: false };
  const dits = new Set(); // les conseils déjà affichés une fois
  Dessin.preparer({ monde: 'grappin' }); // les lueurs des disquettes et du serveur

  // les étoiles gagnées, gardées dans le navigateur (si possible)
  let etoiles = [0, 0, 0];
  try {
    etoiles = JSON.parse(localStorage.getItem('octet-grappin-etoiles')) || etoiles;
  } catch (_) {}
  function garderEtoiles() {
    try {
      localStorage.setItem('octet-grappin-etoiles', JSON.stringify(etoiles));
    } catch (_) {}
    Progres.garder('grappin', Math.max(...etoiles));
  }

  function taille() {
    const r = devicePixelRatio || 1;
    cv.width = innerWidth * r;
    cv.height = innerHeight * r;
  }
  addEventListener('resize', taille);
  taille();

  // ── clavier et souris ──
  const TOUCHES = {
    ArrowLeft: 'g',
    KeyA: 'g',
    KeyQ: 'g',
    ArrowRight: 'd',
    KeyD: 'd',
    Space: 'saut',
    KeyW: 'saut',
    KeyZ: 'saut',
    KeyX: 'grappin',
    ShiftLeft: 'grappin',
    ArrowUp: 'monte',
    ArrowDown: 'descend',
  };
  addEventListener('keydown', (ev) => {
    if (ev.code === 'Escape' && (etat === 'jeu' || etat === 'pause')) {
      basculerPause();
      return;
    }
    if (etat === 'accueil' && /^Digit[123]$/.test(ev.code)) {
      lancer(+ev.code.slice(5) - 1);
      return;
    }
    const t = TOUCHES[ev.code];
    if (!t) return;
    ev.preventDefault();
    k[t] = true;
    if (t === 'monte' && !e.corde) k.saut = true; // ↑ = sauter quand on n'est pas accroché
  });
  addEventListener('keyup', (ev) => {
    const t = TOUCHES[ev.code];
    if (!t) return;
    k[t] = false;
    if (t === 'monte') k.saut = false;
  });
  cv.addEventListener('mousedown', () => {
    k.grappin = true;
  });
  addEventListener('mouseup', () => {
    k.grappin = false;
  });
  addEventListener('blur', () => {
    Object.keys(k).forEach((x) => (k[x] = false));
    if (etat === 'jeu') basculerPause();
  });

  // ── écrans ──
  function cartesNiveaux() {
    // les 3 cartes de l'accueil (textes fixes : aucune donnée extérieure)
    $('niveaux').innerHTML = NIVEAUX.map(
      (v, i) => `<button class="niveau" data-n="${i}" data-decor="${v.decor}">
      <span class="niveau-num">${i + 1}</span><b>${v.nom}</b><span>${['Araignées lentes', 'Araignées rapides + piétons', 'Gardiennes + foule au téléphone'][i]}</span>
      <span class="niveau-obj"><i class="ico ico-${v.objet}"></i>${v.objets.length} ${v.objets_nom} + 1 disquette</span>
      <span class="niveau-etoiles">${[0, 1, 2].map((s) => `<em class="${s < etoiles[i] ? '' : 'eteinte'}">★</em>`).join('')}</span></button>`,
    ).join('');
    document.querySelectorAll('.niveau').forEach((b) => (b.onclick = () => lancer(+b.dataset.n)));
  }
  function lancer(i = n) {
    n = i;
    N = NIVEAUX[n];
    e = Grappin.nouvelEtat(N);
    cam = 0;
    etincelles = [];
    flash = 0;
    depuis = 0;
    etat = 'jeu';
    document.body.dataset.decor = N.decor;
    ['accueil', 'fin', 'pause'].forEach((x) => ($(x).hidden = true));
    $('aide').classList.remove('efface');
    $('nom-niveau').textContent = `${n + 1} · ${N.nom}`;
    $('total').textContent = N.objets.length;
    $('ico-objet').className = `ico ico-${N.objet}`;
    $('pastille-rare').classList.remove('trouvee');
    try {
      Sons.demarrer();
      Sons.monde('defaut');
    } catch (_) {}
    if (n === 1)
      conseil(
        'n2',
        'Immeuble : araignées plus rapides, et des voisins scotchés à leur téléphone. Saute par-dessus !',
      );
    if (n === 2)
      conseil('n3', 'Métro : des araignées gardent certaines prises. Prends-en une autre… ou fonce dessus !');
  }
  function basculerPause() {
    etat = etat === 'pause' ? 'jeu' : 'pause';
    $('pause').hidden = etat !== 'pause';
    $('aide').classList.toggle('efface', etat === 'jeu' && depuis > 10);
    try {
      Sons.pause(etat === 'pause');
    } catch (_) {}
  }
  function accueil() {
    etat = 'accueil';
    ['fin', 'pause'].forEach((x) => ($(x).hidden = true));
    $('accueil').hidden = false;
    cartesNiveaux();
  }
  $('rejouer').onclick = () => lancer(n);
  $('recommencer').onclick = () => lancer(n);
  $('reprendre').onclick = basculerPause;
  $('suivant').onclick = () => lancer(n + 1);
  $('vers-niveaux').onclick = accueil;
  $('pause-niveaux').onclick = accueil;
  $('bouton-pause').onclick = () => {
    if (etat === 'jeu' || etat === 'pause') basculerPause();
  };
  cartesNiveaux();
  $('total').textContent = N.objets.length;

  let bulleFin = 0;
  function conseil(cle, texte) {
    if (dits.has(cle)) return;
    dits.add(cle);
    $('bulle').textContent = texte;
    $('bulle').hidden = false;
    bulleFin = e.t + 4;
  }

  // ── les 3 décors : fond, sol, et la façon dont la prise est fixée ──
  const DECORS = {
    circuits: {
      fond() {
        const g = c.createLinearGradient(0, 0, 0, VH);
        g.addColorStop(0, '#0d4144');
        g.addColorStop(1, '#051618');
        c.fillStyle = g;
        c.fillRect(0, 0, VW, VH);
        for (let i = -1; i < VW / 260 + 2; i++) {
          // au loin : des baies de serveurs et leurs voyants
          const x = i * 260 - ((cam * 0.2) % 260),
            h = 260 + (((i % 3) + 3) % 3) * 40;
          c.fillStyle = 'rgba(20,70,72,.45)';
          c.fillRect(x, VH - h - 60, 120, h);
          for (let l = 0; l < 6; l++) {
            c.fillStyle =
              Math.sin(e.t * 2 + i * 3 + l) > 0.3 ? 'rgba(95,251,238,.55)' : 'rgba(95,251,238,.12)';
            c.fillRect(x + 14, VH - h - 40 + l * 34, 8, 4);
            c.fillStyle = 'rgba(46,196,182,.14)';
            c.fillRect(x + 30, VH - h - 40 + l * 34, 74, 4);
          }
        }
        c.strokeStyle = 'rgba(46,196,182,.14)';
        c.lineWidth = 3; // plus près : des pistes de circuit
        for (let i = -1; i < VW / 190 + 2; i++) {
          const x = i * 190 - ((cam * 0.45) % 190),
            y = 80 + (((i % 3) + 3) % 3) * 60;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + 70, y);
          c.lineTo(x + 110, y + 60);
          c.lineTo(x + 110, 430);
          c.stroke();
          c.fillStyle = 'rgba(242,182,50,.22)';
          c.beginPath();
          c.arc(x, y, 6, 0, 7);
          c.fill();
        }
      },
      sol: ['#0f2f31', '#2ec4b6', 'rgba(242,182,50,.5)'],
      cable: '#1d4a4b',
    },
    immeuble: {
      fond() {
        const g = c.createLinearGradient(0, 0, 0, VH);
        g.addColorStop(0, '#2d2233');
        g.addColorStop(1, '#140e17');
        c.fillStyle = g;
        c.fillRect(0, 0, VW, VH);
        for (let i = -1; i < VW / 300 + 2; i++) {
          // par la fenêtre : l'immeuble d'en face, quelques fenêtres allumées
          const x = i * 300 - ((cam * 0.15) % 300),
            j = Math.floor((cam * 0.15) / 300) + i;
          c.fillStyle = 'rgba(60,42,70,.35)';
          c.fillRect(x + 20, 120, 220, 520);
          for (let r = 0; r < 6; r++)
            for (let q = 0; q < 4; q++) {
              const allume = (((j * 7 + r * 3 + q * 5) % 7) + 7) % 7 < 2;
              c.fillStyle = allume ? 'rgba(242,182,50,.28)' : 'rgba(20,12,24,.45)';
              c.fillRect(x + 36 + q * 52, 140 + r * 80, 30, 44);
            }
        }
        c.strokeStyle = 'rgba(255,220,180,.07)';
        c.lineWidth = 2; // le papier peint à rayures de la cage d'escalier
        for (let i = -1; i < VW / 40 + 2; i++) {
          const x = i * 40 - ((cam * 0.6) % 40);
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, VH);
          c.stroke();
        }
        c.strokeStyle = 'rgba(200,170,140,.18)';
        c.lineWidth = 5; // la rampe d'escalier
        for (let i = -1; i < VW / 520 + 2; i++) {
          const x = i * 520 - ((cam * 0.6) % 520);
          c.beginPath();
          c.moveTo(x, 520);
          c.lineTo(x + 260, 360);
          c.lineTo(x + 520, 520);
          c.stroke();
        }
      },
      sol: ['#3a3340', '#f2b632', 'rgba(255,255,255,.16)'],
      cable: '#5b5363',
    },
    metro: {
      fond() {
        const g = c.createLinearGradient(0, 0, 0, VH);
        g.addColorStop(0, '#141b26');
        g.addColorStop(1, '#0a0e14');
        c.fillStyle = g;
        c.fillRect(0, 0, VW, VH);
        c.fillStyle = 'rgba(223,230,232,.09)'; // la voûte carrelée blanche du métro
        for (let r = 0; r < 9; r++)
          for (let i = -1; i < VW / 34 + 2; i++) {
            const x = i * 34 - ((cam * 0.5) % 34) + (r % 2) * 17;
            c.beginPath();
            c.roundRect(x, 170 + r * 40, 30, 16, 4);
            c.fill();
          }
        for (let i = -1; i < VW / 420 + 2; i++) {
          // les lampes et un panneau de station
          const x = i * 420 - ((cam * 0.5) % 420);
          c.fillStyle = 'rgba(255,236,170,.35)';
          c.beginPath();
          c.ellipse(x + 100, 140, 26, 8, 0, 0, 7);
          c.fill();
          c.fillStyle = '#1f3b7a';
          c.beginPath();
          c.roundRect(x + 220, 300, 130, 34, 6);
          c.fill();
          c.fillStyle = 'rgba(255,255,255,.85)';
          c.font = 'bold 18px sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('OCTET', x + 285, 318);
        }
        c.strokeStyle = '#3a4250';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(0, 60);
        c.lineTo(VW, 60);
        c.stroke(); // la caténaire (le câble électrique du plafond)
      },
      sol: ['#4a4f57', '#f2d24b', 'rgba(255,255,255,.12)'],
      cable: '#3a4250',
      rails: true,
    },
  };

  function sols() {
    const D = DECORS[N.decor],
      [fondSol, bord, motif] = D.sol;
    if (D.rails) {
      c.fillStyle = '#05070a';
      c.fillRect(0, 640, VW, 80);
      c.fillStyle = '#2a2018';
      for (let i = -1; i < VW / 40 + 2; i++) c.fillRect(i * 40 - (cam % 40), 683, 26, 18);
      c.fillStyle = '#7d858f';
      c.fillRect(0, 676, VW, 5);
      c.fillRect(0, 702, VW, 5);
    }
    for (const [a, b, h] of N.sols) {
      const x = a - cam;
      if (x > VW || x + (b - a) < 0) continue;
      c.fillStyle = fondSol;
      c.fillRect(x, h, b - a, VH - h);
      c.fillStyle = bord;
      c.fillRect(x, h, b - a, 6);
      c.fillStyle = motif;
      for (let i = a + 30; i < b - 10; i += 60) c.fillRect(i - cam, h + 18, 22, 4);
    }
    const g = c.createLinearGradient(0, 600, 0, VH);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,.5)');
    c.fillStyle = g;
    c.fillRect(0, 600, VW, VH - 600);
  }
  // (31/12, remarque de Sica) les gouttes éclatent sur chaque sol, plus au milieu du décor
  function gouttesAuSol() {
    for (const [a, b, h] of N.sols)
      for (let x = a + 8; x < b - 8; x += 12) {
        if (x - cam < -20 || x - cam > VW + 20) continue;
        const temps = e.t * 14 + x * 0.37,
          image = Math.floor(temps) % 3, // 3 images : la goutte touche, éclate, retombe
          r = Math.sin(x * 12.9 + Math.floor(temps / 3) * 78.2) * 43758.5;
        if (r - Math.floor(r) > 0.3) continue; // une place sur trois environ, jamais la même
        const [ecart, haut, clair] = [
          [0, 5, 0.85],
          [7, 11, 0.7],
          [11, 6, 0.4],
        ][image];
        c.fillStyle = `rgba(190,215,255,${clair})`;
        c.fillRect(x - cam - ecart, h - haut, 4, 4);
        if (ecart) c.fillRect(x - cam + ecart, h - haut, 4, 4);
      }
  }
  function prise(px, py, etatPrise, gardee) {
    const x = px - cam;
    if (x < -60 || x > VW + 60) return;
    const D = DECORS[N.decor];
    c.strokeStyle = D.cable;
    c.lineWidth = N.decor === 'immeuble' ? 10 : 4; // câble (ou gaine grise dans l'immeuble)
    c.beginPath();
    c.moveTo(x, N.decor === 'metro' ? 60 : 0);
    c.lineTo(x, py - 22);
    c.stroke();
    if (etatPrise) {
      c.fillStyle = 'rgba(242,182,50,.18)';
      c.beginPath();
      c.arc(x, py, 38, 0, 7);
      c.fill();
    }
    if (gardee) {
      c.strokeStyle = 'rgba(255,77,94,.7)';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(x, py, 32, 0, 7);
      c.stroke();
    }
    Dessin.boite(c, x - 22, py - 22, 44, 44, 9, gardee ? '#d8c3c3' : etatPrise ? '#fff3c4' : '#e9dcc0');
    c.fillStyle = '#2a2118';
    c.fillRect(x - 9, py - 8, 5, 12);
    c.fillRect(x + 4, py - 8, 5, 12);
    if (etatPrise === 'vise') {
      c.strokeStyle = 'rgba(242,182,50,.75)';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(x, py, 30 + Math.sin(e.t * 8) * 3, 0, 7);
      c.stroke();
    }
  }
  function fil(ox, oy) {
    const cx = e.corde.x - cam,
      cy = e.corde.y;
    c.strokeStyle = '#2a2118';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(ox, oy);
    c.lineTo(cx, cy);
    c.stroke();
    c.strokeStyle = '#f2b632';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(ox, oy);
    c.lineTo(cx, cy);
    c.stroke();
  }
  function visee(ox, oy, p) {
    c.save();
    c.setLineDash([6, 8]);
    c.lineDashOffset = -e.t * 40;
    c.strokeStyle = 'rgba(242,182,50,.55)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(ox, oy);
    c.lineTo(p[0] - cam, p[1]);
    c.stroke();
    c.restore();
  }
  function araignee(x, y, taille, tourne) {
    // un bug-araignée : corps violet, yeux rouges, 8 pattes
    if (x < -50 || x > VW + 50) return;
    c.save();
    c.translate(x, y);
    c.scale(taille, taille);
    if (tourne) c.rotate(e.t * 9);
    Dessin.rond(c, 0, 0, 17, 'rgba(255,77,94,.28)');
    c.strokeStyle = '#2a1633';
    c.lineWidth = 2.5;
    c.lineCap = 'round';
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const b = Math.sin(e.t * 18 + i * 1.7) * 3;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(s * 11, -5 + i * 4 + b);
        c.lineTo(s * 17, 3 + i * 4 + b);
        c.stroke();
      }
    Dessin.rond(c, 0, 0, 9, '#2a1633');
    Dessin.rond(c, 0, -2, 6, '#5a2a6e');
    Dessin.rond(c, -3, -3, 2.6, '#ff4d5e');
    Dessin.rond(c, 3, -3, 2.6, '#ff4d5e');
    Dessin.rond(c, -2.4, -3.6, 0.9, '#fff');
    Dessin.rond(c, 3.6, -3.6, 0.9, '#fff');
    c.restore();
  }

  // un piéton au téléphone : tête penchée sur l'écran, la lumière bleue sur le visage (clin d'œil à aujourd'hui)
  // chacun a son style : manteau, cheveux, sac ; les pressés (plus rapides) ont l'écharpe qui vole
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
  function pieton(p, i) {
    const h = N.sols[p.sol][2],
      x = p.x - cam;
    if (x < -50 || x > VW + 50) return;
    const S = STYLES[i % STYLES.length],
      presse = p.vitesse > 180,
      f = e.t * (presse ? 13 : 9) + i,
      pas = Math.sin(f),
      haut = Math.abs(Math.cos(f)) * 2;
    c.save();
    c.translate(x, h);
    c.scale(p.sens, 1);
    c.fillStyle = 'rgba(0,0,0,.22)';
    c.beginPath();
    c.ellipse(0, 0, 15, 3.5, 0, 0, Math.PI * 2);
    c.fill(); // l'ombre au sol
    c.translate(0, -haut);
    // les jambes : cuisse puis mollet, le genou plie ; la jambe du fond plus sombre
    const jambe = (s, k) => {
      const g = [s * 6, -15 + Math.max(0, -s) * 2],
        pied = [s * 11, -1 + Math.max(0, s) * -1];
      c.strokeStyle = k;
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(0, -30);
      c.lineTo(g[0], g[1]);
      c.lineTo(pied[0] - 1, pied[1] - 2);
      c.stroke();
      Dessin.boite(c, pied[0] - 4, pied[1] - 4, 11, 5, 2, '#1b1b22');
    };
    jambe(-pas, '#20242e');
    jambe(pas, S.pantalon);
    if (S.sac === 'dos') Dessin.boite(c, -17, -56, 10, 20, 4, S.sacK); // le sac à dos
    // le manteau : un peu évasé, avec son ombre, ses boutons et son col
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
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.fillRect(5, -50, 2, 2);
    c.fillRect(5, -42, 2, 2);
    c.fillRect(5, -34, 2, 2);
    if (S.sac === 'bandouliere') {
      c.strokeStyle = S.sacK;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(8, -57);
      c.lineTo(-9, -34);
      c.stroke();
      Dessin.boite(c, -15, -36, 11, 10, 3, S.sacK);
    }
    if (presse) {
      const v = Math.sin(f * 2) * 2;
      c.fillStyle = '#f2e6c9';
      c.fillRect(-9, -61, 18, 4);
      c.beginPath();
      c.moveTo(-8, -60);
      c.lineTo(-19, -59 + v);
      c.lineTo(-18, -54 + v);
      c.lineTo(-7, -57);
      c.closePath();
      c.fill();
      c.fillStyle = '#c8553d';
      c.fillRect(-19, -58 + v, 2, 3);
    } // l'écharpe qui flotte derrière
    else {
      c.fillStyle = S.ombre;
      c.fillRect(-9, -60, 18, 4);
    } // le col
    // le bras de derrière balance, le bras de devant tient le téléphone devant le visage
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
    Dessin.rond(c, 16, -55, 2.5, S.peau); // la main
    // la tête penchée vers l'écran, le cou en avant
    c.fillStyle = S.peau;
    c.fillRect(2, -63, 5, 5);
    c.save();
    c.translate(6, -69);
    c.rotate(0.32);
    Dessin.rond(c, 0, 0, 8.5, S.peau);
    c.fillStyle = S.cheveux;
    if (S.coiffure === 'court') {
      c.beginPath();
      c.arc(-1, -1, 9, Math.PI * 0.9, Math.PI * 2.02);
      c.fill();
    } else if (S.coiffure === 'chignon') {
      c.beginPath();
      c.arc(-1, -1, 9, Math.PI * 0.85, Math.PI * 2);
      c.fill();
      Dessin.rond(c, -8, -7, 4.5, S.cheveux);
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
    } // casquette et sa visière
    c.fillStyle = '#1b1b22';
    c.fillRect(4, 1, 2, 1.5); // l'œil, baissé sur l'écran
    c.fillStyle = 'rgba(120,190,255,.3)';
    c.beginPath();
    c.arc(4, 3, 5, 0, Math.PI * 2);
    c.fill(); // le reflet bleu de l'écran sur le visage
    c.restore();
    Dessin.boite(c, 14, -61, 6, 10, 2, '#1b1f2a');
    c.fillStyle = '#8fd0ff';
    c.fillRect(15, -60, 4, 7); // le téléphone
    if (Math.sin(e.t * 3 + i) > 0.6) {
      c.fillStyle = '#fff';
      c.fillRect(16, -58, 2, 1);
    } // une notification
    c.restore();
  }

  function dessiner() {
    const S = cv.height / VH;
    VW = cv.width / S; // toute la fenêtre est remplie : plus de bande vide
    c.setTransform(S, 0, 0, S, 0, 0);
    cam += (e.x - VW * 0.38 - cam) * 0.12;
    cam = Math.max(0, Math.min(Math.max(0, N.fin - VW), cam));
    DECORS[N.decor].fond();
    if (N.decor === 'immeuble') window.Effets?.fond(c, 'orage', e.t, 0, 0, VW, VH * 1.12, 0.55); // (26/12, fiche de Sica) l'orage derrière les toits ; (31/12) la pluie tombe jusqu'en bas
    sols();
    if (N.decor === 'immeuble') gouttesAuSol();
    const gardes = Grappin.gardiennes(e);
    const vise = !e.corde && etat === 'jeu' && !e.sol ? Grappin.prisePossible(e) : null;
    N.prises.forEach(([px, py], i) =>
      prise(
        px,
        py,
        e.corde && e.corde.x === px ? 'tient' : vise && vise[0] === px ? 'vise' : '',
        gardes.some((g) => !g.vaincue && g.posee && g.prise === i),
      ),
    );
    for (const g of gardes)
      if (!g.vaincue) {
        c.strokeStyle = 'rgba(230,230,240,.5)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(g.x - cam, 60);
        c.lineTo(g.x - cam, g.y);
        c.stroke();
        araignee(g.x - cam, g.y, 2.1, false);
      }
    N.objets.forEach(([x, y], i) => {
      if (!e.obj[i]) ObjetsDessin.dessiner(c, N.objet, x - cam, y, e.t, i);
    });
    if (!e.rare) Dessin.disquette(c, N.disquette[0] - cam, N.disquette[1], e.t, 0);
    const [sx, sy] = N.serveur;
    Dessin.minitel(c, sx - cam, sy, true, e.t, true);
    const ox = e.x - cam,
      oy = e.y - Grappin.HAUT / 2;
    if (vise) visee(ox, oy, vise);
    if (e.corde) fil(ox + 10 * -e.sens, oy + 8);
    e.pietons.forEach(pieton);
    for (const a of e.bugs) araignee(a.x - cam, a.y, 1.6, a.tombe);
    const nom =
      e.choc > 0
        ? 'peur'
        : e.corde
          ? 'vole'
          : !e.sol
            ? e.vy < 0
              ? 'saute'
              : 'tombe'
            : Math.abs(e.vx) > 30
              ? 'marche'
              : 'repos';
    Dessin.octet(c, { x: ox, y: e.y, sens: e.sens, nom, t: e.t, pas: nom === 'marche' ? e.x / 18 : null });
    etincelles = etincelles.filter((p) => (p.v -= 1 / 60) > 0);
    for (const p of etincelles) {
      p.x += p.vx / 60;
      p.y += p.vy / 60;
      p.vy += 9;
      c.fillStyle = `rgba(${p.coul},${Math.min(1, p.v * 2)})`;
      c.fillRect(p.x - cam, p.y, 4, 4);
    }
    if (flash > 0) {
      c.fillStyle = `rgba(${flashCouleur},${flash * 0.5})`;
      c.fillRect(0, 0, VW, VH);
      flash = Math.max(0, flash - 1 / 60);
    }
  }
  function etincelle(x, y, coul = '255,220,120', nb = 14) {
    for (let i = 0; i < nb; i++)
      etincelles.push({
        x,
        y,
        coul,
        vx: (Math.random() - 0.5) * 420,
        vy: (Math.random() - 0.8) * 300,
        v: 0.4 + Math.random() * 0.3,
      });
  }

  function temps(t) {
    const s = Math.floor(t);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  function hud() {
    $('disq').textContent = e.pris;
    $('chutes').textContent = e.chutes;
    $('chasses').textContent = e.chasses;
    $('chrono').textContent = temps(e.t);
    const f = Math.max(0, Math.min(1, (e.x - 120) / (N.serveur[0] - 120))) * 100;
    $('route-fait').style.width = f + '%';
    $('route-octet').style.left = f + '%';
    if (!$('bulle').hidden && e.t > bulleFin) $('bulle').hidden = true;
    if (depuis > 10) $('aide').classList.add('efface');
  }
  function finir() {
    etat = 'fin';
    $('fin').hidden = false;
    try {
      Sons.jouer('boite-musique');
    } catch (_) {}
    const nb = Grappin.etoiles(e);
    etoiles[n] = Math.max(etoiles[n], nb);
    garderEtoiles();
    $('etoiles').innerHTML = [0, 1, 2]
      .map((i) => `<span class="${i < nb ? '' : 'eteinte'}">★</span>`)
      .join('');
    $('titre-fin').textContent =
      n === NIVEAUX.length - 1 ? 'Les 3 niveaux sont finis !' : 'Branché sur le serveur !';
    $('f-disq').textContent = `${e.pris}/${N.objets.length}`;
    $('f-nom-objets').textContent = N.objets_nom;
    $('f-rare').textContent = e.rare ? 'oui' : 'non';
    $('f-chasses').textContent = e.chasses;
    $('f-chutes').textContent = e.chutes;
    $('f-temps').textContent = temps(e.t);
    $('conseil').textContent =
      nb === 3
        ? 'Parfait : les 3 étoiles !'
        : !e.rare
          ? "Étoile manquante : la disquette rare. Raccourcis le fil avec ↑ pour l'attraper."
          : `Étoile manquante : ramasse au moins ${Math.ceil(N.objets.length * 0.8)} ${N.objets_nom}.`;
    $('suivant').hidden = n === NIVEAUX.length - 1 || !!Aventure.actif();
    Aventure.terminer($('fin').querySelector('.carte'), 'aventure.html');
  }

  const SONS = {
    accroche: 'vise',
    lache: 'mur',
    saut: 'saut',
    objet: 'disquette',
    rare: 'trouve',
    gagne: 'porte',
    chute: 'mort',
    araignee: 'bit',
    secoue: 'craque',
    pique: 'choc',
    bouscule: 'craque',
  };
  function boucle(ms) {
    const dt = Math.min(0.05, (ms - avant) / 1000 || 0);
    avant = ms;
    if (etat === 'jeu') {
      depuis += dt;
      for (let i = 0; i < 4; i++) {
        if (robot) piloter();
        Grappin.pas(e, k, dt / 4);
        for (const b of e.bruit) {
          try {
            if (SONS[b]) Sons.jouer(SONS[b]);
          } catch (_) {}
          if (b === 'accroche' && e.corde) etincelle(e.corde.x, e.corde.y);
          if (b === 'araignee')
            conseil('araignee', 'Un bug descend le fil ! Lâche X, ou balance-toi très fort pour le secouer.');
          if (b === 'secoue') etincelle(e.x, e.y - 30, '190,120,255', 10);
          if (b === 'rare') {
            etincelle(e.x, e.y - 30, '255,120,180', 24);
            $('pastille-rare').classList.add('trouvee');
            conseil('rare', 'La disquette rare ! Une étoile de plus.');
          }
          if (b === 'pique') {
            flash = 0.5;
            flashCouleur = '242,182,50';
            etincelle(e.x, e.y - 30, '255,240,150', 22);
            conseil('pique', 'Bzz ! Le bug a mordu le fil. Relâche X puis relance.');
          }
          if (b === 'bouscule') {
            flash = 0.25;
            flashCouleur = '120,190,255';
            conseil('bouscule', "Il regarde son téléphone… il ne t'a même pas vu ! Saute par-dessus.");
          }
          if (b === 'chute') {
            flash = 0.45;
            flashCouleur = '255,77,94';
            conseil('chute', 'Raté ! Octet revient au dernier sol touché.');
          }
        }
      }
      const ici = e.sol && N.sols.find(([a, b, h]) => e.x >= a && e.x <= b && Math.abs(h - e.y) < 2);
      if (ici && ici[1] - e.x < 140 && !N.sols.some(([a]) => a === ici[1]))
        conseil('trou', 'Un trou ! Saute, puis tiens X quand une prise devient jaune.');
      k.saut = false;
      hud();
      if (e.gagne) finir();
    }
    dessiner();
    requestAnimationFrame(boucle);
  }

  // #robot, #robot2, #robot3 : Octet joue tout seul (même pilote que tests/grappin.test.js)
  const robot = /^#robot/.test(location.hash);
  let tient = false;
  function piloter() {
    k.d = true;
    k.saut = false;
    const s = N.sols.find(([a, b, h]) => e.x >= a - 5 && e.x <= b + 5 && Math.abs(h - e.y) < 2);
    if (e.sol && N.sols.find(([a, b, h]) => a > e.x && a - e.x < 40 && h < e.y - 10)) k.saut = true;
    if (e.sol && s && s[1] - e.x < 25 && !N.sols.some(([a]) => a === s[1])) k.saut = true;
    if (e.sol && e.pietons.some((q) => Math.abs(N.sols[q.sol][2] - e.y) < 2 && q.x > e.x && q.x - e.x < 75))
      k.saut = true;
    const p = !e.sol && !e.corde && e.vy > -200 ? Grappin.prisePossible(e) : null;
    if (p && p[0] > e.x - 20) tient = true;
    if (e.corde) {
      if (e.x > e.corde.x + 60 && e.vy < 0) tient = false;
      const nx = N.prises.find(([px]) => px > e.corde.x + 50 && px - e.x < 260);
      if (nx && e.x > e.corde.x + 40 && e.vy < 120) tient = false;
    }
    if (e.sol) tient = false;
    k.grappin = tient;
  }
  Aventure.habiller();
  const m = location.hash.match(/^#(?:jouer|robot)([123])?$/);
  if (m) lancer(m[1] ? +m[1] - 1 : 0);
  requestAnimationFrame(boucle);
})();
