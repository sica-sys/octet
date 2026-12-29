// 📂 Les dossiers de Camille : une photo par chapitre fini de l'Aventure (nette + son code), les autres floutées sous cadenas.
// Les photos sont dessinées par le code, en noir et blanc avec du grain (Camille est un personnage inventé).
{
  const D = Aventure.DOSSIERS, $ = id => document.getElementById(id);
  // un petit tirage noir et blanc : quelques formes selon le sujet, du grain et des rayures
  function tirage(cv, i) {
    const c = cv.getContext('2d'), W = cv.width = 240, H = cv.height = 180; let g = 11 + i * 7; const r = () => (g = g * 16807 % 2147483647) / 2147483647;
    const gris = v => `rgb(${v},${v},${v})`;
    c.fillStyle = gris(150 + i * 6); c.fillRect(0, 0, W, H);
    const formes = [
      () => { c.fillStyle = gris(60); c.fillRect(70, 50, 100, 80); c.fillStyle = gris(200); c.fillRect(82, 60, 76, 50); c.fillStyle = gris(90); c.fillRect(60, 130, 120, 20); },   // le Minitel
      () => { c.fillStyle = gris(110); c.fillRect(0, 120, W, 60); c.fillStyle = gris(70); c.fillRect(40, 70, 50, 50); c.fillStyle = gris(220); c.beginPath(); c.arc(170, 50, 18, 0, 7); c.fill(); },   // la cuisine
      () => { c.fillStyle = gris(235); c.fillRect(40, 30, 160, 120); c.strokeStyle = gris(40); c.lineWidth = 3; c.strokeRect(95, 60, 50, 46); c.beginPath(); c.moveTo(120, 60); c.lineTo(120, 44); c.stroke(); },   // premier dessin d'Octet
      () => { c.fillStyle = gris(90); for (let k = 0; k < 4; k++) c.fillRect(10 + k * 60, 40 + (k % 2) * 20, 50, 140); c.fillStyle = gris(200); c.fillRect(0, 160, W, 20); },   // rue de l'école
      () => { c.fillStyle = gris(60); c.fillRect(0, 0, W, 40); c.fillStyle = gris(210); c.fillRect(60, 60, 120, 28); c.fillStyle = gris(80); c.fillRect(0, 130, W, 12); },   // station Port 3615
      () => { c.fillStyle = gris(100); c.fillRect(0, 110, W, 70); c.fillStyle = gris(60); c.beginPath(); c.arc(120, 140, 80, Math.PI, 0); c.fill(); c.fillStyle = gris(200); c.beginPath(); c.arc(190, 40, 14, 0, 7); c.fill(); },   // bord de Seine
      () => { c.fillStyle = gris(70); c.fillRect(20, 30, 200, 120); c.fillStyle = gris(200); for (let x = 0; x < 8; x++) for (let y = 0; y < 4; y++) c.fillRect(34 + x * 24, 44 + y * 26, 6, 6); },   // le central PTT
      () => { c.fillStyle = gris(30); c.fillRect(0, 0, W, H); c.fillStyle = gris(230); c.font = 'bold 28px monospace'; c.textAlign = 'center'; c.fillText('23:40', W / 2, 100); }   // 14 nov. 23 h 40
    ];
    formes[i]();
    for (let k = 0; k < 900; k++) { c.fillStyle = r() < .5 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.15)'; c.fillRect(r() * W, r() * H, 1, 1); }   // le grain
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(r() * W, 0); c.lineTo(r() * W, H); c.stroke();                                   // une rayure
  }
  // (25/12) cliquer une photo ouverte : la feuille du dossier, tapée à la machine
  // (26/12) vieux film « Souvenirs » (maquette « Intro Octet » validée) : à l'arrivée sur la page, puis avant chaque dossier
  const film = (o, ensuite) => (self.Intros && Intros.auto()) ? Intros.souvenirs({ ...o, fin: ensuite }) : ensuite && ensuite();
  film({});
  function lire(d) { film({ haut: `DOSSIER ${d.n}`, titre: d.photo, bas: '— 1984 —', duree: 3000 }, () => ouvrir(d)); }
  // (27/12) la voix de Camille lit la feuille une fois à l'ouverture ; ▶ pour réécouter (sons/camille/dossier-N.ogg, faits avec Voicebox)
  let voix = null;
  const muet = () => { try { return localStorage.getItem('octet-muet') === '1'; } catch (_) { return false; } };
  function majEcouter() { const b = $('note-ecouter'), joue = voix && !voix.paused; b.textContent = joue ? '■ Arrêter' : '▶ Écouter Camille'; b.setAttribute('aria-pressed', String(!!joue)); }
  function ecouter(d) {
    if (voix) voix.pause();
    voix = new Audio(`../sons/camille/dossier-${d.n}.ogg`); voix.volume = .9;
    voix.onended = voix.onpause = majEcouter; voix.play().then(majEcouter).catch(majEcouter);
  }
  function arreter() { if (voix) { voix.pause(); voix = null; } majEcouter(); }
  let courant = null;
  function ouvrir(d) {
    courant = d; $('note-titre').textContent = `Dossier ${d.n} · ${d.photo}`; $('note-texte').textContent = d.histoire; $('note').showModal();
    if (!muet()) ecouter(d); else majEcouter();
  }
  $('note-ecouter').onclick = () => (voix && !voix.paused) ? arreter() : ecouter(courant);
  $('note').addEventListener('close', arreter);
  $('note-fermer').onclick = () => $('note').close();
  $('note').onclick = e => { if (e.target === $('note')) $('note').close(); };
  const finis = D.filter(d => Aventure.fini(d.n)).length; $('nb').textContent = finis;
  $('planche').replaceChildren(...D.map((d, i) => {
    const f = document.createElement('figure'), cv = document.createElement('canvas'), cap = document.createElement('figcaption'), leg = document.createElement('span'), code = document.createElement('span');
    const ouvert = Aventure.fini(d.n); f.className = 'photo' + (ouvert ? '' : ' ferme');
    tirage(cv, i); leg.className = 'leg'; leg.textContent = ouvert ? d.photo : '???'; code.className = 'code'; code.textContent = ouvert ? `code : ${d.code}` : `chapitre ${d.n}`;
    cap.append(leg, code); f.append(cv, cap);
    if (ouvert) { f.tabIndex = 0; f.setAttribute('role', 'button'); f.title = 'Lire le dossier'; f.onclick = () => lire(d); f.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lire(d); } }; }
    return f;
  }));
  $('vers-aventure').href = Aventure.avecProgres('aventure.html');
}
