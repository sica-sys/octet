// Musique fabriquée par le navigateur. Bruitages : vrais sons pixelfx (CC0, dossier sons/), sinon fabriqués ici.
const Sons = (() => {
  const DOSSIER =
    ((typeof document !== 'undefined' && document.currentScript?.src) || '').replace(/js\/sons\.js.*$/, '') +
    'sons/';
  const FICHIERS = [
    'saut',
    'double',
    'mur',
    'dash',
    'glisse',
    'pose',
    'craque',
    'vise',
    'choc',
    'detruit',
    'mort',
    'disquette',
    'borne',
    'porte',
    'trouve',
    'bit',
    'alerte',
    'monte',
    'caisse',
    'coince',
    'touche',
    'fracas',
    'grand',
    'grille',
    'victoire',
    'silence',
    'fin',
    'charge',
    // (26/12) ajoutés depuis la fiche de Sica (ennemis-sons-animations.md)
    'alarme',
    'rayon',
    'feu-artifice',
    'explosion',
    'klaxon',
    'sursaut',
    'creature',
    'pot',
    'meche',
    'bourdon',
    'pew',
    'court',
    'murmure',
    'rugit',
    'frisson',
    'boite-musique',
    'feux',
    'bouton',
    'perdu',
    'message',
    'robot',
    'vague',
    'scan',
  ];
  const VOLUME = {
      pose: 0.35,
      saut: 0.45,
      double: 0.45,
      mur: 0.45,
      glisse: 0.4,
      silence: 0.7,
      grand: 0.7,
      bouton: 0.3,
      bourdon: 0.35,
      murmure: 0.5,
      vague: 0.35,
      'boite-musique': 0.5,
    },
    fichiers = {};
  function charger() {
    if (typeof Audio === 'undefined') return;
    for (const n of FICHIERS) {
      fichiers[n] = new Audio(DOSSIER + n + '.ogg');
      fichiers[n].preload = 'auto';
    }
  }
  function vrai(n) {
    // joue le vrai son ; faux s'il n'existe pas ou n'a pas pu se charger
    const f = fichiers[n];
    if (!f || f.error) return false;
    const c = f.cloneNode();
    c.volume = (VOLUME[n] ?? 0.6) * (muet ? 0 : 1);
    c.play().catch(() => {});
    return true;
  }
  let a,
    sortie,
    musique,
    bruit,
    muet = (() => {
      try {
        return localStorage.getItem('octet-muet') === '1';
      } catch (_) {
        return false;
      }
    })(),
    prochain = 0,
    pasM = 0,
    danger = false,
    horloge,
    accords;
  function demarrer() {
    if (a) {
      a.resume();
      return;
    }
    charger();
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    a = new C();
    sortie = a.createGain();
    sortie.gain.value = muet ? 0 : 0.5;
    sortie.connect(a.destination);
    musique = a.createGain();
    musique.gain.value = 0.32;
    musique.connect(sortie);
    bruit = a.createBuffer(1, a.sampleRate, a.sampleRate);
    const d = bruit.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    prochain = a.currentTime + 0.1;
    horloge = setInterval(sequence, 60);
  }
  function note(f1, f2, duree, type, vol, quand = a.currentTime, vers = sortie) {
    const o = a.createOscillator(),
      g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, quand);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), quand + duree);
    g.gain.setValueAtTime(vol, quand);
    g.gain.exponentialRampToValueAtTime(0.0001, quand + duree);
    o.connect(g).connect(vers);
    o.start(quand);
    o.stop(quand + duree + 0.02);
  }
  function souffle(duree, freq, vol, quand = a.currentTime, vers = sortie, type = 'bandpass') {
    const b = a.createBufferSource(),
      f = a.createBiquadFilter(),
      g = a.createGain();
    b.buffer = bruit;
    f.type = type;
    f.frequency.value = freq;
    g.gain.setValueAtTime(vol, quand);
    g.gain.exponentialRampToValueAtTime(0.0001, quand + duree);
    b.connect(f).connect(g).connect(vers);
    b.start(quand, Math.random() * 0.5);
    b.stop(quand + duree);
  }
  const hz = (n) => 440 * 2 ** ((n - 69) / 12),
    AIRS = {
      // une suite d'accords par monde ; la rue a un air espagnol
      defaut: [
        [45, 57, 60, 64],
        [41, 57, 60, 65],
        [48, 55, 60, 64],
        [43, 55, 59, 62],
      ],
      rue: [
        [45, 57, 60, 64],
        [43, 55, 59, 62],
        [41, 53, 57, 60],
        [40, 52, 56, 59],
      ],
    };
  accords = AIRS.defaut;
  function sequence() {
    if (a.state !== 'running') return;
    if (prochain < a.currentTime - 0.5) prochain = a.currentTime + 0.05;
    const D = 60 / (danger ? 152 : 122) / 4;
    while (prochain < a.currentTime + 0.18) {
      const k = pasM % 16,
        ac = accords[Math.floor(pasM / 16) % 4],
        q = prochain;
      if (k % 4 === 0) note(150, 42, 0.16, 'sine', 0.9, q, musique);
      if (k % 8 === 4) souffle(0.13, 1900, 0.5, q, musique);
      if (k % 2) souffle(0.04, 7500, 0.22, q, musique, 'highpass');
      if (k % 4 !== 1)
        note(hz(ac[0] - (k % 8 === 6 ? 0 : 12)), hz(ac[0] - 12), D * 1.6, 'sawtooth', 0.24, q, musique);
      if (danger || Math.floor(pasM / 64) % 2 || k % 4 === 2) {
        const n = hz(ac[1 + ((pasM * 5) % 3)] + (k % 8 > 4 ? 12 : 0));
        note(n, n, D * 1.5, 'square', 0.1, q, musique);
      }
      pasM++;
      prochain += D;
    }
  }
  const effets = {
    saut: () => note(260, 560, 0.13, 'square', 0.16),
    double: () => {
      note(380, 840, 0.14, 'square', 0.16);
      note(760, 1300, 0.1, 'triangle', 0.14);
    },
    mur: () => note(320, 620, 0.12, 'square', 0.16),
    dash: () => {
      souffle(0.22, 1700, 0.6);
      note(700, 160, 0.18, 'sawtooth', 0.16);
    },
    glisse: () => souffle(0.35, 800, 0.4),
    pose: () => note(130, 55, 0.08, 'sine', 0.4),
    craque: () => souffle(0.25, 420, 0.6),
    vise: () => note(900, 1300, 0.18, 'square', 0.1),
    choc: () => {
      note(110, 40, 0.16, 'sine', 0.6);
      souffle(0.12, 600, 0.5);
    },
    detruit: () => {
      souffle(0.25, 950, 0.8);
      note(520, 70, 0.25, 'sawtooth', 0.22);
    },
    mort: () => {
      note(520, 45, 0.5, 'sawtooth', 0.3);
      souffle(0.35, 700, 0.6);
    },
    disquette: () =>
      [76, 81, 88].forEach((n, i) => note(hz(n), hz(n), 0.2, 'triangle', 0.3, a.currentTime + i * 0.06)),
    borne: () =>
      [64, 71].forEach((n, i) => note(hz(n), hz(n), 0.25, 'triangle', 0.28, a.currentTime + i * 0.09)),
    porte: () =>
      [57, 64, 69, 76, 81].forEach((n, i) =>
        note(hz(n), hz(n), 0.3, 'square', 0.13, a.currentTime + i * 0.08),
      ),
    trouve: () =>
      [60, 67, 72, 79, 84].forEach((n, i) =>
        note(hz(n), hz(n), 0.28, 'square', 0.13, a.currentTime + i * 0.07),
      ),
    bit: () => {
      note(140, 900, 0.09, 'square', 0.2);
      note(900, 120, 0.16, 'sawtooth', 0.14, a.currentTime + 0.08);
    },
    alerte: () => {
      note(170, 95, 0.5, 'sawtooth', 0.3);
      note(1250, 1250, 0.1, 'square', 0.1);
      note(1250, 1250, 0.1, 'square', 0.1, a.currentTime + 0.18);
    },
    monte: () => note(240, 480, 0.12, 'triangle', 0.35),
    caisse: () => souffle(0.16, 700, 0.7),
    charge: () => {
      note(80, 45, 0.35, 'sawtooth', 0.4);
      souffle(0.3, 400, 0.5);
    },
    coince: () => {
      note(95, 38, 0.22, 'sine', 0.8);
      souffle(0.16, 1200, 0.7);
    },
    touche: () => {
      souffle(0.25, 950, 0.8);
      note(420, 60, 0.35, 'sawtooth', 0.28);
    },
    horde: () => {
      note(70, 35, 1.3, 'sawtooth', 0.6);
      souffle(1.4, 180, 0.9);
    },
    fracas: () => {
      souffle(0.7, 500, 1);
      note(110, 28, 0.6, 'sine', 0.9);
    },
    grand: () => {
      note(120, 58, 1, 'sawtooth', 0.5);
      note(90, 45, 1.1, 'square', 0.2);
    },
    grille: () => souffle(0.3, 3800, 0.6),
    victoire: () => {
      souffle(0.5, 600, 0.9);
      [57, 64, 69, 73, 76, 81].forEach((n, i) =>
        note(hz(n), hz(n), 0.4, 'square', 0.14, a.currentTime + 0.15 + i * 0.1),
      );
    },
    silence: () => {
      note(90, 35, 1.4, 'sawtooth', 0.6);
      souffle(1.2, 300, 0.7);
    },
    fin: () =>
      [69, 73, 76, 81, 85, 88].forEach((n, i) =>
        note(hz(n), hz(n), 0.5, 'triangle', 0.28, a.currentTime + i * 0.11),
      ),
  };
  // (25/12, Sica) le bouton son toujours visible, en bas à droite : 🔊 / 🔇, retenu d'une page à l'autre
  let bouton;
  function majBouton() {
    if (!bouton) return;
    bouton.textContent = muet ? '🔇 Son coupé' : '🔊 Son';
    bouton.setAttribute('aria-pressed', String(muet));
    bouton.classList.toggle('coupe', muet);
  }
  function basculer() {
    muet = !muet;
    try {
      localStorage.setItem('octet-muet', muet ? '1' : '0');
    } catch (_) {}
    if (a) sortie.gain.value = muet ? 0 : 0.5;
    if (!muet && typeof Audio !== 'undefined') {
      const t = new Audio(DOSSIER + 'trouve.ogg');
      t.volume = 0.5;
      t.play().catch(() => {});
    } // on entend tout de suite que le son revient
    majBouton();
    return muet;
  }
  if (typeof document !== 'undefined')
    document.addEventListener('DOMContentLoaded', () => {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = DOSSIER.replace(/sons\/$/, 'css/sons.css');
      document.head.append(css);
      bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'bouton-son';
      bouton.title = 'Couper ou remettre le son (touche M)';
      bouton.onclick = () => {
        basculer();
        bouton.blur();
      }; // blur : Espace ne doit pas rappuyer le bouton pendant le jeu
      majBouton();
      document.body.append(bouton);
    });
  // (26/12, fiche de Sica) un petit « clic » sur tous les boutons de l'interface (sauf le bouton son lui-même)
  if (typeof document !== 'undefined')
    document.addEventListener(
      'click',
      (ev) => {
        const b = ev.target.closest?.('button, .bouton, a.carte, [role=button]');
        if (!b || b.classList.contains('bouton-son')) return;
        if (!fichiers.bouton) charger();
        vrai('bouton');
      },
      true,
    );
  return {
    demarrer,
    jouer: (n) => {
      if (!a) return;
      if (!vrai(n) && effets[n]) effets[n]();
    },
    danger: (d) => {
      danger = d;
    },
    monde: (m) => {
      accords = AIRS[m] || AIRS.defaut;
    },
    muet: basculer,
    estMuet: () => muet,
    pause: (p) => {
      if (a) p ? a.suspend() : a.resume();
    },
  };
})();
if (typeof self !== 'undefined') self.Sons = Sons; // les mini-jeux appellent window.Sons (une constante seule ne s'y accroche pas)
