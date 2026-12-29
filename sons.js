// Musique fabriquée par le navigateur. Bruitages : vrais sons pixelfx (CC0, dossier sons/), sinon fabriqués ici.
const Sons = (() => {
  const DOSSIER = (typeof document !== 'undefined' && document.currentScript?.src || '').replace(/sons\.js.*$/, '') + 'sons/';
  const FICHIERS = ['saut', 'double', 'mur', 'dash', 'glisse', 'pose', 'craque', 'vise', 'choc', 'detruit', 'mort', 'disquette', 'borne', 'porte',
    'trouve', 'bit', 'alerte', 'monte', 'caisse', 'coince', 'touche', 'fracas', 'grand', 'grille', 'victoire', 'silence', 'fin', 'charge',
    // (26/12) ajoutés depuis la fiche de Sica (ennemis-sons-animations.md)
    'alarme', 'rayon', 'feu-artifice', 'explosion', 'klaxon', 'sursaut', 'creature', 'pot', 'meche', 'bourdon', 'pew', 'court', 'murmure', 'rugit',
    'frisson', 'boite-musique', 'feux', 'bouton', 'perdu', 'message', 'robot', 'vague', 'scan'];
  const VOLUME = { pose: .35, saut: .45, double: .45, mur: .45, glisse: .4, silence: .7, grand: .7, bouton: .3, bourdon: .35, murmure: .5, vague: .35, 'boite-musique': .5 }, fichiers = {};
  function charger() { if (typeof Audio === 'undefined') return; for (const n of FICHIERS) { fichiers[n] = new Audio(DOSSIER + n + '.ogg'); fichiers[n].preload = 'auto'; } }
  function vrai(n) {                                                        // joue le vrai son ; faux s'il n'existe pas ou n'a pas pu se charger
    const f = fichiers[n]; if (!f || f.error) return false;
    const c = f.cloneNode(); c.volume = (VOLUME[n] ?? .6) * (muet ? 0 : 1); c.play().catch(() => {}); return true;
  }
  let a, sortie, musique, bruit, muet = (() => { try { return localStorage.getItem('octet-muet') === '1'; } catch (_) { return false; } })(), prochain = 0, pasM = 0, danger = false, horloge, accords;
  function demarrer() {
    if (a) { a.resume(); return; }
    charger();
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    a = new C(); sortie = a.createGain(); sortie.gain.value = muet ? 0 : .5; sortie.connect(a.destination);
    musique = a.createGain(); musique.gain.value = .32; musique.connect(sortie);
    bruit = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    prochain = a.currentTime + .1; horloge = setInterval(sequence, 60);
  }
  function note(f1, f2, duree, type, vol, quand = a.currentTime, vers = sortie) {
    const o = a.createOscillator(), g = a.createGain(); o.type = type;
    o.frequency.setValueAtTime(f1, quand); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), quand + duree);
    g.gain.setValueAtTime(vol, quand); g.gain.exponentialRampToValueAtTime(.0001, quand + duree); o.connect(g).connect(vers); o.start(quand); o.stop(quand + duree + .02);
  }
  function souffle(duree, freq, vol, quand = a.currentTime, vers = sortie, type = 'bandpass') {
    const b = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); b.buffer = bruit; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, quand); g.gain.exponentialRampToValueAtTime(.0001, quand + duree); b.connect(f).connect(g).connect(vers); b.start(quand, Math.random() * .5); b.stop(quand + duree);
  }
  const hz = n => 440 * 2 ** ((n - 69) / 12),
    AIRS = { // une suite d'accords par monde ; la rue a un air espagnol
      defaut: [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]],
      rue: [[45, 57, 60, 64], [43, 55, 59, 62], [41, 53, 57, 60], [40, 52, 56, 59]],
    };
  accords = AIRS.defaut;
  function sequence() {
    if (a.state !== 'running') return;
    if (prochain < a.currentTime - .5) prochain = a.currentTime + .05;
    const D = 60 / (danger ? 152 : 122) / 4;
    while (prochain < a.currentTime + .18) {
      const k = pasM % 16, ac = accords[Math.floor(pasM / 16) % 4], q = prochain;
      if (k % 4 === 0) note(150, 42, .16, 'sine', .9, q, musique);
      if (k % 8 === 4) souffle(.13, 1900, .5, q, musique);
      if (k % 2) souffle(.04, 7500, .22, q, musique, 'highpass');
      if (k % 4 !== 1) note(hz(ac[0] - (k % 8 === 6 ? 0 : 12)), hz(ac[0] - 12), D * 1.6, 'sawtooth', .24, q, musique);
      if (danger || Math.floor(pasM / 64) % 2 || k % 4 === 2) { const n = hz(ac[1 + (pasM * 5 % 3)] + (k % 8 > 4 ? 12 : 0)); note(n, n, D * 1.5, 'square', .1, q, musique); }
      pasM++; prochain += D;
    }
  }
  const effets = {
    saut: () => note(260, 560, .13, 'square', .16), double: () => { note(380, 840, .14, 'square', .16); note(760, 1300, .1, 'triangle', .14); },
    mur: () => note(320, 620, .12, 'square', .16), dash: () => { souffle(.22, 1700, .6); note(700, 160, .18, 'sawtooth', .16); }, glisse: () => souffle(.35, 800, .4),
    pose: () => note(130, 55, .08, 'sine', .4), craque: () => souffle(.25, 420, .6), vise: () => note(900, 1300, .18, 'square', .1), choc: () => { note(110, 40, .16, 'sine', .6); souffle(.12, 600, .5); },
    detruit: () => { souffle(.25, 950, .8); note(520, 70, .25, 'sawtooth', .22); }, mort: () => { note(520, 45, .5, 'sawtooth', .3); souffle(.35, 700, .6); },
    disquette: () => [76, 81, 88].forEach((n, i) => note(hz(n), hz(n), .2, 'triangle', .3, a.currentTime + i * .06)),
    borne: () => [64, 71].forEach((n, i) => note(hz(n), hz(n), .25, 'triangle', .28, a.currentTime + i * .09)),
    porte: () => [57, 64, 69, 76, 81].forEach((n, i) => note(hz(n), hz(n), .3, 'square', .13, a.currentTime + i * .08)),
    trouve: () => [60, 67, 72, 79, 84].forEach((n, i) => note(hz(n), hz(n), .28, 'square', .13, a.currentTime + i * .07)),
    bit: () => { note(140, 900, .09, 'square', .2); note(900, 120, .16, 'sawtooth', .14, a.currentTime + .08); },
    alerte: () => { note(170, 95, .5, 'sawtooth', .3); note(1250, 1250, .1, 'square', .1); note(1250, 1250, .1, 'square', .1, a.currentTime + .18); },
    monte: () => note(240, 480, .12, 'triangle', .35), caisse: () => souffle(.16, 700, .7), charge: () => { note(80, 45, .35, 'sawtooth', .4); souffle(.3, 400, .5); },
    coince: () => { note(95, 38, .22, 'sine', .8); souffle(.16, 1200, .7); }, touche: () => { souffle(.25, 950, .8); note(420, 60, .35, 'sawtooth', .28); },
    horde: () => { note(70, 35, 1.3, 'sawtooth', .6); souffle(1.4, 180, .9); }, fracas: () => { souffle(.7, 500, 1); note(110, 28, .6, 'sine', .9); }, grand: () => { note(120, 58, 1, 'sawtooth', .5); note(90, 45, 1.1, 'square', .2); },
    grille: () => souffle(.3, 3800, .6), victoire: () => { souffle(.5, 600, .9); [57, 64, 69, 73, 76, 81].forEach((n, i) => note(hz(n), hz(n), .4, 'square', .14, a.currentTime + .15 + i * .1)); },
    silence: () => { note(90, 35, 1.4, 'sawtooth', .6); souffle(1.2, 300, .7); }, fin: () => [69, 73, 76, 81, 85, 88].forEach((n, i) => note(hz(n), hz(n), .5, 'triangle', .28, a.currentTime + i * .11)),
  };
  // (25/12, Sica) le bouton son toujours visible, en bas à droite : 🔊 / 🔇, retenu d'une page à l'autre
  let bouton;
  function majBouton() { if (!bouton) return; bouton.textContent = muet ? '🔇 Son coupé' : '🔊 Son'; bouton.setAttribute('aria-pressed', String(muet)); bouton.classList.toggle('coupe', muet); }
  function basculer() {
    muet = !muet; try { localStorage.setItem('octet-muet', muet ? '1' : '0'); } catch (_) {}
    if (a) sortie.gain.value = muet ? 0 : .5;
    if (!muet && typeof Audio !== 'undefined') { const t = new Audio(DOSSIER + 'trouve.ogg'); t.volume = .5; t.play().catch(() => {}); }   // on entend tout de suite que le son revient
    majBouton(); return muet;
  }
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = DOSSIER.replace(/sons\/$/, 'sons.css'); document.head.append(css);
    bouton = document.createElement('button'); bouton.type = 'button'; bouton.className = 'bouton-son'; bouton.title = 'Couper ou remettre le son (touche M)';
    bouton.onclick = () => { basculer(); bouton.blur(); };   // blur : Espace ne doit pas rappuyer le bouton pendant le jeu
    majBouton(); document.body.append(bouton);
  });
  // (26/12, fiche de Sica) un petit « clic » sur tous les boutons de l'interface (sauf le bouton son lui-même)
  if (typeof document !== 'undefined') document.addEventListener('click', ev => {
    const b = ev.target.closest?.('button, .bouton, a.carte, [role=button]'); if (!b || b.classList.contains('bouton-son')) return;
    if (!fichiers.bouton) charger(); vrai('bouton');
  }, true);
  return {
    demarrer, jouer: n => { if (!a) return; if (!vrai(n) && effets[n]) effets[n](); }, danger: d => { danger = d; }, monde: m => { accords = AIRS[m] || AIRS.defaut; },
    muet: basculer, estMuet: () => muet, pause: p => { if (a) p ? a.suspend() : a.resume(); },
  };
})();
if (typeof self !== "undefined") self.Sons = Sons;     // les mini-jeux appellent window.Sons (une constante seule ne s'y accroche pas)
