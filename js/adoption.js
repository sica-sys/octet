// 💝 Le pop-up d'adoption (maquette validée par Sica le 22/12, artifact « Adopter Octet »).
// À la fin du chapitre 8, quand les 8 fragments sont retrouvés : Octet fait les yeux doux, montre le QR code et le code de réveil ;
// 3 s plus tard, il réfléchit, descend appuyer sur « Qu'est-ce que je peux faire avec Octet ? », et la liste s'ouvre (hourra).
// Besoin de : compagnon/octet-donnees.js (palette), compagnon/mouvements-donnees.js (AMIS), adoption.css. Utilisation : Adoption.proposer(parent).
window.Adoption = (() => {
  const LIEN = 'https://github.com/sica-sys/octet'; // la page explique comment installer Octet (Linux)
  const CODE = '0 1 0 0 1 1 1 1';
  const HTML = `
    <section class="adopt-pop" role="dialog" aria-modal="true" aria-labelledby="adopt-titre">
      <div class="adopt-gauche">
        <canvas width="192" height="192" aria-label="Octet fait les yeux doux"></canvas>
        <div class="adopt-tampon" aria-hidden="true">ADOPTÉ</div>
        <button class="adopt-quoi" hidden>Qu'est-ce que je peux faire avec Octet&nbsp;?</button>
      </div>
      <div class="adopt-droite adopt-adopter">
        <h2 id="adopt-titre">Voulez-vous adopter Octet&nbsp;?</h2>
        <p class="adopt-intro">Grâce à toi, il a retrouvé ses 8 fragments. Il peut sortir du jeu et venir vivre sur ton ordinateur.</p>
        <div class="adopt-dl">
          <img alt="QR code vers la page de téléchargement d'Octet" width="132" height="132">
          <div class="adopt-dl-texte">
            <a class="adopt-lien"></a>
            <p class="adopt-os">Linux</p>
            <div class="adopt-code"><span>Ton code de réveil</span><b></b></div>
            <p class="adopt-petit">Au premier lancement, Octet dort : tape ce code pour le réveiller.</p>
          </div>
        </div>
      </div>
      <div class="adopt-droite adopt-liste" hidden>
        <h2>Avec Octet, tu peux…</h2>
        <ul class="adopt-peut">
          <li><i>🏠</i><span><b>L'avoir sur ton bureau</b> : il marche, dort, danse, fait la fête avec ses collègues robots.</span></li>
          <li><i>📝</i><span><b>Lui confier tes notes</b> : « à 18h » et il vient te le rappeler.</span></li>
          <li><i>🧮</i><span><b>Calculer</b>, même en binaire et en hexa.</span></li>
          <li><i>📂</i><span><b>Lui glisser un fichier</b> : il te dit ce que c'est vraiment et s'il a été modifié.</span></li>
          <li><i>📶</i><span><b>Tester ta connexion</b> : il lève son antenne.</span></li>
          <li><i>🎯</i><span><b>Te concentrer</b> avec son chrono, et faire des pauses santé.</span></li>
          <li><i>💻</i><span><b>Parler à ton terminal</b> : dis « voir mes fichiers » ou « aller dans Documents », il te donne la bonne commande pour ton système (Linux : <code>ls</code>, <code>cd</code>… · Windows : <code>dir</code>, <code>cd</code>…), te l'explique, et ne la lance jamais tout seul.</span></li>
          <li><i>💬</i><span><b>Discuter avec lui</b> : son cerveau tourne sur ton PC, rien n'est envoyé.</span></li>
        </ul>
        <button class="adopt-discret adopt-retour">← Le QR code</button>
      </div>
      <div class="adopt-bas">
        <button class="adopt-discret adopt-plus-tard">Plus tard</button>
        <a class="adopt-discret adopt-camille" target="_blank" rel="noopener" hidden>📂 Les dossiers de Camille</a>
        <a class="adopt-bouton adopt-oui">Adopter Octet</a>
      </div>
    </section>`;

  // camille : lien vers la page des dossiers de Camille (ouvert dans un autre onglet), si Octet a récupéré le dossier
  function proposer(parent = document.body, dossier = '..', camille = null) {
    if (typeof AMIS === 'undefined' || typeof OCTET === 'undefined') return;
    document.querySelector('.adopt-fond')?.remove();
    const fond = document.createElement('div');
    fond.className = 'adopt-fond';
    fond.innerHTML = HTML;
    parent.append(fond);
    const q = (s) => fond.querySelector(s),
      cv = q('canvas'),
      c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    q('img').src = `${dossier}/img/adoption-qr.svg`;
    q('.adopt-lien').href = q('.adopt-oui').href = LIEN;
    q('.adopt-lien').textContent = LIEN;
    q('.adopt-code b').textContent = CODE;
    if (camille) {
      q('.adopt-camille').href = camille;
      q('.adopt-camille').hidden = false;
    }

    // Octet : les sprites des mouvements, palette Minitel
    const teinte = (h, f) =>
      [1, 3, 5].map((i) => {
        const v = parseInt(h.slice(i, i + 2), 16);
        return Math.round(v + ((f > 0 ? 255 : 0) - v) * Math.abs(f));
      });
    const [k, e, y, p] = OCTET.palettes.Minitel;
    const PAL = [
      null,
      teinte(k, -0.8),
      teinte(k, 0.38),
      teinte(k, 0),
      teinte(k, -0.22),
      [255, 255, 255],
      teinte(e, 0),
      teinte(e, 0.14),
      teinte(y, 0),
      [255, 255, 255],
      [255, 127, 159],
      teinte(p, 0),
      teinte(p, -0.28),
      [223, 230, 234],
      [139, 152, 165],
    ];
    const cache = new Map(),
      A = (n) => (AMIS.octet.anims[n] || OCTET.anims[n]).images;
    const image = (m) => {
      if (cache.has(m)) return cache.get(m);
      const t = document.createElement('canvas');
      t.width = t.height = 64;
      const x = t.getContext('2d'),
        d = x.createImageData(64, 64);
      for (let i = 0; i < 4096; i++) {
        const r = PAL[parseInt(m.g[i], 16)];
        if (r) {
          d.data.set(r, i * 4);
          d.data[i * 4 + 3] = 255;
        }
      }
      x.putImageData(d, 0, 0);
      cache.set(m, t);
      return t;
    };
    const total = (n) => A(n).reduce((s, f) => s + f.ms, 0);
    let anim = 'yeux_doux',
      debut = 0,
      fois = Infinity,
      puis = null,
      vivant = true,
      minuteurs = [];
    const jouer = (n, f = Infinity, ensuite = null) => {
      anim = n;
      debut = performance.now();
      fois = f;
      puis = ensuite;
    };
    const plusTard = (ms, f) => minuteurs.push(setTimeout(f, ms));
    function dessiner(m) {
      if (!vivant) return;
      const l = A(anim),
        T = total(anim);
      let t = m - debut;
      if (t >= T * fois) {
        const f = puis;
        jouer('yeux_doux');
        f && f();
        t = 0;
      }
      t %= T;
      let i = 0;
      while (t >= l[i].ms) t -= l[i++].ms;
      c.clearRect(0, 0, 192, 192);
      c.drawImage(image(l[i]), 0, 0, 192, 192);
      // (26/12, fiche de Sica) Octet est scanné à l'ouverture (animation Scanner + son), puis « 100 % OK »
      const ts = (m - scan0) / 1000;
      if (self.Effets && ts < 3.2) {
        Effets.fond(c, 'scanner', ts, 0, 26, 192, 134, 0.9);
        c.save();
        c.font = 'bold 16px monospace';
        c.textAlign = 'center';
        c.fillStyle = '#5ffbee';
        c.fillText(`SCAN… ${Math.round((ts / 3.2) * 100)} %`, 96, 182);
        c.restore();
      } else if (ts < 7) {
        c.save();
        c.font = 'bold 26px monospace';
        c.textAlign = 'center';
        c.fillStyle = '#05030add';
        c.beginPath();
        c.roundRect(26, 146, 140, 38, 10);
        c.fill();
        c.strokeStyle = '#7dff9a';
        c.lineWidth = 2;
        c.stroke();
        c.fillStyle = '#7dff9a';
        c.fillText('100 % OK', 96, 174);
        c.restore();
      }
      requestAnimationFrame(dessiner);
    }
    const scan0 = performance.now();
    window.Sons?.jouer?.('scan');
    // (26/12, maquette « Intro Octet » validée) après « 100 % OK » : le tampon ADOPTÉ s'écrase (effet LogoStamp de Remotion Scenes, MIT), puis s'efface
    plusTard(3900, () => {
      q('.adopt-tampon').classList.add('frappe');
      q('.adopt-pop').classList.add('adopt-secoue');
      window.Sons?.jouer?.('choc');
    });
    plusTard(7200, () => q('.adopt-tampon').classList.add('efface'));
    requestAnimationFrame(dessiner);

    const quoi = q('.adopt-quoi');
    function liste() {
      minuteurs.forEach(clearTimeout);
      minuteurs = [];
      cv.classList.remove('adopt-vers-bouton');
      q('.adopt-adopter').hidden = true;
      q('.adopt-liste').hidden = false;
      quoi.hidden = true;
      fond.querySelectorAll('.adopt-peut li').forEach((li, i) => {
        li.style.animationDelay = i * 90 + 'ms';
      });
      jouer('hourra', 2, () => jouer('yeux_doux'));
      q('.adopt-retour').focus();
    }
    function octetAppuie() {
      // il réfléchit, descend sur le bouton, appuie deux fois
      const t = total('reflechit'),
        a = A('appuie');
      jouer('reflechit', 1, () => {
        cv.classList.add('adopt-vers-bouton');
        jouer('repos');
        plusTard(450, () => jouer('appuie', 1));
      });
      [2, 4]
        .map((n) => t + 450 + a.slice(0, n).reduce((s, f) => s + f.ms, 0))
        .forEach((ms) => {
          plusTard(ms, () => quoi.classList.add('presse'));
          plusTard(ms + 140, () => quoi.classList.remove('presse'));
        });
      plusTard(t + 450 + total('appuie'), liste);
    }
    plusTard(3000, () => {
      quoi.hidden = false;
      plusTard(700, octetAppuie);
    });
    quoi.onclick = () => {
      quoi.classList.add('presse');
      setTimeout(liste, 160);
    };
    q('.adopt-retour').onclick = () => {
      q('.adopt-liste').hidden = true;
      q('.adopt-adopter').hidden = false;
      quoi.hidden = false;
      jouer('yeux_doux');
    };
    const pt = q('.adopt-plus-tard');
    pt.onmouseenter = pt.onfocus = () => jouer('triste');
    pt.onmouseleave = pt.onblur = () => jouer('yeux_doux');
    const fermer = () => {
      vivant = false;
      minuteurs.forEach(clearTimeout);
      fond.remove();
      removeEventListener('keydown', echap, true);
      parent.querySelector('.carte-fin button, .carte-fin a')?.focus();
    };
    const echap = (ev) => {
      if (ev.key === 'Escape') {
        ev.stopPropagation();
        fermer();
      }
    };
    pt.onclick = fermer;
    addEventListener('keydown', echap, true);
    q('.adopt-oui').focus();
  }
  return { proposer, LIEN, CODE };
})();
