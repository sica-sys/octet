// 📂 Les dossiers de Camille : une photo par chapitre fini de l'Aventure (nette + son code), les autres floutées sous cadenas.
// Les photos sont dessinées par le code, en noir et blanc avec du grain (Camille est un personnage inventé).
{
  const D = Aventure.DOSSIERS,
    $ = (id) => document.getElementById(id);
  // (25/12) cliquer une photo ouverte : son histoire, tapée à la machine
  // (26/12) vieux film « Souvenirs » (maquette « Intro Octet » validée) : à l'arrivée sur la page, puis avant chaque dossier
  const film = (o, ensuite) =>
    self.Intros && Intros.auto() ? Intros.souvenirs({ ...o, fin: ensuite }) : ensuite && ensuite();
  if (!location.hash) film({});
  function lire(d) {
    film({ haut: `DOSSIER ${d.n}`, titre: d.photo, bas: '— 1984 —', duree: 3000 }, () => ouvrir(d));
  }
  // (27/12) la voix de Camille lit la feuille une fois à l'ouverture ; ▶ pour réécouter (sons/camille/dossier-N.ogg, faits avec Voicebox)
  let voix = null;
  const muet = () => {
    try {
      return localStorage.getItem('octet-muet') === '1';
    } catch (_) {
      return false;
    }
  };
  // (29/12) la photo est une carte : elle s'agrandit, se retourne, et Camille lit ce qu'elle a écrit au dos
  let attente = 0;
  function tourner(dos) {
    $('carte').classList.toggle('retournee', dos);
    $('carte-devant').setAttribute('aria-hidden', dos);
    $('carte-dos').setAttribute('aria-hidden', !dos);
  }
  function majEcouter() {
    const b = $('note-ecouter'),
      joue = voix && !voix.paused;
    b.textContent = joue ? '■ Arrêter' : '▶ Écouter Camille';
    b.setAttribute('aria-pressed', String(!!joue));
  }
  function ecouter(d) {
    if (voix) voix.pause();
    voix = new Audio(`../sons/camille/dossier-${d.n}.ogg`);
    voix.volume = 0.9;
    voix.onended = voix.onpause = majEcouter;
    voix.play().then(majEcouter).catch(majEcouter);
  }
  function arreter() {
    if (voix) {
      voix.pause();
      voix = null;
    }
    majEcouter();
  }
  let courant = null;
  function ouvrir(d) {
    courant = d;
    Photos.tirage($('note-photo'), d.n - 1);
    $('note-titre').textContent = d.photo;
    $('note-texte').textContent = d.histoire;
    tourner(false);
    majEcouter();
    if (!$('note').open) $('note').showModal();
    $('note-ecouter').focus();
    clearTimeout(attente);
    attente = setTimeout(() => {
      tourner(true);
      if (!muet()) ecouter(d);
    }, 900); // d'abord la photo, puis le dos
  }
  $('note-ecouter').onclick = () => {
    clearTimeout(attente);
    if (voix && !voix.paused) return arreter();
    tourner(true);
    ecouter(courant);
  };
  $('note-retourner').onclick = $('carte').onclick = () => {
    clearTimeout(attente);
    tourner(!$('carte').classList.contains('retournee'));
  };
  $('note').addEventListener('close', () => {
    if (!$('note').open) {
      clearTimeout(attente);
      arreter();
    }
  });
  $('note-fermer').onclick = () => $('note').close();
  $('note').onclick = (e) => {
    if (e.target === $('note')) $('note').close();
  };
  // ouverte = chapitre de l'Aventure fini, ou cadenas ouvert dans Terminal Quest (« tq=13 » dans l'adresse, ou la mémoire du navigateur)
  const tq = new Set(new URLSearchParams(location.search).get('tq') || '');
  try {
    const codes = JSON.parse(localStorage.getItem('octet-tquest'))?.camille || [];
    D.forEach((d) => {
      if (codes.includes(d.code)) tq.add(String(d.n));
    });
  } catch (_) {}
  const estOuverte = (d) => Aventure.fini(d.n) || tq.has(String(d.n));
  const finis = D.filter(estOuverte).length;
  $('nb').textContent = finis;
  $('planche').replaceChildren(
    ...D.map((d, i) => {
      const f = document.createElement('figure'),
        cv = document.createElement('canvas'),
        cap = document.createElement('figcaption'),
        leg = document.createElement('span'),
        code = document.createElement('span');
      const ouvert = estOuverte(d);
      f.className = 'photo' + (ouvert ? '' : ' ferme');
      Photos.tirage(cv, i);
      leg.className = 'leg';
      leg.textContent = ouvert ? d.photo : '???';
      code.className = 'code';
      code.textContent = ouvert ? `code : ${d.code}` : `chapitre ${d.n}`;
      cap.append(leg, code);
      f.append(cv, cap);
      if (ouvert) {
        f.tabIndex = 0;
        f.setAttribute('role', 'button');
        f.title = 'Retourner la photo';
        f.onclick = () => lire(d);
        f.onkeydown = (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            lire(d);
          }
        };
      }
      return f;
    }),
  );
  $('vers-aventure').href = Aventure.avecProgres('aventure.html');
  for (const l of document.querySelectorAll('.vers-terminal'))
    l.href = Aventure.avecProgres('tquest.html', 'plus') + '#camille';
  // camille.html#3 (bouton « Écouter Camille » de Terminal Quest) : directement la bonne photo, avec le chemin du retour
  const demandee = D.find((d) => location.hash === '#' + d.n);
  if (demandee && estOuverte(demandee)) {
    $('note-terminal').hidden = false;
    lire(demandee);
  }
}
