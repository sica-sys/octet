// 🌃 Le menu d'Octet : le quartier éteint. Un lieu fini reste allumé (jusqu'à ANNULATION dans l'Aventure), et 8 petites lampes comptent les morceaux d'Octet.
{
  const $ = (id) => document.getElementById(id),
    accueil = $('accueil'),
    lieux = [...document.querySelectorAll('.lieu')];

  function maj() {
    for (const l of lieux) {
      const n = Progres.etoiles(l.dataset.progres),
        fini = Progres.allume(l.dataset.progres) || Aventure.fini(+l.dataset.chapitre);
      l.classList.toggle('fini', fini);
      l.title = n ? `Meilleur score : ${n} étoile${n > 1 ? 's' : ''} sur 3` : '';
    }
    const f = Aventure.fragments();
    $('vers-aventure').textContent =
      f === 0 ? "Commencer l'aventure" : f === 8 ? "Revivre l'aventure" : "Continuer l'aventure";
    $('lampes').replaceChildren(
      ...Array.from({ length: 8 }, (_, i) => {
        const lampe = document.createElement('i');
        lampe.classList.toggle('allumee', i < f);
        return lampe;
      }),
      Object.assign(document.createElement('span'), { textContent: `${f} / 8 morceaux` }),
    );
  }
  maj();
  // on revient au menu : après un niveau de cette page, ou avec le bouton Précédent du navigateur
  new MutationObserver(() => accueil.hidden || maj()).observe(accueil, { attributeFilter: ['hidden'] });
  addEventListener('pageshow', maj);

  // les flèches : ← → de lieu en lieu, ↑ l'aventure, ↓ l'atelier
  addEventListener('keydown', (e) => {
    if (accueil.hidden) return;
    const pas = { ArrowLeft: -1, ArrowRight: 1 }[e.key],
      i = lieux.indexOf(document.activeElement);
    if (pas) lieux[i < 0 ? (pas > 0 ? 0 : lieux.length - 1) : (i + pas + lieux.length) % lieux.length].focus();
    else if (e.key === 'ArrowUp') $('vers-aventure').focus();
    else if (e.key === 'ArrowDown') accueil.querySelector('.atelier').focus();
    else return;
    e.preventDefault();
  });
}
