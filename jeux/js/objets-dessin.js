// 🎁 Les objets à ramasser, un par thème de décor (brique découpable : n'importe quel jeu de l'Atelier peut s'en servir)
//   circuits → bit · immeuble → fusible · rue → télécarte · métro → ticket · Seine → bouteille
// Utilisation : ObjetsDessin.dessiner(c, 'ticket', x, y, t, i)   (x, y = centre de l'objet ; t = le temps ; i = son numéro)
const ObjetsDessin = (() => {
  const TAU = Math.PI * 2;
  function arrondi(c, x, y, w, h, r, coul) {
    c.fillStyle = coul;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function halo(c, x, y, r, coul) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, coul);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }

  // un bit : une pastille lumineuse avec un 0 ou un 1
  function bit(c, i, t) {
    halo(c, 0, 0, 30, 'rgba(95,251,238,.45)');
    arrondi(c, -13, -15, 26, 30, 7, '#0b3b40');
    arrondi(c, -10, -12, 20, 24, 5, '#5ffbee');
    c.fillStyle = '#063034';
    c.font = 'bold 20px monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(i % 2 ? '1' : '0', 0, 1);
  }
  // un fusible : un tube de verre avec deux embouts de métal et un fil qui brille
  function fusible(c, i, t) {
    halo(c, 0, 0, 30, 'rgba(255,190,80,.45)');
    c.rotate(-0.35);
    arrondi(c, -16, -8, 32, 16, 8, 'rgba(230,245,255,.55)');
    c.strokeStyle = '#ffd36b';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-10, 0);
    for (let k = -8; k <= 8; k += 4) c.lineTo(k, k % 8 ? -3 : 3);
    c.lineTo(10, 0);
    c.stroke();
    arrondi(c, -20, -9, 8, 18, 3, '#b9c2c9');
    arrondi(c, 12, -9, 8, 18, 3, '#b9c2c9');
    c.fillStyle = '#7d8a94';
    c.fillRect(-18, -9, 2, 18);
    c.fillRect(17, -9, 2, 18);
  }
  // une télécarte : une carte bleue avec une puce dorée
  function telecarte(c, i, t) {
    halo(c, 0, 0, 30, 'rgba(120,170,255,.4)');
    arrondi(c, -17, -11, 34, 22, 4, '#1f4fa8');
    arrondi(c, -17, -11, 34, 7, 3, '#3b78d8');
    arrondi(c, -12, -3, 10, 9, 2, '#f2c14e');
    c.strokeStyle = '#b8862b';
    c.lineWidth = 1;
    c.strokeRect(-12, -3, 10, 9);
    c.beginPath();
    c.moveTo(-7, -3);
    c.lineTo(-7, 6);
    c.moveTo(-12, 1.5);
    c.lineTo(-2, 1.5);
    c.stroke();
    c.fillStyle = '#cfe0ff';
    c.fillRect(2, 2, 11, 2);
    c.fillRect(2, 6, 7, 2);
  }
  // un ticket de métro : petit carton crème avec sa bande magnétique brune
  function ticket(c, i, t) {
    halo(c, 0, 0, 30, 'rgba(255,230,140,.4)');
    c.rotate(0.12);
    arrondi(c, -17, -9, 34, 18, 3, '#f3e3a1');
    c.fillStyle = '#6b4a2b';
    c.fillRect(-17, 2, 34, 5);
    c.fillStyle = '#2f6d3a';
    c.font = 'bold 8px sans-serif';
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    c.fillText('2e', -13, -1);
    c.fillStyle = '#b79a52';
    c.fillRect(2, -6, 11, 2);
  }
  // une bouteille à la mer : verre vert, bouchon, un message roulé dedans
  function bouteille(c, i, t) {
    halo(c, 0, 0, 30, 'rgba(120,230,170,.4)');
    c.rotate(-0.5);
    arrondi(c, -8, -10, 16, 24, 6, 'rgba(70,170,110,.85)');
    arrondi(c, -4, -18, 8, 10, 2, 'rgba(70,170,110,.85)');
    arrondi(c, -4, -22, 8, 5, 2, '#a5763f');
    arrondi(c, -4, -4, 8, 13, 2, '#fff7dc');
    c.fillStyle = 'rgba(255,255,255,.5)';
    c.fillRect(-6, -7, 2, 16);
  }

  const FORMES = { bit, fusible, telecarte, ticket, bouteille };
  function dessiner(c, nom, x, y, t, i = 0) {
    c.save();
    c.translate(x, y + Math.sin(t * 2.6 + i) * 4);
    c.scale(0.85 + Math.abs(Math.cos(t * 2.2 + i)) * 0.15, 1);
    FORMES[nom](c, i, t);
    c.restore();
  }
  return { dessiner, noms: Object.keys(FORMES) };
})();
