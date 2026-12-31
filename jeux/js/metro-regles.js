// Monde 4, le plan de métro : les règles seules (testables avec Node). Octet roule sur les lignes ;
// les touches A Z E basculent trois aiguillages ; deux rames qui se touchent sont arrêtées pour de bon… un moment.
const Metro = (() => {
  const TAU = Math.PI * 2,
    NIV = typeof NiveauxMetro !== 'undefined' ? NiveauxMetro : require('./metro-niveaux.js');
  let N,
    E,
    AIG,
    LIGNES,
    DEPART,
    SORTIE,
    DEPOT,
    BUT,
    DISQ,
    NV,
    numero = -1;
  // Construit le plan d'un niveau : stations, voies et aiguillages
  function charger(k) {
    if (k === numero) return;
    numero = k;
    NV = NIV[k];
    N = [];
    E = [];
    AIG = {};
    for (let r = 0; r < NV.R; r++)
      for (let c = 0; c < NV.C; c++) {
        const [x, y] = NV.pos(r, c);
        N.push({ x, y, nom: NV.noms[r * NV.C + c] || '', v: [] });
      }
    LIGNES = NV.lignes;
    for (const [coul, l] of LIGNES)
      for (let k = 1; k < l.length; k++) {
        const a = l[k - 1],
          b = l[k];
        E.push({ a, b, coul });
        N[a].v.push(b);
        N[b].v.push(a);
      }
    for (const k in NV.aig) {
      const [n, tronc, b0, b1] = NV.aig[k];
      AIG[k] = { n, tronc, br: [b0, b1] };
    }
    DEPART = NV.depart[0];
    SORTIE = NV.sortie;
    DEPOT = NV.depot[0];
    DISQ = NV.disq;
    BUT = DISQ.length;
  }
  charger(0);
  const long = (a, b) => Math.hypot(N[b].x - N[a].x, N[b].y - N[a].y),
    dir = (a, b) => {
      const l = long(a, b);
      return [(N[b].x - N[a].x) / l, (N[b].y - N[a].y) / l];
    };
  const place = (a, b, d) => {
    const l = long(a, b),
      f = Math.max(0, Math.min(1, d / l));
    return [N[a].x + (N[b].x - N[a].x) * f, N[a].y + (N[b].y - N[a].y) * f];
  };
  const FLECHES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

  // Heure de pointe (bonus de l'Atelier, validé par Sica le 24/12) : pas de disquettes, tenir 60 s ;
  // 2 rames au départ, puis une de plus toutes les 10 s (7 au plus), un peu plus rapides à chaque fois.
  const POINTE = { duree: 60, toutes: 10, max: 7, niveau: 1 };
  function creer(niveau = 0, hasard = Math.random, pointe = false) {
    if (pointe) niveau = POINTE.niveau;
    charger(niveau);
    const s = {
      niveau,
      pointe,
      t: 0,
      vies: 3,
      choc: 3, // 3 s de protection au départ, le temps de regarder le plan
      o: { a: DEPART, b: NV.depart[1], d: 0, bouge: false },
      envie: null,
      aig: Object.fromEntries(Object.keys(AIG).map((k) => [k, 0])),
      rames: [],
      attente: [],
      renfort: 22,
      arretees: 0,
      pris: 0,
      fin: null,
      ev: [],
      hasard,
      disq: DISQ.map(([a, b]) => {
        const [x, y] = b === undefined ? [N[a].x, N[a].y] : place(a, b, long(a, b) / 2);
        return { x, y, pris: false };
      }),
    };
    if (pointe) {
      s.disq = [];
      s.renfort = POINTE.toutes;
    }
    for (const [a, b] of pointe ? NV.rames.slice(0, 2) : NV.rames) rame(s, a, b);
    return s;
  }
  function rame(s, a, b) {
    const r = { a, b, d: 0, trace: [], ne: s.t };
    const [x, y] = place(a, b, 0),
      [ux, uy] = dir(a, b);
    for (let k = 40; k >= 0; k--) r.trace.push([x - ux * k * 2.5, y - uy * k * 2.5]);
    s.rames.push(r);
    return r;
  }
  // Une rame choisit sa route : l'aiguillage d'abord, sinon tout droit, sinon elle tourne à droite
  function suivante(s, de, n) {
    for (const k in AIG) {
      const g = AIG[k];
      if (g.n !== n) continue;
      if (de === g.tronc) return g.br[s.aig[k]];
      if (g.br.includes(de)) return g.tronc;
    }
    const [dx, dy] = dir(de, n),
      l = N[n].v.filter((m) => m !== de);
    if (!l.length) return de;
    const p = (d) =>
      l.find((m) => {
        const [x, y] = dir(n, m);
        return x * d[0] + y * d[1] > 0.9;
      });
    return p([dx, dy]) ?? p([-dy, dx]) ?? l[0];
  }
  // Les voitures d'une rame : la tête, puis deux voitures derrière, prises le long du chemin parcouru
  function voitures(r) {
    const l = [r.trace.at(-1)];
    let d = 0,
      i = r.trace.length - 1;
    for (const but of [34, 68]) {
      while (i > 0 && d < but) {
        d += Math.hypot(r.trace[i][0] - r.trace[i - 1][0], r.trace[i][1] - r.trace[i - 1][1]);
        i--;
      }
      l.push(r.trace[i]);
    }
    return l;
  }
  const vitesse = (s) => NV.vitesse + Math.min(50, s.t * 0.5) + (s.pointe ? 40 + Math.min(50, s.t * 0.9) : 0); // heure de pointe bien plus rapide (24/12)

  function deplacer(s, dt, d) {
    const o = s.o;
    o.bouge = false;
    if (!d) return;
    let reste = 175 * dt;
    for (let z = 0; z < 4 && reste > 0; z++) {
      const L = long(o.a, o.b),
        [ux, uy] = dir(o.a, o.b),
        p = d[0] * ux + d[1] * uy;
      if (p < -0.5) {
        [o.a, o.b] = [o.b, o.a];
        o.d = L - o.d;
        continue;
      }
      if (p < 0.5) {
        // flèche de côté : on tourne si on est sur une station, sinon on continue jusqu'à la prochaine
        const n = o.d <= 14 ? o.a : o.d >= L - 14 ? o.b : -1; // un peu de marge : on peut tourner un poil trop tard ou trop tôt if (n >= 0) { const m = N[n].v.find(m => { const [x, y] = dir(n, m); return x * d[0] + y * d[1] > .5; }); if (m !== undefined) { o.a = n; o.b = m; o.d = 0; continue; } if (n === o.b) return; }
      }
      const av = o.d;
      o.d = Math.min(L, o.d + reste);
      reste -= o.d - av;
      o.bouge = o.d > av;
      if (o.d >= L) {
        const m = N[o.b].v.find((m) => {
          const [x, y] = dir(o.b, m);
          return x * d[0] + y * d[1] > 0.5;
        });
        if (m === undefined) return;
        o.a = o.b;
        o.b = m;
        o.d = 0;
      }
    }
  }
  function pas(s, tenues, dt) {
    if (s.fin) return;
    s.t += dt;
    s.choc = Math.max(0, s.choc - dt);
    const d =
      FLECHES[s.envie] && tenues[s.envie]
        ? FLECHES[s.envie]
        : FLECHES[Object.keys(FLECHES).find((k) => tenues[k])];
    deplacer(s, dt, d);
    const [ox, oy] = position(s);
    for (const r of s.rames) {
      r.d += vitesse(s) * dt;
      let L;
      while (r.d >= (L = long(r.a, r.b))) {
        r.d -= L;
        const n = suivante(s, r.a, r.b);
        r.a = r.b;
        r.b = n;
      }
      r.trace.push(place(r.a, r.b, r.d));
      if (r.trace.length > 90) r.trace.shift();
    }
    // Deux rames se touchent : les deux sont arrêtées
    const casse = new Set(),
      v = s.rames.map(voitures);
    for (let i = 0; i < s.rames.length; i++)
      for (let j = i + 1; j < s.rames.length; j++) {
        if (s.t - s.rames[i].ne < 1.5 || s.t - s.rames[j].ne < 1.5) continue;
        const [hi, hj] = [v[i][0], v[j][0]];
        // (26/12, fiche de Sica) un coup de klaxon juste avant que deux rames se percutent (une fois par rame toutes les 3 s)
        if (Math.hypot(hi[0] - hj[0], hi[1] - hj[1]) < 70 && !(s.t - (s.rames[i].klaxon || -9) < 3)) {
          s.rames[i].klaxon = s.rames[j].klaxon = s.t;
          s.ev.push(['klaxon']);
        }
        if (
          v[j].some((p) => Math.hypot(p[0] - hi[0], p[1] - hi[1]) < 28) ||
          v[i].some((p) => Math.hypot(p[0] - hj[0], p[1] - hj[1]) < 28)
        ) {
          casse.add(i);
          casse.add(j);
          s.ev.push(['crash', (hi[0] + hj[0]) / 2, (hi[1] + hj[1]) / 2]);
        }
      }
    if (casse.size) {
      s.rames = s.rames.filter((_, i) => !casse.has(i));
      s.arretees += casse.size;
      for (const _ of casse) s.attente.push(s.t + (s.pointe ? 3 : 5));
      s.renfort = Math.min(s.renfort, s.t + 12);
    } // (24/12, Sica : trop facile) les rames arrêtées reviennent vite, et une rame de renfort arrive bientôt
    // Renforts et retours au dépôt, seulement si la voie est libre
    if (s.t > s.renfort && s.rames.length + s.attente.length < (s.pointe ? POINTE.max : NV.max)) {
      s.attente.push(s.t);
      s.renfort = s.t + (s.pointe ? POINTE.toutes : 20);
    }
    const libre = [N[DEPOT].x, N[DEPOT].y],
      loin = (p) => Math.hypot(p[0] - libre[0], p[1] - libre[1]) > 230;
    const k = s.attente.findIndex((t) => t <= s.t);
    if (k >= 0 && loin([ox, oy]) && s.rames.every((r) => voitures(r).every(loin))) {
      s.attente.splice(k, 1);
      rame(s, DEPOT, NV.depot[1]);
      s.ev.push(['depart']);
    }
    for (const q of s.disq)
      if (!q.pris && Math.hypot(q.x - ox, q.y - oy) < 30) {
        q.pris = true;
        s.pris++;
        s.ev.push(['disquette', q.x, q.y]);
        if (s.pris === BUT) s.ev.push(['ouvert']);
      }
    if (s.choc <= 0 && s.rames.some((r) => voitures(r).some((p) => Math.hypot(p[0] - ox, p[1] - oy) < 21))) {
      s.vies--;
      s.choc = 2.4;
      s.ev.push(['touche', ox, oy]);
      Object.assign(s.o, { a: DEPART, b: NV.depart[1], d: 0 });
      if (!s.vies) {
        s.fin = 'perdu';
        s.ev.push(['fin']);
      }
    }
    if (s.pointe && s.t >= POINTE.duree && !s.fin) {
      s.fin = 'gagne';
      s.ev.push(['fin']);
      return;
    }
    if (!s.pointe && s.pris === BUT && Math.hypot(N[SORTIE].x - ox, N[SORTIE].y - oy) < 18) {
      s.fin = 'gagne';
      s.ev.push(['fin']);
    }
  }
  const position = (s) => place(s.o.a, s.o.b, s.o.d);
  function basculer(s, k) {
    if (!(k in AIG) || s.fin) return false;
    s.aig[k] ^= 1;
    s.ev.push(['aiguillage', k]);
    return true;
  }
  return {
    get N() {
      return N;
    },
    get E() {
      return E;
    },
    get AIG() {
      return AIG;
    },
    get LIGNES() {
      return LIGNES;
    },
    get DEPART() {
      return DEPART;
    },
    get SORTIE() {
      return SORTIE;
    },
    get DEPOT() {
      return DEPOT;
    },
    get BUT() {
      return BUT;
    },
    get NV() {
      return NV;
    },
    NIVEAUX: NIV,
    POINTE,
    charger,
    FLECHES,
    creer,
    pas,
    basculer,
    position,
    voitures,
    place,
    long,
    dir,
    suivante,
  };
})();
if (typeof module !== 'undefined') module.exports = Metro;
