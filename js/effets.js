// Effets animés (planches pixelfx, MIT : voir effets/LICENCE-pixelfx.txt). Commun à tous les jeux.
// Effets.jouer('mort', x, y, 0.5)  puis, à chaque image : Effets.avancer(dt) et Effets.dessiner(c) (coordonnées du monde).
const Effets = (() => {
  const D = typeof EFFETS_DONNEES !== 'undefined' ? EFFETS_DONNEES : {};
  const dossier = (document.currentScript?.src || '').replace(/js\/effets\.js.*$/, '') + 'effets/';
  const images = {},
    actifs = [];
  const image = (nom) => {
    if (typeof Image === 'undefined' || !D[nom]) return null;
    if (!images[nom]) {
      images[nom] = new Image();
      images[nom].src = dossier + nom + '.png';
    }
    return images[nom];
  };
  Object.keys(D).forEach(image); // tout est chargé dès le début : pas d'attente au premier effet
  function jouer(nom, x, y, taille = 1, o = {}) {
    if (!D[nom]) return;
    actifs.push({
      nom,
      x,
      y,
      taille,
      t: 0,
      vitesse: o.vitesse || 1,
      miroir: !!o.miroir,
      alpha: o.alpha ?? 1,
    });
    if (actifs.length > 40) actifs.shift();
  }
  function avancer(dt) {
    for (const e of actifs) e.t += dt * e.vitesse;
    for (let i = actifs.length - 1; i >= 0; i--) {
      const d = D[actifs[i].nom];
      if (actifs[i].t * 1000 >= d.n * d.ms) actifs.splice(i, 1);
    }
  }
  function dessiner(c) {
    for (const e of actifs) {
      const d = D[e.nom],
        img = image(e.nom);
      if (!img || !img.complete || !img.naturalWidth) continue;
      const k = Math.min(d.n - 1, Math.floor((e.t * 1000) / d.ms)),
        w = d.w * e.taille,
        h = d.h * e.taille;
      c.save();
      c.imageSmoothingEnabled = false;
      c.globalAlpha *= e.alpha;
      c.translate(e.x, e.y);
      if (e.miroir) c.scale(-1, 1);
      const col = d.col || d.n;
      c.drawImage(img, (k % col) * d.w, Math.floor(k / col) * d.h, d.w, d.h, -w / 2, -h / 2, w, h);
      c.restore();
    }
  }
  // (26/12) un effet joué en boucle comme décor (ex. l'orage derrière les toits) : t en secondes, rectangle x, y, w, h
  function fond(c, nom, t, x, y, w, h, alpha = 1) {
    const d = D[nom],
      img = image(nom);
    if (!d || !img || !img.complete || !img.naturalWidth) return;
    const k = Math.floor((t * 1000) / d.ms) % d.n,
      col = d.col || d.n;
    c.save();
    c.imageSmoothingEnabled = false;
    c.globalAlpha *= alpha;
    c.drawImage(img, (k % col) * d.w, Math.floor(k / col) * d.h, d.w, d.h, x, y, w, h);
    c.restore();
  }
  const vider = () => {
    actifs.length = 0;
  };
  return { jouer, avancer, dessiner, fond, vider, noms: () => Object.keys(D), nombre: () => actifs.length };
})();
if (typeof self !== 'undefined') self.Effets = Effets;
if (typeof module !== 'undefined') module.exports = Effets;
