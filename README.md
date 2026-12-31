# 3615 Octet

Paris, 1984. Octet, un petit robot, vit dans un Minitel. Une nuit, il a éteint tout le quartier, et Camille a bloqué sa mémoire pour le sauver.
Retrouve les 8 morceaux d'Octet et découvre la vérité.

**▶ Jouer : https://sica-sys.github.io/octet/**

Un ordinateur, un navigateur et un clavier suffisent : rien à installer. Au doigt sur téléphone, seul Terminal Quest est jouable pour l'instant.

![Octet dans le premier niveau, les Circuits](img/capture.png)

## Ce qu'il y a dedans

- **Mode Aventure** : 8 chapitres, chacun avec son style de jeu (plateforme, prise-grappin, plan de métro, traversée sous l'eau, standard téléphonique…).
- **L'Atelier** : choisis un décor, un style, des ennemis et un but, puis joue au résultat.
- **Terminal Quest** : apprendre les commandes Linux dans un faux terminal, sans risque pour l'ordinateur. Les codes gagnés dans l'Aventure ouvrent les dossiers de Camille. Il se joue dans le navigateur, même au doigt : https://sica-sys.github.io/octet/jeux/tquest.html
- **Octet sur ton bureau** : le petit robot se promène sur ton écran (Linux).

## Touches

| Touche | Action |
|---|---|
| ← → | marcher |
| Espace | sauter (deux fois : double saut) |
| X | foncer |
| ↓ | glisser |
| C, V, B | couper la couleur, la gravité ou le temps |
| Échap | pause |
| M | son |

La progression reste dans ton navigateur : elle n'est jamais envoyée.

## Terminal Quest dans un vrai terminal, et Octet sur ton bureau (Linux)

```bash
git clone https://github.com/sica-sys/octet.git ~/octet
mkdir -p ~/.local/bin && ln -s ~/octet/terminal/tquest.py ~/.local/bin/tquest
tquest
```

Terminal Quest demande seulement Python 3. Pour Octet sur ton bureau, il faut un bureau Wayland compatible « layer shell » (Hyprland, Sway, KDE Plasma ; pas GNOME) et ces paquets (Debian, Ubuntu, Pop!_OS) :

```bash
sudo apt install python3-gi python3-gi-cairo gir1.2-gtk-3.0 gir1.2-gtklayershell-0.1 python3-numpy python3-pil
python3 ~/octet/compagnon/Octet.py
```

Un clic sur Octet ouvre son menu. La discussion avec lui est une option : elle passe par [Ollama](https://ollama.com), sur ton PC.

## Crédits

- Effets animés : [pixelfx.io](https://pixelfx.io/), licence MIT, © 2026 Patch, © 2026 Hugo Duprez (texte dans `effets/LICENCE-pixelfx.txt`).
- Bruitages : [pixelfx.io](https://pixelfx.io/sfx/), domaine public (CC0).
- Voix de Camille : [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), licence Apache 2.0, voix française issue du corpus [SIWIS](https://datashare.ed.ac.uk/handle/10283/2353), licence CC BY 4.0, voix modifiée.
- 3D : [three.js](https://threejs.org/), licence MIT.
- Intros inspirées de [Remotion Scenes](https://github.com/lifeprompt-team/remotion-scenes), licence MIT.

Projet de formation, créé par Sica avec l'aide de Claude.
