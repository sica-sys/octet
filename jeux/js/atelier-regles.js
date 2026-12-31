// 🧩 L'Atelier d'Octet : les RÈGLES seules (les 4 colonnes, les 10 jeux, et qui se grise). Testé par tests/atelier.test.js.
// Reprend la maquette validée par Sica le 21/12/2026 : https://claude.ai/artifact/TBX27xdpgnheFWkF7e19rK
const Atelier = (() => {
  const COLONNES = [
    {
      cle: 'decor',
      titre: 'Décor',
      question: 'Où se passe le jeu ?',
      options: [
        ['circuits', 'Circuits', 'la Prise'],
        ['immeuble', 'Immeuble 1984', 'vu en coupe'],
        ['rue', 'Rue de Paris', 'pavés, cafés'],
        ['metro', 'Métro', 'lignes et quais'],
        ['seine', 'La Seine', 'sous les ponts'],
      ],
    },
    {
      cle: 'style',
      titre: 'Style de jeu',
      question: 'Comment joue-t-on ?',
      options: [
        ['plateforme', 'Plateforme', 'courir, sauter'],
        ['grappin', 'Grappin', 'se balancer'],
        ['course', 'Course', "ça ne s'arrête pas"],
        ['dessus', 'Vue du dessus', 'plan, aiguillages'],
        ['enigme', 'Énigme', 'réfléchir'],
        ['nage', 'Nage', "sous l'eau"],
      ],
    },
    {
      cle: 'ennemi',
      titre: 'Ennemis',
      question: 'Qui gêne Octet ?',
      options: [
        ['foreuses', 'Foreuses', 'circuits'],
        ['bugs', 'Araignées-bugs', 'sur les fils'],
        ['aspirateur', 'Aspirateur', 'immeuble'],
        ['taureaux', 'Taureaux', 'rue'],
        ['pietons', 'Piétons', 'au téléphone'],
        ['rames', 'Rames folles', 'métro'],
        ['meduses', 'Méduses', 'Seine'],
      ],
    },
    {
      cle: 'but',
      titre: 'But',
      question: 'Que faut-il faire ?',
      options: [
        ['disquettes', 'Ramasser', 'les objets'],
        ['bout', 'Arriver au bout', 'sans tomber'],
        ['lumiere', 'Rallumer', 'toutes les lampes'],
        ['survivre', 'Survivre', '60 secondes'],
      ],
    },
  ];

  // les 10 jeux (validés par Sica le 21/12) : les 7 premiers chapitres de l'Aventure + 3 bonus.
  // décor, style, ennemis, but, nom, phrase, lien (vide = pas encore construit), chapitre de l'Aventure (0 = bonus)
  // Le chapitre 8, le Silence, reste seulement dans l'Aventure (la surprise de la fin).
  const JEUX = [
    [
      'circuits',
      'plateforme',
      'foreuses',
      'disquettes',
      'La Prise',
      'Saute de puce en puce et ramasse les disquettes avant que les foreuses ne percent le sol.',
      '../index.html#chapitre1',
      1,
    ],
    [
      'immeuble',
      'enigme',
      'aspirateur',
      'lumiere',
      'Les disjoncteurs',
      "Rallume chaque étage avec les 3 bits du tableau électrique, sans réveiller l'aspirateur.",
      'disjoncteurs.html',
      2,
    ],
    [
      'immeuble',
      'grappin',
      'bugs',
      'bout',
      'Par les toits',
      "Balance-toi de prise en prise dans la cage d'escalier, les araignées-bugs grignotent le fil.",
      'grappin.html#jouer2',
      3,
    ],
    [
      'rue',
      'course',
      'taureaux',
      'bout',
      'La rue aux taureaux',
      "Les taureaux foncent : saute les terrasses jusqu'au bout de la rue.",
      '../index.html#rue',
      4,
    ],
    [
      'metro',
      'dessus',
      'rames',
      'bout',
      'Le plan du métro',
      'Guide les rames sur le plan avec les aiguillages.',
      'metro.html',
      5,
    ],
    [
      'seine',
      'nage',
      'meduses',
      'bout',
      'La traversée',
      "Nage d'un pont à l'autre entre les méduses et repêche les bouteilles.",
      'traversee.html',
      6,
    ],
    [
      'circuits',
      'enigme',
      'bugs',
      'lumiere',
      'Le grand tableau',
      "Rebranche les appels de la nuit sur le standard géant, avec l'annuaire.",
      'tableau.html',
      7,
    ],
    [
      'circuits',
      'grappin',
      'foreuses',
      'bout',
      'Les circuits suspendus',
      'Bonus : traverse les circuits accroché à ta prise, de bit en bit.',
      'grappin.html#jouer1',
      0,
    ],
    [
      'metro',
      'grappin',
      'pietons',
      'bout',
      'Le métro suspendu',
      'Bonus : file sous la caténaire, évite les piétons au téléphone et les araignées gardiennes.',
      'grappin.html#jouer3',
      0,
    ],
    [
      'metro',
      'dessus',
      'rames',
      'survivre',
      'Heure de pointe',
      'Bonus : une rame de plus toutes les 10 secondes. Tiens 60 secondes sans te faire rattraper.',
      'metro.html#pointe',
      0,
    ],
  ].map(([decor, style, ennemi, but, nom, phrase, lien, chapitre], i) => ({
    decor,
    style,
    ennemi,
    but,
    nom,
    phrase,
    lien,
    chapitre,
    n: i + 1,
  }));

  // les pouvoirs déjà jouables à part (il se joue dans plusieurs décors)
  const POUVOIRS = [
    {
      nom: 'La prise-grappin',
      phrase: 'Se balancer de prise en prise · 3 niveaux : circuits, immeuble, métro.',
      lien: 'grappin.html',
    },
    { nom: "L'aimant", phrase: "Se coller au métal sous l'eau · la Seine.", lien: 'traversee.html' },
  ];

  const cles = COLONNES.map((c) => c.cle);
  // les jeux encore possibles avec les choix faits
  const restants = (choix) => JEUX.filter((j) => cles.every((k) => !choix[k] || j[k] === choix[k]));
  // une option est grisée si, en la choisissant (à la place du choix de sa colonne), il ne reste plus aucun jeu
  const possible = (choix, cle, id) => restants({ ...choix, [cle]: id }).length > 0;
  // le jeu trouvé seulement quand les 4 pièces sont branchées (même s'il n'en reste qu'un avant)
  const complet = (choix) => cles.every((k) => choix[k]);
  const trouve = (choix) => {
    const r = restants(choix);
    return complet(choix) && r.length === 1 ? r[0] : null;
  };
  // quand il ne reste qu'un jeu mais qu'il manque des pièces : celles qu'il faut encore brancher
  const manque = (choix) => {
    const r = restants(choix);
    return r.length === 1 ? cles.filter((k) => !choix[k]).map((k) => [k, r[0][k]]) : [];
  };

  // (24/12, Sica) dès la 1re pièce : dans les colonnes encore vides, les pièces qui vont avec les choix déjà faits (elles clignotent en jaune)
  const suggestions = (choix) => {
    const n = cles.filter((k) => choix[k]).length,
      r = restants(choix);
    if (!n || n === 4) return [];
    const v = new Set();
    for (const j of r) for (const k of cles) if (!choix[k]) v.add(k + '|' + j[k]);
    return [...v].map((x) => x.split('|'));
  };
  return { COLONNES, JEUX, POUVOIRS, restants, possible, trouve, manque, suggestions };
})();
if (typeof module !== 'undefined') module.exports = Atelier;
