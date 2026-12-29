# Après le rendu Blender : pose les petites décorations en pixels (♪, cœurs, Z, étincelles, « ? »)
# sur les images 3D du compagnon, agrandies ×2 sans flou. Dans le masque, elles deviennent blanches :
# le compagnon les garde de leur couleur d'origine (il ne les recolore pas).
#   python3 ~/Projet-sica/octet/3d/compagnon-deco.py
import os, json
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(ICI, "..", "compagnon", "images-3d")
n = 0
seul = os.environ.get("ANIMS")          # ANIMS=chute : seulement celles qu'on vient de refaire (sinon elles seraient décorées deux fois)
for anim, liste in json.load(open(os.path.join(ICI, "poses.json"))).items():
    if seul and anim not in seul.split(","): continue
    for i, p in enumerate(liste):
        if not p.get("deco"): continue
        f = os.path.join(SORTIE, f"{anim}_{i + 1:02d}.png")
        if not os.path.exists(f): continue
        d = Image.open(os.path.join(ICI, "deco", p["deco"] + ".png")).resize((128, 128), Image.NEAREST)
        im = Image.open(f).convert("RGBA"); im.alpha_composite(d); im.save(f)
        m = Image.open(f[:-4] + "_m.png").convert("RGBA"); blanc = Image.new("RGBA", (128, 128), (255, 255, 255, 255))
        m.paste(blanc, mask=d.split()[3]); m.save(f[:-4] + "_m.png"); n += 1
print(n, "images décorées")
