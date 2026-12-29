// Comment savoir qu'une mission est réussie : titre de la mission → vérification (mêmes règles que terminal/missions.py).
const REUSSI = {
  // chapitre 1
  'Où suis-je ?': m => m.aTape('pwd'),
  'Regarde autour': m => m.aTape('ls'),
  'Descends à la cave': m => m.cwd === '/home/octet/cave',
  'Le mot du coffre': m => m.aVu('MINITEL'),
  'Le fichier caché': m => m.aVu('Clé cachée n°1'),
  // chapitre 2
  'Les droits': m => m.aTape('ls', '-l') && (m.cwd.endsWith('coffre') || m.journal.some(([c, args]) => c === 'ls' && args.some(x => x.replace(/\/+$/, '').endsWith('coffre')))),
  'Lire le secret': m => m.aVu('peur des aimants'),
  'Lancer le script': m => m.aVu("Le coffre s'ouvre"),
  'Le trésor de root': m => m.aVu('disquette dorée'),
  // chapitre 3
  'Juste le début': m => (m.aTape('head', '-n', '3', 'livre.txt') || m.aTape('head', '-3', 'livre.txt')) && m.aVu('Tout commence par un dollar'),
  'Chercher un mot': m => m.aTape('grep') && m.aVu('Sous la troisième dalle'),
  'Dans tous les rayons': m => m.aTape('grep', '-r') && m.aVu('le mot final est TUYAU'),
  'Les cartes': m => m.aTape('find') && m.aVu('tresor.carte'),
  'Compter les visites': m => m.reponse === '4',
  // chapitre 4
  'Mon adresse': m => m.aTape('ip'),
  'Toc toc': m => m.aVu(' 0 % de perte'),
  'Qui est là ?': m => m.aVu('phare (192.168.1.42)'),
  'Les portes du phare': m => m.aTape('nmap', '192.168.1.42') && m.aVu('22/tcp'),
  'Monter au phare': m => m.aVu('DRAPEAU{octet-a-trouve-le-phare}'),
  // défis du jour
  'Défi : le sac': m => !!m.trouve('/home/octet/defi/sac/cle.txt'),
  'Défi : compter': m => m.reponse === '17',
  'Défi : le code': m => m.reponse === '7351',
  'Défi : la surprise': m => m.aVu('Surprise !'),
  'Défi : le journal': m => !!m.trouve('/home/octet/defi/mon-journal.txt'),
  // les dossiers de Camille
  'Le cadenas': m => m.ouvert !== null,
  'Le dos de la photo': m => m.aVu('Papa a ramené le Minitel'),
  'Le début du journal': m => m.aTape('head') && m.aVu('Il ne sait dire que'),
  'Le premier dessin': m => m.aVu('OCTET v0.1'),
  'La marge du cahier': m => m.aTape('grep', 'Octet') && m.aVu('premier mot'),
  'Le ticket perdu': m => m.aVu('Le signal vient du serveur 3615'),
  'Les bouteilles': m => m.reponse === '7',
  'Le serveur du central': m => m.aVu('le seul programme'),
  'La dernière page': m => m.aTape('tail') && m.aVu('je cache Octet dans la prise')
};
if (typeof module !== 'undefined') module.exports = REUSSI;
