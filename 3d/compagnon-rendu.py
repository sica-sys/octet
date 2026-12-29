# 🖥️ Les images 3D du compagnon de bureau, rendues par Blender :
#   flatpak run org.blender.Blender -b -P ~/Projet-sica/octet/3d/compagnon-rendu.py
# Pour chaque image des 37 animations (poses.json, tiré des images en pixels par visages.py) :
#   compagnon/images-3d/<anim>_NN.png    l'image en couleurs (palette Minitel), 128×128, fond transparent
#   compagnon/images-3d/<anim>_NN_m.png  le masque des zones (rouge corps, vert écran, bleu yeux, jaune accent)
#                                        -> le compagnon recolore avec n'importe quelle palette, Cava comprise
import bpy, os, json, math
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(ICI, "..", "compagnon", "images-3d")
os.makedirs(SORTIE, exist_ok=True)
POSES = json.load(open(os.path.join(ICI, "poses.json")))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(ICI, "octet.glb"))
for o in bpy.data.objects: o.rotation_mode = "XYZ"      # le glTF arrive en quaternions : sans ça, les rotations sont ignorées
O = bpy.data.objects; corps, antenne, fiche = O["corps"], O["antenne"], O["fiche"]
bras, pieds = [O["bras_g"], O["bras_d"]], [O["pied_g"], O["pied_d"]]
# les objets des animations : le bureau et son ordi, le téléphone, la baguette à bulles (cachés par défaut)
M = bpy.data.materials
def objet(kind, nom, taille, pos, mat, rot=(0, 0, 0)):
    getattr(bpy.ops.mesh, kind)(location=pos, rotation=rot); o = bpy.context.object; o.name = nom
    o.scale = taille; bpy.ops.object.transform_apply(scale=True)
    if kind == "primitive_cube_add": b = o.modifiers.new("arrondi", "BEVEL"); b.width = .05; b.segments = 4
    o.data.materials.append(M[mat]); bpy.ops.object.shade_smooth(); return o
BUREAU = [objet("primitive_cube_add", "plateau", (1.2, .5, .06), (0, -.95, .9), "orange"),
          objet("primitive_cube_add", "clavier", (.7, .28, .3), (0, -1.15, 1.25), "beige")]
for x in (-1.08, 1.08): BUREAU.append(objet("primitive_cube_add", "pied", (.06, .06, .42), (x, -.95, .45), "orange"))
for k in range(3): BUREAU.append(objet("primitive_cube_add", "ligne", (.36, .02, .02), (0, -1.44, 1.18 + k * .12), "ecran"))
TEL = [objet("primitive_cube_add", "combine", (.09, .1, .34), (-.98, -.5, 1.25), "orange", (0, math.radians(-15), 0)),
       objet("primitive_cube_add", "ecouteur", (.12, .13, .1), (-.91, -.5, 1.58), "orange"), objet("primitive_cube_add", "micro", (.12, .13, .1), (-1.08, -.5, .93), "orange")]
bpy.ops.mesh.primitive_torus_add(location=(-1.1, -.5, 1.8), rotation=(math.radians(90), 0, 0), major_radius=.22, minor_radius=.03); anneau = bpy.context.object; anneau.data.materials.append(M["cyan"])
BAGUETTE = [objet("primitive_cylinder_add", "baguette", (.03, .03, .4), (-1.02, -.5, 1.38), "orange", (0, math.radians(-12), 0)), anneau]
# la tasse de la pause café : blanche, avec son anse (elle passe du bureau à une main, puis à l'autre)
TASSE_M = bpy.data.materials.new("tasse"); TASSE_M.use_nodes = True; TASSE_M.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.92, .9, .86, 1)
bpy.ops.mesh.primitive_cylinder_add(radius=.18, depth=.3, location=(0, 0, 0)); tasse = bpy.context.object; tasse.name = "tasse"; tasse.data.materials.append(TASSE_M); bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_torus_add(location=(.15, 0, 0), rotation=(math.radians(90), 0, 0), major_radius=.09, minor_radius=.035); anse = bpy.context.object; anse.location = (.2, 0, 0); anse.data.materials.append(TASSE_M)
anse.parent = tasse
PROPS = {"travaille": BUREAU, "ordi": BUREAU, "pause_cafe": BUREAU, "a_bout": BUREAU, "telephone": TEL, "sonne": TEL, "bulles": BAGUETTE}
TOUS = BUREAU + TEL + BAGUETTE + [tasse, anse]
init = {o.name: (o.location.copy(), o.rotation_euler.copy(), o.scale.copy()) for o in O}
def remise():
    for o in O:
        if o.name in init: o.location, o.rotation_euler, o.scale = [v.copy() for v in init[o.name]]
    for o in TOUS: o.hide_render = True

# la scène : caméra orthographique de trois quarts, lumières douces, fond transparent
bpy.ops.object.empty_add(location=(.22, 0, 1.3)); cible = bpy.context.object
bpy.ops.object.camera_add(location=(1.6, -6, 2.1)); cam = bpy.context.object; bpy.context.scene.camera = cam
cam.constraints.new("TRACK_TO").target = cible; cam.data.type = "ORTHO"; cam.data.ortho_scale = 3.2
bpy.ops.object.light_add(type="AREA", location=(2, -3, 4)); bpy.context.object.data.energy = 500; bpy.context.object.data.size = 3
bpy.ops.object.light_add(type="POINT", location=(-2.5, 1.5, 2.2)); bpy.context.object.data.energy = 250; bpy.context.object.data.color = (.37, .98, .93)
sc = bpy.context.scene; sc.render.engine = "BLENDER_EEVEE"; sc.render.film_transparent = True; sc.view_settings.view_transform = "Standard"
sc.render.resolution_x = sc.render.resolution_y = 128
w = bpy.data.worlds.new("w"); w.use_nodes = True; w.node_tree.nodes["Background"].inputs[1].default_value = .6; sc.world = w

IMGS = [n for n in bpy.data.materials["visage"].node_tree.nodes if n.type == "TEX_IMAGE"]
def visage(nom):
    im = bpy.data.images.load(os.path.join(ICI, "visages", nom + ".png"), check_existing=True)
    for x in IMGS: x.image = im

K = .06                                     # 1 pixel de l'image 64×64 ≈ 0,06 unité 3D
def poser(anim, i, p):
    remise(); n = len(POSES[anim]); ph = i / n * 2 * math.pi
    if p.get("visage"): visage(p["visage"])
    # le rebond et l'écrasement, exactement comme l'image en pixels (les pieds restent au sol)
    sz = p.get("sz", 1) ** .6; sx = 1 / sz ** .5
    corps.scale = (sx, sx, sz); corps.location[2] += p.get("dy", 0) * K - (1 - sz) * .7
    corps.location[0] += p.get("dx", 0) * K
    antenne.rotation_euler[1] = math.sin(ph) * .12
    if anim == "marche":
        corps.rotation_euler[2] = math.radians(-38); corps.location[2] += abs(math.sin(ph)) * .06
        pieds[0].location[1] += math.sin(ph) * .22; pieds[1].location[1] -= math.sin(ph) * .22
        pieds[0].location[2] += max(0, math.sin(ph)) * .1; pieds[1].location[2] += max(0, -math.sin(ph)) * .1
        bras[0].location[1] -= math.sin(ph) * .15; bras[1].location[1] += math.sin(ph) * .15
    if anim in ("content", "ok") or anim == "saute":
        haut = .55 if anim != "ok" else 0
        bras[0].location[2] += haut; bras[0].location[0] -= .12 if haut else 0
        bras[1].location[2] += .55 if anim != "ok" or i else .3; bras[1].location[0] += .12
    if anim == "peur":
        corps.location[0] += (-.06, .06, 0)[i % 3]; bras[0].location[2] += .35; bras[1].location[2] += .35
        bras[0].location[0] += .15; bras[1].location[0] -= .15
    if anim == "dort":
        corps.rotation_euler[0] = math.radians(6); antenne.rotation_euler[1] = math.radians(-40) + math.sin(ph) * .05
    if anim == "regarde": corps.rotation_euler[2] = math.radians((0, -22, -22, 22, 0)[i])
    if anim == "examine":
        corps.rotation_euler[0] = math.radians(12); corps.rotation_euler[2] = math.radians((-18, -8, 4, 16, 6, -6)[i])
    if anim == "branche": fiche.location[1] -= (.0, .12, .2)[i]; fiche.location[2] -= (.0, .05, .08)[i]
    if anim == "vole":
        corps.location[2] += .35 + i * .06; bras[0].location[0] -= .2; bras[1].location[0] += .2
        for k, f in enumerate(pieds): f.location[2] -= .12; f.rotation_euler[0] = math.radians(15 if (k + i) % 2 else -15)
    if anim == "tombe":
        corps.rotation_euler[1] = math.radians(12); bras[0].location[2] += .7; bras[1].location[2] += .7
    if anim == "fonce": corps.rotation_euler[2] = math.radians(-50); corps.rotation_euler[0] = math.radians(14)
    if anim == "alerte": antenne.rotation_euler[1] = math.radians((-20, 20)[i])
    # ── les animations de la fête et des outils ──
    for o in PROPS.get(anim, []): o.hide_render = False
    haut = lambda b, h=.55, ecart=.12: (b.location.__setitem__(2, b.location[2] + h), b.location.__setitem__(0, b.location[0] + (ecart if b.location[0] > 0 else -ecart)))
    if anim == "tourne": corps.rotation_euler[2] = math.radians(i * 45); corps.scale = (1, 1, 1)
    elif p.get("dos"): corps.rotation_euler[2] = math.radians(180)
    if p.get("couche") and anim != "tourne":                     # chute : il roule et se retrouve sur le côté
        # couché : le pivot du corps est sous ses pieds, on le recentre (le milieu du corps est à 1,05 de haut)
        corps.rotation_euler[1] = math.radians(90); corps.scale = (1, 1, 1); corps.location = (-1.05, 0, 1.05 + .02)
    if anim == "danse":
        corps.rotation_euler[1] = math.sin(ph) * .18; haut(bras[i % 2], .5); corps.location[2] += abs(math.sin(ph)) * .12
    if anim in ("hourra", "surpris") and (anim == "hourra" or i == 0): haut(bras[0]); haut(bras[1]); corps.location[2] += abs(math.sin(ph)) * .15
    if anim == "salut": haut(bras[1], .55 if i % 2 else .4, .2)
    if anim == "siffle": corps.rotation_euler[1] = math.sin(ph) * .06
    if anim == "grimpe": corps.rotation_euler[2] = math.radians(80); haut(bras[i % 2], .45)
    if anim == "guette": corps.rotation_euler[2] = math.radians((25, 25, -10, -25, 0)[i])
    if anim == "debat": haut(bras[i % 2], .3)
    if anim == "yeux_doux": corps.rotation_euler[1] = math.sin(ph) * .08
    if anim == "reflechit": bras[1].location[2] += .3; bras[1].location[0] -= .35; bras[1].location[1] -= .35
    if anim == "appuie": bras[1].location[1] -= .3 + .1 * (i % 2); bras[1].location[2] += .1
    if anim == "triste": corps.rotation_euler[0] = math.radians(10); antenne.rotation_euler[1] = math.radians(-30)
    if anim == "reseau": antenne.rotation_euler[1] = math.sin(ph * 3) * .3
    if anim in ("telephone", "sonne"): bras[0].location[2] += .3; bras[0].location[0] += .05
    if anim == "bulles": bras[0].location[2] += .2
    if anim in ("travaille", "ordi", "pause_cafe"):        # les mains posées sur le bureau, de chaque côté de l'ordi (on les voit)
        for k, b in enumerate(bras): b.location[1] -= .55; b.location[2] += .02 + (.08 if (k + i) % 2 and anim != "pause_cafe" else 0); b.location[0] += -.15 if k else .3       # rapprochées du centre : le cadre coupe à gauche
    if anim == "pause_cafe":                               # comme en pixels : la tasse dans la main droite, puis le mug dans la main gauche
        tasse.hide_render = anse.hide_render = False
        if 1 <= i <= 4: main = bras[1]; main.location[2] += .45; main.location[1] += .25
        elif 8 <= i <= 12: main = bras[0]; main.location[2] += .45; main.location[1] += .25
        else: main = None
        if main:                                           # le pivot des mains est à l'origine : on prend le vrai centre de la main
            bpy.context.view_layer.update(); from mathutils import Vector
            m = sum((main.matrix_world @ Vector(v) for v in main.bound_box), Vector()) / 8
            tasse.location = (m.x + (-.05 if main is bras[1] else .12), m.y - .18, m.z + .2)
        else: tasse.location = (.95, -1.15, 1.07)        # posée sur le bureau, à droite
    if anim == "a_bout" and p.get("dos"): corps.rotation_euler = (math.radians(55), 0, 0); corps.location[2] -= .1

def tout_rendre(suffixe):
    seul = os.environ.get("ANIMS")          # ANIMS=danse,ordi : ne rendre que celles-là (pour essayer)
    for anim, liste in POSES.items():
        if seul and anim not in seul.split(","): continue
        for i, p in enumerate(liste):
            poser(anim, i, p); sc.render.filepath = os.path.join(SORTIE, f"{anim}_{i + 1:02d}{suffixe}.png"); bpy.ops.render.render(write_still=True)

tout_rendre("")
# le masque : chaque matière devient une couleur pure et plate (le visage garde sa transparence)
ZONES = {"tasse": (1, 1, 1), "beige": (1, 0, 0), "ecran": (0, 1, 0), "cyan": (0, 0, 1), "visage": (0, 0, 1), "orange": (1, 1, 0), "metal": (1, 1, 0)}
for m in bpy.data.materials:
    if m.name not in ZONES: continue
    p = m.node_tree.nodes["Principled BSDF"]
    for e in ("Base Color", "Emission Color"):
        for l in list(p.inputs[e].links): m.node_tree.links.remove(l)
        p.inputs[e].default_value = (*ZONES[m.name], 1)
    p.inputs["Emission Strength"].default_value = 1; p.inputs["Base Color"].default_value = (0, 0, 0, 1)
    p.inputs["Specular IOR Level"].default_value = 0
sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0
for o in TOUS: o.hide_render = True
for o in list(O):
    if o.type == "LIGHT": o.hide_render = True
tout_rendre("_m")
print("FINI", len(os.listdir(SORTIE)), "images")
