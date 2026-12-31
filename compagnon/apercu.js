{
  const $ = (id) => document.getElementById(id),
    { anims, palettes } = OCTET;
  const noms = {
    repos: 'Repos',
    regarde: 'Regarde',
    marche: 'Marche',
    content: 'Content',
    dort: 'Dort',
    branche: 'Se branche',
    examine: 'Examine le PC',
    ok: 'Tout va bien',
    alerte: 'Problème',
  };
  const phrases = {
    repos: 'Clique sur moi !',
    regarde: "Il y a quelqu'un ?",
    marche: 'Je me promène.',
    content: 'Hihi !',
    dort: 'Zzz…',
    branche: 'Bzzt ! Branché.',
    examine: 'Je regarde ton PC…',
    ok: 'Tout va bien !',
    alerte: 'Viens voir, il y a un souci.',
  };
  let couleurs = [...palettes.Minitel],
    choisie = 'Minitel',
    pal;
  const teinte = (h, f) =>
    [1, 3, 5].map((i) => {
      const v = parseInt(h.slice(i, i + 2), 16);
      return Math.round(v + ((f > 0 ? 255 : 0) - v) * Math.abs(f));
    });
  const recolorer = () => {
    const [c, e, y, a] = couleurs,
      t = teinte;
    pal = [
      null,
      t(c, -0.8),
      t(c, 0.38),
      t(c, 0),
      t(c, -0.22),
      [255, 255, 255],
      t(e, 0),
      t(e, 0.14),
      t(y, 0),
      [255, 255, 255],
      [255, 127, 159],
      t(a, 0),
      t(a, -0.28),
      [223, 230, 234],
      [139, 152, 165],
    ];
  };
  const grilles = new Map();
  const peindre = (cv, g, miroir) => {
    if (!grilles.has(g))
      grilles.set(
        g,
        Uint8Array.from(g, (c) => parseInt(c, 16)),
      );
    const c = cv.getContext('2d'),
      im = c.createImageData(64, 64),
      z = grilles.get(g);
    for (let i = 0; i < 4096; i++) {
      const r = pal[z[miroir ? i - (i % 64) + 63 - (i % 64) : i]];
      if (r) {
        im.data.set(r, i * 4);
        im.data[i * 4 + 3] = 255;
      }
    }
    c.putImageData(im, 0, 0);
  };
  class Acteur {
    constructor(cv) {
      this.cv = cv;
      this.jouer('repos');
    }
    jouer(n, suite = 'repos') {
      this.nom = n;
      this.suite = suite;
      this.i = 0;
      this.t = 0;
    }
    pas(dt) {
      const a = anims[this.nom];
      this.t += dt;
      while (this.t > a.images[this.i].ms) {
        this.t -= a.images[this.i].ms;
        if (++this.i >= a.images.length) {
          if (!a.boucle) {
            this.jouer(this.suite);
            return;
          }
          this.i = 0;
        }
      }
    }
    dessiner(m) {
      peindre(this.cv, anims[this.nom].images[this.i].g, m);
    }
  }
  const grand = new Acteur($('grand')),
    petit = new Acteur($('petit'));
  let voulu = 'repos',
    cligne = 3000,
    x = 40,
    sens = 1,
    reste = 4000,
    retour = 0;
  const choisir = (n) => {
    voulu = n;
    grand.jouer(n, n === 'regarde' ? 'repos' : n);
    $('bulle').textContent = phrases[n];
    for (const b of $('actions').children) b.setAttribute('aria-pressed', b.dataset.n === n);
  };
  for (const n in noms) {
    const b = document.createElement('button');
    b.textContent = noms[n];
    b.dataset.n = n;
    b.onclick = () => {
      retour = 0;
      choisir(n);
    };
    $('actions').append(b);
  }
  const maj = () => {
    recolorer();
    couleurs.forEach((c, i) => {
      $('c' + i).value = c;
    });
    for (const b of $('palettes').children) b.setAttribute('aria-pressed', b.dataset.n === choisie);
    try {
      localStorage.octet = JSON.stringify([choisie, couleurs]);
    } catch {}
  };
  for (const n in palettes) {
    const b = document.createElement('button'),
      i = document.createElement('i');
    b.dataset.n = n;
    i.style.background = palettes[n][1];
    i.style.borderColor = palettes[n][0];
    b.append(i, n);
    b.onclick = () => {
      choisie = n;
      couleurs = [...palettes[n]];
      maj();
    };
    $('palettes').append(b);
  }
  couleurs.forEach((_, i) => {
    $('c' + i).oninput = (e) => {
      couleurs[i] = e.target.value;
      choisie = '';
      maj();
    };
  });
  try {
    const s = JSON.parse(localStorage.octet);
    if (s?.[1]?.length === 4) [choisie, couleurs] = s;
  } catch {}
  $('grand').onclick = () => {
    choisir('content');
    retour = 1600;
  };
  $('petit').onclick = () => {
    petit.jouer('content');
    reste = 1600;
  };
  maj();
  choisir('repos');
  grand.dessiner();
  petit.dessiner();
  let avant = performance.now();
  const boucle = (m) => {
    const dt = Math.min(100, m - avant);
    avant = m;
    if (retour > 0 && (retour -= dt) <= 0) choisir('repos');
    if (voulu === 'repos' && (cligne -= dt) < 0 && grand.nom === 'repos') {
      cligne = 2500 + Math.random() * 3500;
      grand.jouer('cligne');
    }
    if ((reste -= dt) < 0) {
      const n = ['marche', 'marche', 'repos', 'regarde', 'dort', 'examine'][(Math.random() * 6) | 0];
      petit.jouer(n);
      reste = n === 'marche' ? 5000 : 3000;
      if (n === 'marche' && Math.random() < 0.4) sens = -sens;
    }
    if (petit.nom === 'marche') {
      const max = innerWidth - 128;
      x += sens * dt * 0.07;
      if (x < 0 || x > max) {
        x = Math.max(0, Math.min(max, x));
        sens = -sens;
      }
      $('petit').style.transform = `translateX(${Math.round(x)}px)`;
    }
    grand.pas(dt);
    petit.pas(dt);
    grand.dessiner();
    petit.dessiner(petit.nom === 'marche' && sens > 0);
    requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
