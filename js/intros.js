// 🎬 Intros animées d'Octet (26/12, maquette « Intro Octet » validée par Sica).
// Inspirées de Remotion Scenes (https://github.com/lifeprompt-team/remotion-scenes, licence MIT), refaites en JS/CSS simple (hors ligne).
//   Intros.lancement({ dossier, fin })   : aurore + cases O C T E T + Octet qui tombe + « Octet se … » en vague (accueil, une fois par visite)
//   Intros.souvenirs({ haut, titre, bas, duree, fin }) : vieux film sépia (dossiers de Camille)
// Clic, Entrée, Espace ou Échap = passer. Le son suit le bouton 🔊 du jeu (Sons.estMuet).
const Intros = (() => {
  // la feuille intros.css est ajoutée seulement quand une intro se joue (le jeu se charge comme avant sinon)
  const ICI = (document.currentScript?.src || '').replace(/js\/intros\.js.*$/, '');
  let prete = false;
  const feuille = (el) => {
    if (prete) return;
    el.style.visibility = 'hidden';
    let l = document.querySelector('link[data-intros]');
    if (!l) {
      l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = ICI + 'css/intros.css';
      l.dataset.intros = '1';
      document.head.append(l);
    }
    l.addEventListener(
      'load',
      () => {
        prete = true;
        el.style.visibility = '';
      },
      { once: true },
    );
  };
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ac = null;
  function bip(f, d, t = 0, type = 'square', v = 0.05) {
    if (self.Sons?.estMuet?.()) return;
    try {
      ac = ac || new (self.AudioContext || self.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch (_) {
      return;
    }
    const o = ac.createOscillator(),
      g = ac.createGain(),
      q = ac.currentTime + t;
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(v, q);
    g.gain.exponentialRampToValueAtTime(0.0001, q + d);
    o.connect(g).connect(ac.destination);
    o.start(q);
    o.stop(q + d + 0.02);
  }
  // un calque plein écran qu'on peut passer ; fin() appelée une seule fois
  function calque(classe, html, fin) {
    const el = document.createElement('div');
    el.className = 'intro ' + classe;
    el.innerHTML = html;
    el.tabIndex = -1;
    feuille(el);
    document.body.append(el);
    el.focus({ preventScroll: true });
    const minuteurs = [];
    let fini = false;
    const plusTard = (ms, f) => minuteurs.push(setTimeout(f, ms));
    const fermer = () => {
      if (fini) return;
      fini = true;
      minuteurs.forEach(clearTimeout);
      removeEventListener('keydown', touche, true);
      el.classList.add('sort');
      setTimeout(() => el.remove(), 450);
      fin && fin();
    };
    const touche = (e) => {
      if (['Enter', ' ', 'Escape'].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        fermer();
      }
    };
    addEventListener('keydown', touche, true);
    el.addEventListener('click', fermer);
    return { el, plusTard, fermer, minuteurs };
  }

  function lancement({ dossier = '.', fin } = {}) {
    const img = (n) => `${dossier}/compagnon/images/${n}.png`,
      cols = ['#ff8fb1', '#f5c56b', '#5fe3f0', '#f07a3a', '#1dd1a1'];
    let g = 11,
      ciel = '';
    const r = () => ((g = (g * 16807) % 2147483647) % 1000) / 10;
    for (let i = 0; i < 60; i++)
      ciel += `<i class="etoile" style="left:${r()}%;top:${r()}%;animation-delay:${(i % 9) * 0.3}s;opacity:${0.3 + (i % 5) / 7}"></i>`;
    const { el, plusTard, minuteurs } = calque(
      'intro-lancement',
      `
      <div class="aurore"></div><div class="ciel">${ciel}</div>
      <div class="cases">${cols.map((c, i) => `<div class="case" style="background:${c};color:color-mix(in srgb,${c} 30%,#06081a);left:${9 + i * 17}%;top:${16 + (i % 2) * 9}%;--r:${(i - 2) * 6}deg;animation-delay:${i * 0.13}s">${'OCTET'[i]}</div>`).join('')}</div>
      <img class="octet" alt="" src="${img('saute_01')}">
      <div class="vague">Octet se <b></b></div>
      <div class="entree">APPUIE SUR ENTRÉE</div>`,
      fin,
    );
    const o = el.querySelector('.octet'),
      mot = el.querySelector('.vague b');
    if (reduit()) {
      el.classList.add('fige');
      o.src = img('content_01');
      mot.textContent = 'lance !';
      return;
    }
    requestAnimationFrame(() => el.classList.add('joue'));
    [0, 1, 2, 3, 4].forEach((i) => plusTard(130 * i, () => bip(520 + i * 90, 0.12)));
    plusTard(2550, () => {
      o.src = img('content_01');
      bip(880, 0.08);
      bip(1320, 0.15, 0.09);
    });
    let k = 0;
    plusTard(2700, () =>
      minuteurs.push(
        setInterval(() => {
          o.src = img('content_0' + (1 + (k++ % 4)));
        }, 180),
      ),
    );
    const mots = ['réveille', 'connecte', 'souvient', 'lance !'];
    const vague = (n) => {
      mot.innerHTML = [...mots[n]]
        .map((c, i) => `<i style="transition-delay:${i * 0.06}s">${c === ' ' ? '&nbsp;' : c}</i>`)
        .join('');
      requestAnimationFrame(() =>
        requestAnimationFrame(() => mot.querySelectorAll('i').forEach((e) => e.classList.add('la'))),
      );
      if (n < mots.length - 1)
        plusTard(900, () => {
          mot.querySelectorAll('i').forEach((e, i) => {
            e.style.transitionDelay = i * 0.03 + 's';
            e.classList.replace('la', 'part');
          });
          plusTard(330, () => vague(n + 1));
        });
    };
    plusTard(3000, () => vague(0));
    plusTard(6400, () => {
      bip(660, 0.1, 0, 'triangle', 0.07);
      bip(990, 0.25, 0.1, 'triangle', 0.07);
    });
  }

  function souvenirs({
    haut = 'CAMILLE PRÉSENTE',
    titre = 'Souvenirs',
    bas = '— 1984 —',
    duree = 4200,
    fin,
  } = {}) {
    const { el, plusTard } = calque(
      'intro-souvenirs',
      `
      <div class="sepia"></div><canvas class="grain" width="320" height="180"></canvas>
      <div class="rayure" style="left:23%"></div><div class="rayure" style="left:71%;animation-delay:.5s"></div>
      <div class="vieux"><div class="haut"></div><div class="titre"></div><div class="pied"></div></div><div class="cadre-film"></div>`,
      fin,
    );
    el.querySelector('.haut').textContent = haut;
    el.querySelector('.titre').textContent = titre;
    el.querySelector('.pied').textContent = bas;
    const cv = el.querySelector('.grain'),
      c = cv.getContext('2d'),
      im = c.createImageData(320, 180);
    const grain = () => {
      if (!el.isConnected) return;
      for (let i = 0; i < im.data.length; i += 4) {
        const v = Math.random() * 255;
        im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
        im.data[i + 3] = 255;
      }
      c.putImageData(im, 0, 0);
      requestAnimationFrame(grain);
    };
    if (!reduit()) grain();
    requestAnimationFrame(() => el.classList.add('joue'));
    plusTard(300, () => {
      bip(220, 1.6, 0, 'sine', 0.035);
      bip(277, 1.6, 0.3, 'sine', 0.03);
      bip(330, 2, 0.6, 'sine', 0.03);
    });
    plusTard(duree, () => el.click());
  }
  // pas d'intro automatique pendant les tests (Chromium sans écran), sauf si on la teste exprès (localStorage octet-intro-test)
  const auto = () => {
    try {
      return (
        localStorage.getItem('octet-intro-test') === '1' ||
        !(navigator.webdriver || /HeadlessChrome/.test(navigator.userAgent))
      );
    } catch (_) {
      return true;
    }
  };
  return { lancement, souvenirs, bip, auto };
})();
if (typeof self !== 'undefined') self.Intros = Intros;
