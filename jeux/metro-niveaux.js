// Les lignes du monde 4 : chaque niveau est un plan plus grand, avec un aiguillage de plus (touches A Z E R T Y).
// Une station = (rangée, colonne). Les rames tournent dans le sens des aiguilles d'une montre sur le tour du plan.
const NiveauxMetro = (() => {
  const grille = (C, R, x0, x1, y0, y1) => (r, c) => [x0 + (x1 - x0) * c / (C - 1), y0 + (y1 - y0) * r / (R - 1)];
  const ROUGE = '#e4463a', JAUNE = '#f0b429', BLEU = '#2b6cb8', VERT = '#2f9e6e', VIOLET = '#8e5bd1', ROSE = '#e86aa6', BRUN = '#a4673f', ORANGE = '#f07f2e', TURQ = '#1aa3a3';
  return [
    { nom: 'La ligne de Camille', intro: 'Ramasse les 8 disquettes. Les lettres jaunes changent les aiguillages.', C: 5, R: 3, pos: (r, c) => [[150, 410, 640, 870, 1130][c], [175, 405, 625][r]],
      noms: ['Prise', 'Paquets', 'Modem', 'Camille', 'Bit', 'Port 3615', 'Ruche', 'Centrale', 'Pixel', 'Serveur', 'Cave', 'Seine', 'Écluse', 'Minitel', 'Dépôt'],
      lignes: [[ROUGE, [0, 1, 2, 3, 4]], [JAUNE, [5, 6, 7, 8, 9]], [BLEU, [10, 11, 12, 13, 14]], [VERT, [0, 5, 10]], [VERT, [4, 9, 14]], [VIOLET, [2, 7, 12]], [ROSE, [1, 6]], [BRUN, [8, 13]]],
      aig: { a: [2, 1, 3, 7], z: [7, 6, 8, 12], e: [12, 13, 11, 7] }, depart: [5, 6], sortie: 9, depot: [14, 13], rames: [[0, 1], [14, 13]], vitesse: 84, max: 5,
      disq: [[0, 1], [3, 4], [2, 7], [8, 13], [5, 10], [11, 12], [1, 6], [14]], seine: 515 },
    { nom: 'Les quais', intro: 'Un plan plus grand et un 4e aiguillage : R.', C: 6, R: 4, pos: grille(6, 4, 130, 1150, 175, 625),
      noms: ['Prise', 'Octet', 'Modem', 'Camille', 'Bit', 'Antenne', 'Port 3615', 'Ruche', 'Centrale', 'Pixel', 'Disque', 'Serveur', 'Quai', '', 'Pont', 'Écluse', 'Fusible', 'Relais', 'Cave', 'Seine', 'Lavoir', 'Minitel', 'Péniche', 'Dépôt'],
      lignes: [[ROUGE, [0, 1, 2, 3, 4, 5]], [JAUNE, [6, 7, 8, 9, 10, 11]], [ORANGE, [14, 15, 16, 17]], [BLEU, [18, 19, 20, 21, 22, 23]], [VERT, [0, 6, 12, 18]], [VERT, [5, 11, 17, 23]], [VIOLET, [2, 8, 14, 20]], [ROSE, [4, 10, 16, 22]]],
      aig: { a: [2, 1, 3, 8], z: [8, 7, 9, 14], e: [20, 21, 19, 14], r: [17, 11, 23, 16] }, depart: [6, 7], sortie: 11, depot: [23, 22], rames: [[0, 1], [23, 22], [18, 12]], vitesse: 88, max: 6,
      disq: [[0, 1], [3, 4], [2, 8], [9, 10], [4, 10], [14, 15], [16, 22], [12, 18], [20, 21], [8, 14]], seine: 545 },
    { nom: 'La grande boucle', intro: 'Une ligne en biais traverse tout le plan. Nouvel aiguillage : T.', C: 7, R: 4, pos: grille(7, 4, 120, 1160, 175, 625),
      noms: ['Prise', 'Biais', 'Modem', 'Camille', 'Bit', 'Octet', 'Antenne', 'Port 3615', 'Ruche', 'Carrefour', 'Pixel', 'Disque', 'Puce', 'Relais', 'Quai', 'Lanterne', 'Horloge', 'Croisée', '', 'Fusible', 'Serveur', 'Cave', 'Seine', 'Lavoir', 'Minitel', 'Écluse', 'Péniche', 'Dépôt'],
      lignes: [[ROUGE, [0, 1, 2, 3, 4, 5, 6]], [JAUNE, [7, 8, 9, 10, 11, 12, 13]], [ORANGE, [14, 15, 16, 17]], [BLEU, [21, 22, 23, 24, 25, 26, 27]], [VERT, [0, 7, 14, 21]], [VERT, [6, 13, 20, 27]], [VIOLET, [1, 9, 17, 25]], [ROSE, [5, 12, 19, 26]]],
      aig: { a: [1, 0, 2, 9], z: [9, 8, 10, 17], e: [25, 26, 24, 17], r: [13, 6, 20, 12], t: [14, 21, 7, 15] }, depart: [7, 8], sortie: 20, depot: [27, 26], rames: [[0, 1], [27, 26], [21, 14]], vitesse: 86, max: 5,
      disq: [[0, 1], [3, 4], [5, 12], [9, 10], [1, 9], [17, 25], [15, 16], [19, 26], [22, 23], [14, 21], [11, 12], [6, 13]], seine: 545 },
    { nom: 'Le réseau entier', intro: 'Tout le réseau de 1984 ! Six aiguillages : A Z E R T Y.', C: 8, R: 5, pos: grille(8, 5, 110, 1170, 168, 640),
      noms: ['Prise', 'Octet', 'Bit', 'Modem', 'Camille', 'Antenne', 'Écran', 'Phare', 'Port 3615', 'Biais', 'Ruche', 'Centrale', '', '', 'Clavier', 'Vigie', 'Quai', 'Pixel', 'Carrefour', 'Croisée', 'Disque', 'Puce', 'Horloge', 'Serveur', 'Pont', '', '', 'Nœud', 'Relais', 'Lanterne', 'Fusible', 'Signal', 'Cave', 'Seine', 'Lavoir', 'Minitel', 'Écluse', 'Péniche', 'Tunnel', 'Dépôt'],
      lignes: [[ROUGE, [0, 1, 2, 3, 4, 5, 6, 7]], [ORANGE, [8, 9, 10, 11]], [JAUNE, [16, 17, 18, 19, 20, 21, 22, 23]], [TURQ, [27, 28, 29, 30, 31]], [BLEU, [32, 33, 34, 35, 36, 37, 38, 39]], [VERT, [0, 8, 16, 24, 32]], [VERT, [7, 15, 23, 31, 39]], [VIOLET, [3, 11, 19, 27, 35]], [ROSE, [6, 14, 22, 30, 38]], [BRUN, [9, 18, 27, 36]]],
      aig: { a: [3, 2, 4, 11], z: [11, 3, 19, 10], e: [36, 37, 35, 27], r: [31, 23, 39, 30], t: [8, 16, 0, 9], y: [6, 5, 7, 14] }, depart: [16, 17], sortie: 23, depot: [39, 38], rames: [[0, 1], [39, 38], [32, 24]], vitesse: 86, max: 5,
      disq: [[0, 1], [4, 5], [3, 11], [9, 18], [10, 11], [14, 22], [19, 27], [28, 29], [30, 38], [33, 34], [24, 32], [17, 18], [20, 21], [36, 37]], seine: 0 },
  ];
})();
if (typeof module !== 'undefined') module.exports = NiveauxMetro;
