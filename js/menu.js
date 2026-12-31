// 🏠 Le menu d'Octet : Octet animé dans la carte de l'Atelier, et les étoiles de chaque monde.
{
  const $ = (id) => document.getElementById(id);

  // les étoiles gagnées (progres.js)
  document.querySelectorAll('[data-progres]').forEach((carte) => {
    const n = Progres.etoiles(carte.dataset.progres),
      e = carte.querySelector('.etoiles');
    if (e) {
      e.textContent = Progres.texte(n);
      e.title = `${n} étoile${n > 1 ? 's' : ''} sur 3`;
    }
  });

  // les fragments de l'Aventure
  $('fragments-menu').textContent = `${Aventure.fragments()} / 8 fragments`;

  // combien de jeux de l'Atelier sont déjà jouables
  const prets = Atelier.JEUX.filter((j) => j.lien).length;
  $('jeux-prets').textContent = `${prets} / ${Atelier.JEUX.length} jeux prêts`;

  // Octet content, animé, avec les couleurs du Minitel
  const cv = $('octet-menu'),
    c = cv.getContext('2d');
  const teinte = (h, f) =>
    [1, 3, 5]
      .map((i) => parseInt(h.slice(i, i + 2), 16))
      .map((x) => Math.round(x + ((f > 0 ? 255 : 0) - x) * Math.abs(f)));
  const [co, ec, ye, an] = OCTET.palettes.Minitel,
    t = teinte;
  const pal = [
    null,
    t(co, -0.8),
    t(co, 0.38),
    t(co, 0),
    t(co, -0.22),
    [255, 255, 255],
    t(ec, 0),
    t(ec, 0.14),
    t(ye, 0),
    [255, 255, 255],
    [255, 127, 159],
    t(an, 0),
    t(an, -0.28),
    [223, 230, 234],
    [139, 152, 165],
  ];
  const anim = OCTET.anims.content.images,
    total = anim.reduce((z, m) => z + m.ms, 0);
  let vue = -1;
  function tour(ms) {
    let q = ms % total,
      i = 0;
    while (q >= anim[i].ms) q -= anim[i++].ms;
    if (i !== vue && !$('accueil').hidden) {
      vue = i;
      c.clearRect(0, 0, 64, 64);
      [...anim[i].g].forEach((v, k) => {
        const r = pal[parseInt(v, 16)];
        if (r) {
          c.fillStyle = `rgb(${r})`;
          c.fillRect(63 - (k % 64), k >> 6, 1, 1);
        }
      });
    }
    requestAnimationFrame(tour);
  }
  requestAnimationFrame(tour);
}
