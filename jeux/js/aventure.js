// 📟 La page 3615 du mode Aventure : les 8 chapitres, les fragments et le code de réveil.
{
  const $ = (id) => document.getElementById(id);

  function afficher() {
    // le sommaire des chapitres
    $('chapitres').replaceChildren(
      ...Aventure.CHAPITRES.map((c) => {
        const li = document.createElement('li'),
          fait = Aventure.fini(c.n);
        const ligne = document.createElement(c.lien ? 'a' : 'div');
        ligne.className = 'chap' + (c.lien ? '' : ' bientot');
        if (c.lien) ligne.href = c.lien;
        const num = document.createElement('span');
        num.className = 'num';
        num.textContent = c.n;
        const txt = document.createElement('span');
        const nom = document.createElement('span');
        nom.className = 'nom';
        nom.textContent = c.nom.toUpperCase();
        const monde = document.createElement('span');
        monde.className = 'monde';
        monde.textContent = c.monde;
        const pq = document.createElement('span');
        pq.className = 'pourquoi';
        pq.textContent = c.pourquoi;
        txt.append(nom, monde, pq);
        const etat = document.createElement('span');
        etat.className = 'etat ' + (!c.lien ? '' : fait ? 'fait' : 'jouer');
        etat.textContent = !c.lien ? 'EN CONSTRUCTION' : fait ? `FAIT ✓ · bit ${c.bit}` : 'JOUER ▸';
        ligne.append(num, txt, etat);
        li.append(ligne);
        return li;
      }),
    );
    Aventure.relier($('chapitres')); // les liens emportent les chapitres finis (chaque page a sa propre mémoire sur le disque)

    // les fragments et le code de réveil
    const f = Aventure.fragments(),
      code = Aventure.octet();
    $('nb-fragments').textContent = f;
    $('jauge').style.width = (f / 8) * 100 + '%';
    // (26/12, Sica) « Plus tard » ne doit pas faire perdre l'adoption : un petit bouton discret quand les 8 fragments sont là
    $('adopter').hidden = f !== 8;
    $('adopter').onclick = () => {
      const charge = (src) =>
        new Promise((ok) => {
          if (document.querySelector(`script[src="${src}"]`)) return ok();
          const x = document.createElement('script');
          x.src = src;
          x.onload = ok;
          document.body.append(x);
        });
      charge('../compagnon/mouvements-donnees.js')
        .then(() => charge('../js/adoption.js'))
        .then(() => window.Adoption?.proposer(document.body, '..', Aventure.avecProgres('camille.html')));
    };
    $('carnet').replaceChildren(
      ...Aventure.DOSSIERS.map((d) => {
        const x = document.createElement('span');
        x.textContent = Aventure.fini(d.n) ? d.code : '·····';
        if (!Aventure.fini(d.n)) x.className = 'vide';
        return x;
      }),
    ); // les codes des dossiers de Camille (sans dire à quoi ils servent)
    // (29/12, idée de Sica) Terminal Quest, là où servent les codes : fermé tant qu'aucun chapitre n'est fini
    const t = $('terminal'),
      n = Aventure.DOSSIERS.filter((d) => Aventure.fini(d.n)).length;
    t.classList.toggle('ferme', !n);
    $('terminal-nom').textContent = n ? 'TERMINAL QUEST ▸' : '🔒 TERMINAL QUEST';
    $('terminal-info').textContent = n
      ? `${n} code${n > 1 ? 's' : ''} à essayer`
      : 'Il te manque un premier code';
    if (n) {
      t.href = Aventure.avecProgres('tquest.html') + '#camille';
      t.removeAttribute('role');
      t.removeAttribute('tabindex');
      t.onclick = null;
    } else {
      t.removeAttribute('href');
      t.setAttribute('role', 'button');
      t.tabIndex = 0;
      t.onclick = () => {
        $('terminal-info').textContent = "Finis un chapitre de l'aventure pour l'ouvrir";
      };
      t.onkeydown = (e) => {
        if (!t.href && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          t.onclick();
        }
      };
    }
    $('code').replaceChildren(
      ...[...code].map((b) => {
        const s = document.createElement('span');
        s.textContent = b === '·' ? '?' : b;
        if (b === '·') s.className = 'vide';
        return s;
      }),
    );
    if (f === 8) {
      const n = parseInt(code, 2);
      $('explication').replaceChildren(
        'Octet est réparé ! Ton code : ',
        Object.assign(document.createElement('b'), { textContent: code }),
        ` = ${n} = la lettre « ${String.fromCharCode(n)} »… comme Octet. Garde-le pour l'adopter.`,
      );
    }
  }

  // DIFFICULTÉ : facile = plus de vies et des ennemis plus lents, dans tous les chapitres
  const difficulte = () => {
    const d = Aventure.difficulte();
    $('facile').setAttribute('aria-pressed', d === 'facile');
    $('normal').setAttribute('aria-pressed', d === 'normal');
  };
  $('facile').onclick = () => {
    Aventure.choisirDifficulte('facile');
    difficulte();
    afficher();
  };
  $('normal').onclick = () => {
    Aventure.choisirDifficulte('normal');
    difficulte();
    afficher();
  };
  difficulte();

  // ANNULATION : effacer l'aventure, avec une confirmation
  $('annulation').onclick = () => {
    $('confirmer').hidden = false;
    $('annulation').hidden = true;
    $('non').focus();
  };
  $('non').onclick = () => {
    $('confirmer').hidden = true;
    $('annulation').hidden = false;
  };
  $('oui').onclick = () => {
    Aventure.effacer();
    $('non').onclick();
    afficher();
  };

  // Octet regarde le joueur
  const cv = $('octet'),
    c = cv.getContext('2d');
  const teinte = (h, k) =>
    [1, 3, 5]
      .map((i) => parseInt(h.slice(i, i + 2), 16))
      .map((x) => Math.round(x + ((k > 0 ? 255 : 0) - x) * Math.abs(k)));
  const [co, ec, ye, an] = OCTET.palettes.Minitel,
    t = teinte;
  const pal = [
    null,
    t(co, -0.8),
    t(co, 0.38),
    t(co, 0),
    t(co, -0.22),
    [255, 255, 255],
    t(ec, 0),
    t(ec, 0.14),
    t(ye, 0),
    [255, 255, 255],
    [255, 127, 159],
    t(an, 0),
    t(an, -0.28),
    [223, 230, 234],
    [139, 152, 165],
  ];
  const anim = OCTET.anims[Aventure.fragments() === 8 ? 'content' : 'regarde'].images,
    total = anim.reduce((z, m) => z + m.ms, 0);
  let vue = -1;
  function tour(ms) {
    let q = ms % total,
      i = 0;
    while (q >= anim[i].ms) q -= anim[i++].ms;
    if (i !== vue) {
      vue = i;
      c.clearRect(0, 0, 64, 64);
      [...anim[i].g].forEach((v, k) => {
        const r = pal[parseInt(v, 16)];
        if (r) {
          c.fillStyle = `rgb(${r})`;
          c.fillRect(63 - (k % 64), k >> 6, 1, 1);
        }
      });
    }
    requestAnimationFrame(tour);
  }
  requestAnimationFrame(tour);

  afficher();
  document.querySelector('a.chap')?.focus();
}
