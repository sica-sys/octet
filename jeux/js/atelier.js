// 🧩 L'Atelier d'Octet : l'intro (un vaisseau dépose Octet, pixel par pixel) puis l'écran de choix qui sort de son écran.
// Les règles (les 10 jeux, ce qui se grise) sont dans atelier-regles.js.
{
  const cv = document.getElementById('toile'),
    c = cv.getContext('2d');
  const $ = (id) => document.getElementById(id);
  const OCT = OCTET; // les images d'Octet (compagnon/octet-donnees.js)
  let images = {},
    debut = 0,
    lent = 1,
    W = 0,
    H = 0,
    choix = {},
    branche = 0,
    fil = null;

  // ── les vraies images d'Octet (mêmes couleurs que dessin.js du jeu) ──
  function teinte(h, f) {
    const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    return v.map((x) => Math.round(x + ((f > 0 ? 255 : 0) - x) * Math.abs(f)));
  }
  function image(nom, i) {
    const cle = nom + i;
    if (images[cle]) return images[cle];
    const [co, e, y, a] = OCT.palettes.Minitel,
      t = teinte;
    const pal = [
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
    const im = document.createElement('canvas');
    im.width = im.height = 64;
    const x = im.getContext('2d');
    [...OCT.anims[nom].images[i].g].forEach((v, k) => {
      const r = pal[parseInt(v, 16)];
      if (r) {
        x.fillStyle = `rgb(${r})`;
        x.fillRect(k % 64, k >> 6, 1, 1);
      }
    });
    return (images[cle] = im);
  }
  function octet(nom, t, x, y, taille, sy = 1) {
    // (x, y) = les pieds d'Octet
    const l = OCT.anims[nom].images;
    let i = 0,
      q = (t * 1000) % l.reduce((z, m) => z + m.ms, 0);
    while (q >= l[i].ms) q -= l[i++].ms;
    c.save();
    c.imageSmoothingEnabled = false;
    c.translate(x, y);
    c.scale(-1, sy);
    c.drawImage(image(nom, i), -taille / 2, -taille, taille, taille);
    c.restore();
  }

  // ── le décor ──
  // le ciel de nuit au-dessus des toits de Paris (1984) : étoiles, lune, deux rangées de toits, fenêtres allumées
  let fond = null;
  function hasard(s) {
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }
  function preparerFond() {
    const r = hasard(7),
      etoiles = Array.from({ length: 110 }, () => ({ x: r(), y: r() * 0.6, t: 0.6 + r() * 1.8, p: r() * 7 }));
    const rangee = (haut, larg, graine) => {
      const q = hasard(graine),
        toits = [];
      let x = -20;
      while (x < W + 40) {
        const w = larg * (0.6 + q()),
          h = H * haut * (0.7 + q() * 0.6);
        toits.push({
          x,
          w,
          h,
          mansarde: q() < 0.6,
          chem: Math.floor(q() * 3),
          fen: Array.from({ length: Math.floor(w / 22) }, () => (q() < 0.22 ? 0.5 + q() * 0.5 : 0)),
        });
        x += w + q() * 6;
      }
      return toits;
    };
    fond = { W, H, etoiles, loin: rangee(0.2, 90, 3), pres: rangee(0.13, 120, 11) };
  }
  function toits(liste, base, coul, zinc, fenetre) {
    for (const b of liste) {
      const y = base - b.h;
      c.fillStyle = coul;
      c.fillRect(b.x, y, b.w, b.h + 2);
      if (b.mansarde) {
        c.fillStyle = zinc;
        c.beginPath();
        c.moveTo(b.x - 3, y);
        c.lineTo(b.x + 8, y - 16);
        c.lineTo(b.x + b.w - 8, y - 16);
        c.lineTo(b.x + b.w + 3, y);
        c.fill();
      }
      for (let i = 0; i < b.chem; i++) {
        const cx = b.x + b.w * (0.25 + i * 0.4),
          cy = y - (b.mansarde ? 16 : 0);
        c.fillStyle = coul;
        c.fillRect(cx, cy - 14, 9, 14);
        c.fillStyle = '#c4674a';
        c.fillRect(cx + 1, cy - 18, 3, 4);
        c.fillRect(cx + 5, cy - 18, 3, 4);
      }
      b.fen.forEach((f, i) => {
        if (!f) return;
        c.fillStyle = `rgba(242,182,50,${f * fenetre})`;
        c.fillRect(b.x + 8 + i * 22, y + 14 + (i % 2) * 18, 8, 11);
      });
    }
  }
  function decor(t) {
    if (!fond || fond.W !== W || fond.H !== H) preparerFond();
    const g = c.createLinearGradient(0, 0, 0, H * 0.82);
    g.addColorStop(0, '#071425');
    g.addColorStop(0.7, '#12364a');
    g.addColorStop(1, '#1d5560');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    for (const e of fond.etoiles) {
      c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * e.t + e.p));
      c.fillStyle = '#dffffb';
      c.fillRect(e.x * W, e.y * H, e.t > 2 ? 2 : 1.4, e.t > 2 ? 2 : 1.4);
    }
    c.globalAlpha = 1;
    const lx = W * 0.14,
      ly = H * 0.17,
      lr = Math.min(W, H) * 0.045; // la lune (un croissant)
    const halo = c.createRadialGradient(lx, ly, lr, lx, ly, lr * 3);
    halo.addColorStop(0, 'rgba(246,227,189,.14)');
    halo.addColorStop(1, 'rgba(246,227,189,0)');
    c.fillStyle = halo;
    c.beginPath();
    c.arc(lx, ly, lr * 3, 0, 7);
    c.fill();
    c.save();
    c.beginPath();
    c.rect(0, 0, W, H);
    c.moveTo(lx + lr * 1.35, ly - lr * 0.2);
    c.arc(lx + lr * 0.45, ly - lr * 0.2, lr * 0.9, 0, 7, true);
    c.clip('evenodd');
    c.fillStyle = '#f6e3bd';
    c.beginPath();
    c.arc(lx, ly, lr, 0, 7);
    c.fill();
    c.restore();
    toits(fond.loin, H * 0.82, '#163e4c', '#1d4b59', 0.45); // les toits au loin
    toits(fond.pres, H * 0.82, '#0c2630', '#123540', 0.9); // les toits plus près
    c.fillStyle = 'rgba(95,251,238,.035)';
    for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1); // lignes d'écran Minitel
    c.fillStyle = '#123840';
    c.fillRect(0, H * 0.82, W, H * 0.18);
    c.fillStyle = '#2ec4b6';
    c.fillRect(0, H * 0.82, W, 3); // l'établi
    c.fillStyle = 'rgba(242,182,50,.35)';
    for (let x = 30; x < W; x += 70) c.fillRect(x, H * 0.82 + 14, 26, 4);
  }

  // ── le vaisseau qui dépose Octet ──
  function vaisseau(x, y, w, t, lumiere) {
    c.save();
    c.translate(x, y + Math.sin(t * 3) * 4);
    c.fillStyle = 'rgba(0,0,0,.1)';
    c.beginPath();
    c.ellipse(0, w * 0.2, w * 0.55, w * 0.08, 0, 0, 7);
    c.fill();
    const coque = c.createLinearGradient(0, -w * 0.12, 0, w * 0.14);
    coque.addColorStop(0, '#f6e3bd');
    coque.addColorStop(1, '#b89a6c');
    c.fillStyle = coque;
    c.beginPath();
    c.ellipse(0, 0, w * 0.5, w * 0.13, 0, 0, 7);
    c.fill(); // la coque, beige comme Octet
    c.fillStyle = '#10303d';
    c.beginPath();
    c.ellipse(0, w * 0.02, w * 0.5, w * 0.035, 0, 0, 7);
    c.fill(); // la ceinture sombre
    const dome = c.createLinearGradient(0, -w * 0.3, 0, 0);
    dome.addColorStop(0, '#bffef8');
    dome.addColorStop(1, '#2ec4b6');
    c.fillStyle = dome;
    c.beginPath();
    c.ellipse(0, -w * 0.09, w * 0.2, w * 0.17, 0, Math.PI, 0);
    c.fill(); // le dôme, comme l'écran d'Octet
    for (let i = -3; i <= 3; i++) {
      const on = Math.floor(t * 6 + i) % 2 === 0;
      c.fillStyle = on ? '#f2703f' : '#7a3a22';
      c.beginPath();
      c.arc(i * w * 0.12, w * 0.02, w * 0.018, 0, 7);
      c.fill();
    }
    if (lumiere > 0) {
      c.fillStyle = `rgba(95,251,238,${0.8 * lumiere})`;
      c.beginPath();
      c.ellipse(0, w * 0.12, w * 0.14, w * 0.04, 0, 0, 7);
      c.fill();
    }
    c.restore();
  }
  function rayon(x, y0, y1, ouvert, t) {
    // le rayon qui descend du vaisseau
    if (ouvert <= 0) return;
    const haut = 26 * ouvert,
      bas = 110 * ouvert;
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, 'rgba(95,251,238,.65)');
    g.addColorStop(1, 'rgba(95,251,238,.12)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - haut, y0);
    c.lineTo(x + haut, y0);
    c.lineTo(x + bas, y1);
    c.lineTo(x - bas, y1);
    c.fill();
    c.strokeStyle = `rgba(200,255,250,${0.5 * ouvert})`;
    c.lineWidth = 2; // les anneaux qui descendent dans le rayon
    for (let i = 0; i < 5; i++) {
      const q = (t * 0.9 + i / 5) % 1,
        yy = y0 + (y1 - y0) * q,
        ww = haut + (bas - haut) * q;
      c.beginPath();
      c.ellipse(x, yy, ww, ww * 0.12, 0, 0, 7);
      c.stroke();
    }
  }
  // Octet apparaît pixel par pixel dans le rayon (pas d'un coup) : chaque pixel s'allume à son tour, avec un éclat cyan
  let grille = null,
    palette = null,
    ordre = null;
  function apparition(x, y, taille, p, t) {
    if (!grille) {
      grille = OCT.anims.repos.images[0].g;
      const [co, e, yy, a] = OCT.palettes.Minitel,
        tt = teinte;
      palette = [
        null,
        tt(co, -0.8),
        tt(co, 0.38),
        tt(co, 0),
        tt(co, -0.22),
        [255, 255, 255],
        tt(e, 0),
        tt(e, 0.14),
        tt(yy, 0),
        [255, 255, 255],
        [255, 127, 159],
        tt(a, 0),
        tt(a, -0.28),
        [223, 230, 234],
        [139, 152, 165],
      ];
      ordre = [...grille].map((v, k) => ((k >> 6) / 64) * 0.55 + (((k * 2654435761) % 1000) / 1000) * 0.45); // de haut en bas, avec du hasard
    }
    const px = taille / 64;
    c.save();
    c.translate(x, y);
    c.scale(-1, 1);
    for (let k = 0; k < 4096; k++) {
      const v = parseInt(grille[k], 16);
      if (!v) continue;
      const d = p - ordre[k];
      if (d < 0) continue;
      const X = -taille / 2 + (k % 64) * px,
        Y = -taille + (k >> 6) * px;
      c.fillStyle = d < 0.08 ? '#dffffb' : `rgb(${palette[v]})`;
      c.fillRect(X, Y, px + 0.5, px + 0.5);
    }
    c.restore();
  }

  // ── la chronologie (en secondes) ──
  const ETAPES = [
    [0, 'Un vaisseau arrive…'],
    [1.3, 'Le rayon dépose Octet…'],
    [3.9, 'Octet est arrivé !'],
    [5, 'Octet te regarde.'],
    [6.6, "Son écran s'allume…"],
    [8, 'Choisis une pièce dans chaque colonne.'],
  ];
  let atelierSorti = false;
  function boucle(ms) {
    const r = devicePixelRatio || 1;
    W = cv.clientWidth;
    H = cv.clientHeight;
    if (cv.width !== Math.round(W * r)) {
      cv.width = Math.round(W * r);
      cv.height = Math.round(H * r);
    }
    c.setTransform(r, 0, 0, r, 0, 0);
    const t = Math.max(0, (ms - debut) / 1000 / lent),
      sol = H * 0.86,
      taille = Math.min(W, H) * (atelierSorti ? 0.17 : 0.26),
      cx = W / 2;
    decor(ms / 1000);
    $('legende').textContent = ETAPES.filter(([d]) => t >= d).pop()[1];
    $('passer').hidden = t > 7;

    const sx =
        t < 1.3
          ? W * 1.2 - (W * 1.2 - cx) * (1 - (1 - t / 1.3) ** 3)
          : t < 3.9
            ? cx
            : cx - (t - 3.9) ** 2 * W * 0.9,
      sy = H * 0.16 - (t > 3.9 ? (t - 3.9) ** 2 * H * 0.25 : 0);
    if (t < 5.5) {
      // 1. le vaisseau arrive, 2. le rayon s'ouvre
      const ouvert = t < 1.3 ? 0 : t < 1.6 ? (t - 1.3) / 0.3 : t < 3.6 ? 1 : Math.max(0, 1 - (t - 3.6) / 0.3);
      rayon(sx, sy + taille * 0.2, sol + 6, ouvert, t);
      vaisseau(sx, sy, taille * 1.5, ms / 1000, ouvert);
    }
    if (t >= 1.5 && t < 3.6) {
      // Octet se matérialise en descendant doucement
      const p = Math.min(1, (t - 1.5) / 1.6),
        y = sy + taille * 1.3 + (sol - sy - taille * 1.3) * (1 - (1 - Math.min(1, (t - 1.5) / 2.1)) ** 2);
      if (p < 1) apparition(cx, y, taille, p, t);
      else octet('repos', t, cx, y, taille, 1);
    } else if (t >= 3.6 && t < 3.9) {
      const k = (t - 3.6) / 0.3;
      octet('repos', t, cx, sol, taille, 1 - 0.18 * Math.sin(k * Math.PI));
      poussiere(cx, sol, k * 0.4);
    } // il touche le sol
    else if (t >= 3.9 && t < 5)
      octet(
        t < 4.4 ? 'content' : 'repos',
        t,
        cx,
        sol - Math.max(0, Math.sin((t - 3.9) * 9)) * 8 * (t < 4.25 ? 1 : 0),
        taille,
        1,
      ); // 3. il se secoue
    else if (t >= 5 && t < 6.6)
      octet(t < 6.3 ? 'regarde' : 'cligne', t - 5, cx, sol, taille, 1); // 4. il nous regarde
    else {
      if (t < 6.6) {
        requestAnimationFrame(boucle);
        return;
      }
      const k = Math.min(1, (t - 6.6) / 0.5); // 5. son écran s'allume et projette l'Atelier
      const ox = W / 2,
        oy = sol - taille * 0.55;
      if (t < 7.8) {
        const gr = c.createLinearGradient(0, oy, 0, H * 0.1);
        gr.addColorStop(0, `rgba(95,251,238,${0.55 * k})`);
        gr.addColorStop(1, 'rgba(95,251,238,0)');
        c.fillStyle = gr;
        c.beginPath();
        c.moveTo(ox - taille * 0.18, oy);
        c.lineTo(ox + taille * 0.18, oy);
        c.lineTo(ox + W * 0.32 * k, H * 0.1);
        c.lineTo(ox - W * 0.32 * k, H * 0.1);
        c.fill();
      }
      if (t > 7 && !atelierSorti) sortirAtelier();
      if (fil && performance.now() - fil.quand < 700) cable(ox, oy, fil);
      octet(branche > performance.now() ? 'branche' : t < 8 ? 'repos' : 'content', t, cx, sol, taille, 1);
    }
    requestAnimationFrame(boucle);
  }
  function poussiere(x, y, d) {
    c.fillStyle = `rgba(236,211,164,${0.5 - d})`;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI,
        rr = 20 + d * 160;
      c.beginPath();
      c.arc(x + Math.cos(a) * rr * (i % 2 ? 1 : -1), y - Math.sin(a) * rr * 0.25, 4, 0, 7);
      c.fill();
    }
  }
  function cable(ox, oy, f) {
    // le fil qu'Octet branche vers la carte choisie
    const p = Math.min(1, (performance.now() - f.quand) / 300);
    c.strokeStyle = '#f2b632';
    c.lineWidth = 3;
    c.shadowColor = '#f2b632';
    c.shadowBlur = 10;
    c.beginPath();
    c.moveTo(ox, oy);
    c.quadraticCurveTo((ox + f.x) / 2, oy + 40, ox + (f.x - ox) * p, oy + (f.y - oy) * p);
    c.stroke();
    c.shadowBlur = 0;
  }

  // ── l'écran de choix : les 4 colonnes de l'Atelier ──
  const COL = Atelier.COLONNES;
  $('colonnes').innerHTML = COL.map(
    (col, i) =>
      `<div class="colonne ${col.cle === 'ennemi' ? 'ennemis' : ''}"><h2>${i + 1}. ${col.titre}</h2><p class="q">${col.question}</p><div class="cartes">${col.options
        .map(
          ([id, nom, sous]) =>
            `<button class="carte" data-cle="${col.cle}" data-id="${id}">${nom}<small>${sous}</small></button>`,
        )
        .join('')}</div></div>`,
  ).join('');
  $('pouvoirs').innerHTML = Atelier.POUVOIRS.map(
    (p) => `<a href="${p.lien}" title="${p.phrase}">${p.nom}</a>`,
  ).join(' · ');

  function afficher() {
    document.querySelectorAll('.carte').forEach((b) => {
      const { cle, id } = b.dataset;
      b.classList.toggle('choisie', choix[cle] === id);
      b.disabled = !Atelier.possible(choix, cle, id); // grisé : ce morceau ne va avec aucun jeu cohérent
    });
    const manque = Atelier.manque(choix),
      sugg = Atelier.suggestions(choix); // les pièces qui vont avec tes choix clignotent en jaune (dès la 1re pièce)
    document.querySelectorAll('.carte').forEach((b) =>
      b.classList.toggle(
        'suggere',
        sugg.some(([k, v]) => b.dataset.cle === k && b.dataset.id === v),
      ),
    );
    $('bulle-octet').classList.toggle('petite', Object.keys(choix).length > 0 && !bulleOuverte);
    const reste = Atelier.restants(choix),
      j = Atelier.trouve(choix),
      n = Object.keys(choix).length;
    $('compteur').textContent =
      n === 0
        ? 'Choisis une pièce dans chaque colonne : Octet la branche.'
        : j
          ? 'Octet a trouvé ton jeu !'
          : manque.length
            ? `Plus qu'un jeu possible : branche ${manque.length > 1 ? `les ${manque.length} pièces qui clignotent` : 'la pièce qui clignote'} (${n} sur 4).`
            : `${reste.length} jeux possibles · ${n} pièce${n > 1 ? 's' : ''} sur 4 · les pièces en jaune vont avec tes choix`;
    $('jeu-trouve').hidden = !j;
    if (j) {
      $('jeu-nom').textContent = j.nom;
      $('jeu-phrase').textContent = j.phrase;
      $('jeu-lien').hidden = !j.lien;
      if (j.lien) $('jeu-lien').href = j.lien;
      $('jeu-bientot').hidden = !!j.lien;
      requestAnimationFrame(() => $('jeu-trouve').scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    }
  }
  // la bulle d'Octet « Comment assembler ? » : grande au début, puis petite après la 1re pièce (un clic la rouvre)
  let bulleOuverte = false;
  $('bulle-octet').onclick = () => {
    bulleOuverte = $('bulle-octet').classList.contains('petite');
    afficher();
  };
  function brancher(b) {
    const rc = b.getBoundingClientRect();
    fil = { x: rc.left + rc.width / 2, y: rc.bottom, quand: performance.now() };
    branche = performance.now() + 360;
  }
  document.querySelectorAll('.carte').forEach(
    (b) =>
      (b.onclick = () => {
        const { cle, id } = b.dataset;
        if (choix[cle] === id) delete choix[cle];
        else {
          choix[cle] = id;
          brancher(b);
        }
        // si un choix d'avant ne va plus avec le nouveau, on l'enlève
        for (const k of Object.keys(choix))
          if (k !== cle && !Atelier.possible(choix, k, choix[k])) delete choix[k];
        afficher();
      }),
  );
  $('hasard').onclick = () => {
    const j = Atelier.JEUX[Math.floor(Math.random() * Atelier.JEUX.length)];
    choix = { decor: j.decor, style: j.style, ennemi: j.ennemi, but: j.but };
    afficher();
    brancher($('jeu-trouve'));
  };
  $('effacer').onclick = () => {
    choix = {};
    afficher();
  };

  function sortirAtelier() {
    atelierSorti = true;
    const a = $('atelier');
    a.hidden = false;
    a.classList.remove('sort');
    void a.offsetWidth;
    a.classList.add('sort');
    document
      .querySelectorAll('.colonne')
      .forEach((x, i) => setTimeout(() => x.classList.add('la'), (600 + i * 220) * lent));
    setTimeout(() => {
      $('bulle-octet').hidden = false;
      $('legende').hidden = true;
    }, 1700 * lent); // la bulle d'Octet remplace le petit message en bas
    afficher();
  }
  function passer() {
    if (!atelierSorti) debut = performance.now() - 7.05 * 1000 * lent;
  }
  $('passer').onclick = passer;
  addEventListener('keydown', (ev) => {
    if (!atelierSorti && (ev.code === 'Escape' || ev.code === 'Enter' || ev.code === 'Space')) {
      ev.preventDefault();
      passer();
    }
  });

  if (location.hash === '#ralenti') lent = 2.5;
  debut = performance.now();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) passer();
  requestAnimationFrame(boucle);
}
