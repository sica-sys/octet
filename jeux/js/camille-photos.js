// 📷 Les 8 photos de Camille, dessinées par le code (utilisées par camille.html et tquest.html).
const Photos = (() => {
  // un petit tirage noir et blanc : quelques formes selon le sujet, du grain et des rayures
  function tirage(cv, i) {
    const c = cv.getContext('2d'),
      W = (cv.width = 240),
      H = (cv.height = 180);
    let g = 11 + i * 7;
    const r = () => (g = (g * 16807) % 2147483647) / 2147483647;
    const gris = (v) => `rgb(${v},${v},${v})`;
    c.fillStyle = gris(150 + i * 6);
    c.fillRect(0, 0, W, H);
    const formes = [
      () => {
        c.fillStyle = gris(60);
        c.fillRect(70, 50, 100, 80);
        c.fillStyle = gris(200);
        c.fillRect(82, 60, 76, 50);
        c.fillStyle = gris(90);
        c.fillRect(60, 130, 120, 20);
      }, // le Minitel
      () => {
        c.fillStyle = gris(110);
        c.fillRect(0, 120, W, 60);
        c.fillStyle = gris(70);
        c.fillRect(40, 70, 50, 50);
        c.fillStyle = gris(220);
        c.beginPath();
        c.arc(170, 50, 18, 0, 7);
        c.fill();
      }, // la cuisine
      () => {
        c.fillStyle = gris(235);
        c.fillRect(40, 30, 160, 120);
        c.strokeStyle = gris(40);
        c.lineWidth = 3;
        c.strokeRect(95, 60, 50, 46);
        c.beginPath();
        c.moveTo(120, 60);
        c.lineTo(120, 44);
        c.stroke();
      }, // premier dessin d'Octet
      () => {
        c.fillStyle = gris(90);
        for (let k = 0; k < 4; k++) c.fillRect(10 + k * 60, 40 + (k % 2) * 20, 50, 140);
        c.fillStyle = gris(200);
        c.fillRect(0, 160, W, 20);
      }, // rue de l'école
      () => {
        c.fillStyle = gris(60);
        c.fillRect(0, 0, W, 40);
        c.fillStyle = gris(210);
        c.fillRect(60, 60, 120, 28);
        c.fillStyle = gris(80);
        c.fillRect(0, 130, W, 12);
      }, // station Port 3615
      () => {
        c.fillStyle = gris(100);
        c.fillRect(0, 110, W, 70);
        c.fillStyle = gris(60);
        c.beginPath();
        c.arc(120, 140, 80, Math.PI, 0);
        c.fill();
        c.fillStyle = gris(200);
        c.beginPath();
        c.arc(190, 40, 14, 0, 7);
        c.fill();
      }, // bord de Seine
      () => {
        c.fillStyle = gris(70);
        c.fillRect(20, 30, 200, 120);
        c.fillStyle = gris(200);
        for (let x = 0; x < 8; x++) for (let y = 0; y < 4; y++) c.fillRect(34 + x * 24, 44 + y * 26, 6, 6);
      }, // le central PTT
      () => {
        c.fillStyle = gris(30);
        c.fillRect(0, 0, W, H);
        c.fillStyle = gris(230);
        c.font = 'bold 28px monospace';
        c.textAlign = 'center';
        c.fillText('23:40', W / 2, 100);
      }, // 14 nov. 23 h 40
    ];
    formes[i]();
    for (let k = 0; k < 900; k++) {
      c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.15)';
      c.fillRect(r() * W, r() * H, 1, 1);
    } // le grain
    c.strokeStyle = 'rgba(255,255,255,.25)';
    c.beginPath();
    c.moveTo(r() * W, 0);
    c.lineTo(r() * W, H);
    c.stroke(); // une rayure
  }
  return { tirage };
})();
