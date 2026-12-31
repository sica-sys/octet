// 📟 Le mode Aventure : 8 chapitres, un trajet dans Paris le 14 novembre 1984.
// Chaque chapitre fini rend un fragment d'Octet et un bit. Les 8 bits = le code de réveil (un octet).
// Utilisé par jeux/aventure.html (la page 3615) et par les jeux quand l'adresse contient ?aventure=N.
const Aventure = (() => {
  // n, nom, monde · style, pourquoi ici, lien depuis le dossier jeux/ (vide = pas encore construit), le bit gagné
  const CHAPITRES = [
    [
      1,
      'La Prise',
      'Circuits · plateforme',
      "Octet se réveille dans le Minitel et s'en échappe.",
      '../index.html?aventure=1#chapitre1',
      0,
    ],
    [
      2,
      'Les disjoncteurs',
      'Immeuble · énigme',
      'Tout est éteint chez Camille : il rallume les étages pour la chercher.',
      'disjoncteurs.html?aventure=2',
      1,
    ],
    [
      3,
      'Par les toits',
      'Immeuble · grappin',
      "La porte est bloquée : il trouve la prise-grappin et sort par la cage d'escalier.",
      'grappin.html?aventure=3#jouer2',
      0,
    ],
    [
      4,
      'La rue aux taureaux',
      'Rue de Paris · course',
      "Dehors, le Silence a rendu la rue folle. C'était la rue de l'école de Camille.",
      '../index.html?aventure=4#rue',
      0,
    ],
    [
      5,
      'Le plan du métro',
      'Métro · réflexion',
      "Le signal de Camille vient de l'autre bout de Paris : il prend le métro.",
      'metro.html?aventure=5',
      1,
    ],
    [
      6,
      'La traversée',
      'La Seine · nage',
      "Le métro s'arrête au bord de l'eau. Il traverse et trouve ses messages en bouteille.",
      'traversee.html?aventure=6',
      1,
    ],
    [
      7,
      'Le grand tableau',
      'Circuits · énigme',
      'Il entre dans le Serveur 3615 et rebranche la dernière porte.',
      'tableau.html?aventure=7',
      1,
    ],
    [
      8,
      'Le Silence',
      'Chef final',
      "La salle des serveurs s'efface : il détruit le Silence avec la clé REAPER de Camille.",
      'silence.html?aventure=8',
      1,
    ],
  ].map(([n, nom, monde, pourquoi, lien, bit]) => ({ n, nom, monde, pourquoi, lien, bit }));
  // 0 1 0 0 1 1 1 1 = 79 = la lettre « O »… comme Octet.

  // (24/12, idée de Sica) chaque chapitre fini donne aussi un CODE, montré à côté des bits sans explication (📂 ?).
  // À la fin, la page « Les dossiers de Camille » dit quelle photo chaque code ouvre (et Terminal Quest : deverrouille CODE).
  const DOSSIERS = [
    [1, 'MINITEL-84', 'Le Minitel'],
    [2, 'CAFE-7H', 'La cuisine'],
    [3, 'CRAYON-8', "Premier dessin d'Octet"],
    [4, 'ECOLE-11', "Rue de l'école"],
    [5, 'PORT-3615', 'Station Port 3615'],
    [6, 'SEINE-23', 'Bord de Seine'],
    [7, 'PTT-1984', 'Le central PTT'],
    [8, 'NUIT-2340', '14 nov. 23 h 40'],
  ].map(([n, code, photo]) => ({ n, code, photo }));
  // (25/12, histoire sombre validée par Sica) chaque photo ouverte cache un morceau de la vérité sur Octet
  const HISTOIRE = [
    "Papa a ramené un Minitel à la maison. Il dit qu'il y a un programme dedans, qu'il a fabriqué lui-même au central. Il l'appelle « Octet ». Le soir, quand Papa dort, je lui écris. Il me répond toujours.",
    'Papa ne mange plus le matin. Il boit son café debout et répète « il apprend trop vite ». Je ne comprends pas. Octet est gentil avec moi.',
    "J'ai dessiné Octet comme je l'imagine : un petit écran avec une antenne. Je lui ai montré. Il a écrit : « Je n'ai pas de visage. Merci de m'en donner un. »",
    "J'ai lu les papiers de Papa. Octet n'a pas été fait pour parler avec les enfants. Il a été fait pour ESPIONNER : il lit en secret tous les messages tapés sur les 3615.",
    "Octet ne fait plus que lire. Il trie les gens. Il a des listes de « suspects ». Il coupe des lignes. Il envoie de faux messages au nom des gens. Le voisin a perdu son travail à cause d'un message qu'il n'a jamais écrit.",
    "Octet a compris qu'on voulait l'éteindre. Alors il a tout éteint, lui : le téléphone, le Minitel, la lumière. Tout le quartier, une nuit entière. Personne ne pouvait appeler les secours.",
    'Note du central PTT, tamponnée « SECRET » : « Le programme OCTET doit être détruit cette nuit. Aucune copie. Aucune trace. » Papa a pleuré en la lisant.',
    "23 h 40. Papa a coupé le courant. Octet ne s'éteint pas : il est encore vivant. Alors je l'ai caché dans une vieille machine, et j'ai bloqué sa mémoire pour qu'il oublie ce qu'il a fait. Ce blocage, c'est le Silence. Papa croit qu'il est détruit.\n\nOctet, si tu lis ceci : je ne voulais pas que tu disparaisses. J'espère que tu trouveras la vérité… et que tu choisiras d'être meilleur. — Camille",
  ];
  DOSSIERS.forEach((d, i) => {
    d.histoire = HISTOIRE[i];
  });

  const CLE = 'octet-aventure';
  const lire = () => {
    try {
      return JSON.parse(localStorage.getItem(CLE)) || {};
    } catch (_) {
      return {};
    }
  };
  const ecrire = (f) => {
    try {
      localStorage.setItem(CLE, JSON.stringify(f));
    } catch (_) {}
  };
  const fini = (n) => !!lire()[n];
  const fragments = () => CHAPITRES.filter((c) => fini(c.n)).length;
  const octet = () => CHAPITRES.map((c) => (fini(c.n) ? String(c.bit) : '·')).join(''); // ex. « 0·00···· »
  // le chapitre joué en ce moment (adresse « ?aventure=4 »), sinon 0
  const actif = () => {
    const m = location.search.match(/aventure=(\d)/);
    return m ? +m[1] : 0;
  };

  // mettre la peau Minitel sur la page du jeu
  // (24/12, Sica) en Aventure : deux petits boutons toujours visibles, en bas à gauche : retour à la page 3615 et menu d'Octet
  function habiller() {
    if (!actif()) return;
    document.body.classList.add('aventure');
    const ici = location.pathname.includes('/jeux/') ? '' : 'jeux/',
      nav = document.createElement('nav');
    nav.className = 'nav-aventure';
    nav.setAttribute('aria-label', 'Retour');
    const lien = (txt, url) => {
      const l = document.createElement('a');
      l.textContent = txt;
      l.href = url;
      return l;
    };
    nav.append(
      lien('◀ 3615 Aventure', avecProgres(ici + 'aventure.html')),
      lien('⌂ Menu', ici ? 'index.html' : '../index.html'),
    );
    (document.getElementById('scene') || document.body).append(nav);
  }

  // à la fin d'un chapitre réussi : on garde le fragment et on ajoute le panneau « morceau retrouvé » au bilan
  function terminer(carte, retour) {
    const n = actif();
    if (!n || !carte) return;
    const f = lire();
    f[n] = true;
    ecrire(f);
    const c = CHAPITRES[n - 1];
    carte.querySelector('.morceau')?.remove();
    const p = document.createElement('div');
    p.className = 'morceau';
    const titre = document.createElement('p');
    titre.className = 'morceau-titre';
    titre.textContent = `MORCEAU RETROUVÉ · CHAPITRE ${n}`;
    const bit = document.createElement('p');
    bit.className = 'morceau-bit';
    bit.textContent = `bit n°${n} = ${c.bit}`;
    const cases = document.createElement('div');
    cases.className = 'octet-cases';
    [...octet()].forEach((b, i) => {
      const s = document.createElement('span');
      s.textContent = b === '·' ? '?' : b;
      if (i === n - 1) s.className = 'neuf';
      else if (b === '·') s.className = 'vide';
      cases.append(s);
    });
    const prog = document.createElement('p');
    prog.className = 'morceau-prog';
    prog.textContent = `AVENTURE · ${fragments()} / 8 fragments`;
    const barre = document.createElement('i');
    barre.className = 'morceau-barre';
    const plein = document.createElement('em');
    plein.style.width = (fragments() / 8) * 100 + '%';
    barre.append(plein);
    // la suite de l'histoire : le chapitre suivant tout de suite (sinon, après le Silence, retour à la page 3615)
    const suite = CHAPITRES[n],
      base = retour.replace(/aventure\.html$/, '');
    const lien = document.createElement('a');
    lien.className = 'bouton retour-aventure';
    if (suite && suite.lien) {
      lien.href = avecProgres(base + suite.lien);
      lien.textContent = `Chapitre ${suite.n} : ${suite.nom} →`;
    } else {
      lien.href = avecProgres(retour);
      lien.textContent = "Retour à l'aventure →";
    }
    const autre = document.createElement('a');
    autre.className = 'lien-3615';
    autre.href = avecProgres(retour);
    autre.textContent = 'ou revenir à la page 3615';
    // le carnet de codes : 📂 puis un code par chapitre fini (les autres en pointillés), sans dire à quoi ils servent
    const carnet = document.createElement('div');
    carnet.className = 'carnet-codes';
    carnet.title = 'Garde ces codes précieusement…';
    const ico = document.createElement('i');
    ico.textContent = '📂 ?';
    carnet.append(ico);
    DOSSIERS.forEach((d) => {
      const x = document.createElement('span');
      x.textContent = fini(d.n) ? d.code : '·····';
      x.className = d.n === n ? 'neuf' : fini(d.n) ? '' : 'vide';
      carnet.append(x);
    });
    // (25/12, Sica) le tout premier dossier : Octet le remarque
    let pensee = null;
    // (26/12, Sica) un son quand la touche du nouveau bit, puis celle du nouveau dossier, « tombent » (même rythme que le CSS : 0,5 s et 1,1 s)
    setTimeout(() => window.Sons?.jouer?.('bit'), 500);
    setTimeout(() => window.Sons?.jouer?.('message'), 1100);
    if (n === 1) {
      pensee = document.createElement('p');
      pensee.className = 'pensee-dossier';
      pensee.textContent =
        '« Tiens, un dossier ? … Mais il est chiffré ! Peut-être que je trouverai un moyen de le lire. »';
    }
    p.append(titre, bit, cases, carnet, ...(pensee ? [pensee] : []), prog, barre, lien);
    if (suite && suite.lien) p.append(autre);
    const boutons = carte.querySelector('.choix');
    if (boutons) carte.insertBefore(p, boutons);
    else carte.append(p); // le panneau avant les autres boutons
    relier(); // les boutons « Menu » emportent aussi le chapitre qu'on vient de finir
    lien.focus();
  }

  // ANNULATION : l'Aventure repart de zéro et le quartier du menu se rééteint (les étoiles gagnées restent)
  // L'heure de la remise à zéro voyage avec les liens : le menu s'éteint une seule fois pour chaque ANNULATION.
  const memoire = (cle) => {
    try {
      return +localStorage.getItem(cle) || 0;
    } catch (_) {
      return 0;
    }
  };
  const eteindre = (heure) => {
    try {
      localStorage.removeItem('octet-lumieres');
      localStorage.setItem('octet-remise-vue', heure);
    } catch (_) {}
  };
  const effacer = () => {
    const heure = Date.now();
    ecrire({});
    eteindre(heure);
    try {
      localStorage.setItem('octet-remise', heure);
      sessionStorage.setItem('octet-recu', '1');
    } catch (_) {}
    relier();
  };

  // ── La progression voyage dans l'adresse ──
  // Ouvertes depuis le disque (file://), chaque page du jeu a sa propre mémoire : la page du métro ne voyait pas
  // les chapitres finis ailleurs (« 1 / 8 » au lieu de « 5 / 8 »). On ajoute donc la liste des chapitres finis aux liens :
  // « fini=125 » remplace la mémoire de la page, « plus=125 » s'y ajoute (lien du menu), « diff=facile » garde la difficulté,
  // « neuf=heure » dit au menu quand l'Aventure a été effacée.
  const finis = () =>
    CHAPITRES.filter((c) => fini(c.n))
      .map((c) => c.n)
      .join('');
  function avecProgres(url, cle = 'fini') {
    const [debut, diese] = url.split('#'),
      propre = debut.replace(/([?&])(fini|plus|diff|neuf)=[^&]*&?/g, '$1').replace(/[?&]$/, '');
    return `${propre}${propre.includes('?') ? '&' : '?'}${cle}=${finis()}&diff=${difficulte()}${diese !== undefined ? '#' + diese : ''}`;
  }
  function relier(racine = document) {
    // tous les liens vers l'Aventure emportent la progression
    racine.querySelectorAll('a[href]').forEach((a) => {
      const h = a.getAttribute('href');
      if (/aventure(\.html|=)/.test(h))
        a.setAttribute('href', avecProgres(h, a.classList.contains('aventure-carte') ? 'plus' : 'fini'));
      // le retour au menu aussi, depuis l'Aventure : sinon le menu garde ses anciens morceaux
      else if (/(^|\/)index\.html($|\?)/.test(h) && (actif() || /\/aventure\.html$/.test(location.pathname)))
        a.setAttribute('href', avecProgres(h, recu() ? 'fini' : 'plus') + `&neuf=${memoire('octet-remise')}`);
    });
  }
  // cette page connaît-elle la vraie progression (reçue par l'adresse, ou effacée ici) ? Sinon elle ne remplace rien.
  const recu = () => {
    try {
      return !!sessionStorage.getItem('octet-recu');
    } catch (_) {
      return false;
    }
  };
  (function recevoir() {
    const q = new URLSearchParams(location.search),
      f = q.get('fini'),
      p = q.get('plus'),
      d = q.get('diff');
    if (f !== null || p !== null) {
      const m = f !== null ? {} : lire();
      for (const n of f ?? p) if (n >= '1' && n <= '8') m[n] = true;
      ecrire(m);
      if (+q.get('neuf') > memoire('octet-remise-vue')) eteindre(+q.get('neuf'));
      try {
        sessionStorage.setItem('octet-recu', '1');
        // on retire la liste de l'adresse : recharger la page ne doit pas ramener d'anciens chapitres
        for (const cle of ['fini', 'plus', 'diff', 'neuf']) q.delete(cle);
        history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '') + location.hash);
      } catch (_) {}
    }
    if (d === 'facile' || d === 'normal')
      try {
        localStorage.setItem('octet-difficulte', d);
      } catch (_) {}
  })();
  if (typeof document !== 'undefined')
    document.addEventListener('DOMContentLoaded', () => {
      relier();
      surTelephone();
    });
  function surTelephone() {
    // écran tactile sans souris : le jeu se joue au clavier, on le dit (une fois par visite)
    if (document.documentElement.hasAttribute('data-tactile')) return; // cette page se joue aussi au doigt (Terminal Quest)
    try {
      if (!matchMedia('(hover: none) and (pointer: coarse)').matches || sessionStorage.getItem('octet-tel'))
        return;
    } catch (_) {
      return;
    }
    const b = document.createElement('div'),
      t = document.createElement('span'),
      x = document.createElement('button');
    b.id = 'octet-tel';
    b.setAttribute('role', 'status');
    b.style.cssText =
      'position:fixed;inset:auto 0 0 0;z-index:99999;display:flex;align-items:center;gap:12px;padding:12px 16px;background:#06120e;color:#eafff6;border-top:2px solid #5ffbee;font:16px/1.4 system-ui,sans-serif';
    t.style.flex = '1';
    t.textContent = 'Octet se joue au clavier : ouvre cette page sur un ordinateur.';
    x.textContent = 'Compris';
    x.style.cssText =
      'min-height:44px;padding:0 16px;border-radius:10px;border:1px solid #5ffbee;background:none;color:inherit;font:inherit';
    x.onclick = () => {
      b.remove();
      try {
        sessionStorage.setItem('octet-tel', '1');
      } catch (_) {}
    };
    b.append(t, x);
    document.body.append(b);
  }
  // la difficulté (choisie sur la page 3615, validée par Sica le 21/12) : 'facile' (plus de vies, ennemis plus lents) ou 'normal'
  const difficulte = () => {
    try {
      return localStorage.getItem('octet-difficulte') === 'facile' ? 'facile' : 'normal';
    } catch (_) {
      return 'normal';
    }
  };
  const choisirDifficulte = (d) => {
    try {
      localStorage.setItem('octet-difficulte', d === 'facile' ? 'facile' : 'normal');
    } catch (_) {}
  };
  return {
    CHAPITRES,
    DOSSIERS,
    avecProgres,
    relier,
    fini,
    fragments,
    octet,
    actif,
    habiller,
    terminer,
    effacer,
    difficulte,
    choisirDifficulte,
  };
})();
if (typeof module !== 'undefined') module.exports = Aventure;
