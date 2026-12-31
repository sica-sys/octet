// ⭐ La progression du joueur, commune à tous les jeux (gardée dans le navigateur, jamais envoyée).
// Progres.etoiles('rue') → 0 à 3 · Progres.garder('rue', 2) garde le meilleur score.
// Progres.allume('rue') → ce monde a été fini depuis la dernière remise à zéro de l'Aventure (lumières du menu).
const Progres = (() => {
  const CLE = 'octet-progres',
    LUMIERES = 'octet-lumieres'; // effacé par Aventure.effacer(), les étoiles restent
  const lire = (cle = CLE) => {
    try {
      return JSON.parse(localStorage.getItem(cle)) || {};
    } catch (_) {
      return {};
    }
  };
  const ecrire = (p, cle = CLE) => {
    try {
      localStorage.setItem(cle, JSON.stringify(p));
    } catch (_) {}
  };
  return {
    etoiles: (nom) => lire()[nom] || 0,
    allume: (nom) => !!lire(LUMIERES)[nom],
    garder(nom, n) {
      if (n > 0) ecrire({ ...lire(LUMIERES), [nom]: true }, LUMIERES);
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
