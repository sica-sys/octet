# Lit les images en pixels du compagnon et en tire, pour chaque image de chaque animation :
#  - le visage (yeux, bouche) découpé dans l'écran      -> visages/<anim>_NN.png (agrandi sans flou)
#  - les petites décorations détachées (♪, cœurs, « ? ») -> deco/<anim>_NN.png (64×64, à poser sur le rendu 3D)
#  - le mouvement du corps (décalage, écrasement, demi-tour) -> poses.json
# Les 15 animations de base viennent de compagnon/images/, les 22 de la fête et des outils de mouvements-donnees.js.
# Blender (compagnon-rendu.py) s'en sert pour que l'Octet 3D bouge exactement comme l'Octet en pixels.
import json, os, glob, sys
import numpy as np
from PIL import Image
from scipy import ndimage
ICI = os.path.dirname(os.path.abspath(__file__)); COMP = os.path.join(ICI, "..", "compagnon")
sys.path.insert(0, COMP); from dessiner_octet import palette, PALETTES
LARG, HAUT = 31, 19
for d in ("visages", "deco"): os.makedirs(os.path.join(ICI, d), exist_ok=True)

def ecran(a):
    d = (abs(a[..., 0] - 0x10) < 14) & (abs(a[..., 1] - 0x30) < 14) & (abs(a[..., 2] - 0x3d) < 14) & (a[..., 3] > 0)
    ys, xs = np.where(d)
    return (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1) if len(xs) > 40 else None

def visage(im, b):
    c = np.array(im.crop(b)).astype(int); r, g, bl = c[..., 0], c[..., 1], c[..., 2]
    garde = ((r < 150) & (g > 180)) | ((r > 230) & (g > 230) & (bl > 230)) | ((r > 230) & (g < 170) & (bl > 120))
    c[~garde, 3] = 0
    h, w = c.shape[:2]
    if h > w: c = np.rot90(c, 1); h, w = w, h          # Octet couché (chute) : on redresse son visage
    cadre = np.zeros((HAUT, LARG, 4), int); y0, x0 = max(0, (HAUT - h) // 2), max(0, (LARG - w) // 2)
    cadre[y0:y0 + min(h, HAUT), x0:x0 + min(w, LARG)] = c[:HAUT, :LARG]
    return Image.fromarray(cadre.astype("uint8")).resize((LARG * 16, HAUT * 16), Image.NEAREST)

def decorations(a):
    """Les petits morceaux qui ne touchent pas le corps (notes, cœurs, étincelles, « ? »)."""
    plein = a[..., 3] > 0; lab, n = ndimage.label(plein, structure=np.ones((3, 3)))
    if n < 2: return None
    tailles = ndimage.sum(plein, lab, range(1, n + 1)); corps = 1 + int(np.argmax(tailles))
    garde = (lab != corps) & plein & np.isin(lab, [k + 1 for k, t in enumerate(tailles) if t <= 120])
    if not garde.any(): return None
    d = a.copy(); d[~garde] = 0; return Image.fromarray(d.astype("uint8"))

# les images en pixels : celles de base (PNG) + celles de la fête et des outils (grilles de rôles)
images = {}
for f in sorted(glob.glob(os.path.join(COMP, "images", "*_[0-9][0-9].png"))):
    images[os.path.basename(f)[:-4]] = Image.open(f).convert("RGBA")
li = open(os.path.join(COMP, "mouvements-donnees.js"), encoding="utf-8").read().strip().split("\n")
AMIS = json.loads(li[0][li[0].index("{"):li[0].rindex("}") + 1])
pal = palette(*PALETTES["Minitel"]); rgba = np.array([[0, 0, 0, 0]] + [[int(c[i:i + 2], 16) for i in (1, 3, 5)] + [255] for c in pal[1:]], dtype=np.uint8)
for nom, an in AMIS["octet"]["anims"].items():
    for i, m in enumerate(an["images"]):
        images[f"{nom}_{i + 1:02d}"] = Image.fromarray(rgba[np.array([int(c, 16) for c in m["g"]]).reshape(64, 64)], "RGBA")

ref = ecran(np.array(images["repos_01"]).astype(int))
rcx, rcy, rw, rh = (ref[0] + ref[2]) / 2, (ref[1] + ref[3]) / 2, ref[2] - ref[0], ref[3] - ref[1]
poses = {}
for nom, im in images.items():
    anim = nom.rsplit("_", 1)[0]; a = np.array(im).astype(int); b = ecran(a)
    p = {"visage": None}
    if b:
        visage(im, b).save(os.path.join(ICI, "visages", nom + ".png")); p["visage"] = nom
        w, h = b[2] - b[0], b[3] - b[1]
        p.update(dx=(b[0] + b[2]) / 2 - rcx, dy=-((b[1] + b[3]) / 2 - rcy))
        if h > w: p.update(couche=True, sx=1, sz=1)         # Octet est couché sur le côté
        else: p.update(sx=w / rw, sz=h / rh)
    else: p["dos"] = True                                   # l'écran ne se voit pas : Octet nous tourne le dos
    d = decorations(a)
    if d: d.save(os.path.join(ICI, "deco", nom + ".png")); p["deco"] = nom
    poses.setdefault(anim, []).append(p)
json.dump(poses, open(os.path.join(ICI, "poses.json"), "w"), indent=1)
print(len(poses), "animations,", sum(map(len, poses.values())), "images ; dos :", sorted({k for k, v in poses.items() for p in v if p.get("dos")}),
      "; couché :", sorted({k for k, v in poses.items() for p in v if p.get("couche")}), "; déco :", sorted({k for k, v in poses.items() for p in v if p.get("deco")}))
