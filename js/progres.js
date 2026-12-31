// ⭐ La progression du joueur, commune à tous les jeux (gardée dans le navigateur, jamais envoyée).
// Progres.etoiles('rue') → 0 à 3 · Progres.garder('rue', 2) garde le meilleur score.
const Progres = (() => {
  const CLE = 'octet-progres';
  const lire = () => {
    try {
      return JSON.parse(localStorage.getItem(CLE)) || {};
    } catch (_) {
      return {};
    }
  };
  const ecrire = (p) => {
    try {
      localStorage.setItem(CLE, JSON.stringify(p));
    } catch (_) {}
  };
  return {
    etoiles: (nom) => lire()[nom] || 0,
    garder(nom, n) {
      const p = lire();
      if (n > (p[nom] || 0)) {
        p[nom] = n;
        ecrire(p);
      }
    },
    // affiche « ★★☆ »
    texte: (n) => '★'.repeat(n) + '☆'.repeat(3 - n),
  };
})();
if (typeof module !== 'undefined') module.exports = Progres;
