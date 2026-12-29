# 🧊 Octet en 3D, fabriqué par Blender sans ouvrir sa fenêtre :
#   flatpak run org.blender.Blender -b -P ~/Projet-sica/octet/3d/octet-blender.py
# Fidèle au vrai Octet : tête de Minitel large, son visage en pixels allumé sur l'écran (visages/*.png),
# boule d'antenne cyan, mains rondes, pieds orange et sa prise électrique en guise de queue.
# Il écrit octet.glb (le modèle pour three.js et le compagnon) et apercu.png (un rendu de contrôle).
import bpy, os, math
ICI = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)

def hexa(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in v] + [1]   # couleur écran -> couleur linéaire

def matiere(nom, h, rugueux=.5, lumiere=0):
    m = bpy.data.materials.new(nom); m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = hexa(h); p.inputs["Roughness"].default_value = rugueux
    if lumiere: p.inputs["Emission Color"].default_value = hexa(h); p.inputs["Emission Strength"].default_value = lumiere
    return m

BEIGE, ECRAN, CYAN, ORANGE, METAL = matiere("beige", "#ecd3a4", .55), matiere("ecran", "#10303d", .2), matiere("cyan", "#5ffbee", .3, 3), matiere("orange", "#f2703f", .5), matiere("metal", "#c9ccd2", .25)

# le visage : une image en pixels (fond transparent) qui s'allume, posée sur l'écran
VISAGE = bpy.data.materials.new("visage"); VISAGE.use_nodes = True; VISAGE.blend_method = "BLEND" if hasattr(VISAGE, "blend_method") else None
nt = VISAGE.node_tree; p = nt.nodes["Principled BSDF"]
img = nt.nodes.new("ShaderNodeTexImage"); img.image = bpy.data.images.load(os.path.join(ICI, "visages", "repos.png")); img.interpolation = "Closest"
nt.links.new(img.outputs["Color"], p.inputs["Base Color"]); nt.links.new(img.outputs["Color"], p.inputs["Emission Color"]); nt.links.new(img.outputs["Alpha"], p.inputs["Alpha"])
p.inputs["Emission Strength"].default_value = 1.2

def rattache(enfant, parent):
    """Accroche un morceau sans le déplacer (sinon Blender ajoute la position du parent)."""
    bpy.context.view_layer.update()
    enfant.parent = parent; enfant.matrix_parent_inverse = parent.matrix_world.inverted()

def lisse(o, mat, parent):
    o.data.materials.append(mat); bpy.ops.object.shade_smooth()
    if parent: rattache(o, parent)
    return o

def boite(nom, taille, pos, mat, arrondi=.1, parent=None):
    bpy.ops.mesh.primitive_cube_add(location=pos); o = bpy.context.object; o.name = nom
    o.scale = [t / 2 for t in taille]; bpy.ops.object.transform_apply(scale=True)
    b = o.modifiers.new("arrondi", "BEVEL"); b.width = arrondi; b.segments = 8
    return lisse(o, mat, parent)

def boule(nom, r, pos, mat, parent, ecrase=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=pos, segments=32, ring_count=16); o = bpy.context.object; o.name = nom
    o.scale = ecrase; bpy.ops.object.transform_apply(scale=True)
    return lisse(o, mat, parent)

# le corps : une tête de Minitel large et bien ronde
corps = boite("corps", (2.0, 1.15, 1.4), (0, 0, 1.05), BEIGE, .34)
boite("ecran", (1.55, .1, 1.0), (0, -.56, 1.08), ECRAN, .2, corps)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -.615, 1.08), rotation=(math.radians(90), 0, 0)); v = bpy.context.object; v.name = "visage"
v.scale = (1.4, 1.4 * 19 / 29, 1); bpy.ops.object.transform_apply(scale=True); v.data.materials.append(VISAGE); rattache(v, corps)
# l'antenne : tige courte et boule cyan lumineuse (pivot à sa base pour qu'elle se balance)
bpy.ops.object.empty_add(location=(0, 0, 1.74)); antenne = bpy.context.object; antenne.name = "antenne"; rattache(antenne, corps)
bpy.ops.mesh.primitive_cylinder_add(radius=.035, depth=.26, location=(0, 0, 1.86)); lisse(bpy.context.object, ECRAN, antenne).name = "tige"
boule("boule", .14, (0, 0, 2.05), CYAN, antenne)
# les mains rondes et les pieds orange
boule("bras_g", .2, (-1.08, -.05, .95), BEIGE, corps, (1, .9, 1.1)); boule("bras_d", .2, (1.08, -.05, .95), BEIGE, corps, (1, .9, 1.1))
boite("pied_g", (.5, .55, .26), (-.45, -.05, .2), ORANGE, .12, corps); boite("pied_d", (.5, .55, .26), (.45, -.05, .2), ORANGE, .12, corps)
# la prise électrique en guise de queue : un câble orange qui sort du dos et remonte, une fiche beige, deux broches
bpy.ops.curve.primitive_bezier_curve_add(); q = bpy.context.object; q.name = "cable"
pts = q.data.splines[0].bezier_points
pts[0].co, pts[0].handle_left, pts[0].handle_right = (.6, .45, .55), (.4, .45, .55), (.9, .7, .45)
pts[1].co, pts[1].handle_left, pts[1].handle_right = (1.45, .44, 1.22), (1.45, .6, .75), (1.45, .44, 1.4)
q.data.bevel_depth = .055; q.data.bevel_resolution = 4; q.data.materials.append(ORANGE)
bpy.ops.object.convert(target="MESH"); bpy.ops.object.shade_smooth(); rattache(q, corps)
fiche = boite("fiche", (.32, .3, .36), (1.45, .44, 1.38), BEIGE, .08, corps)
for x in (-.07, .07): bpy.ops.mesh.primitive_cylinder_add(radius=.028, depth=.2, location=(1.45 + x, .44, 1.62)); lisse(bpy.context.object, METAL, corps).name = "broche"
# les grilles d'aération du Minitel, sur le dessus
for i in range(4): boite(f"grille{i}", (1.0, .05, .03), (0, i * .1 - .1, 1.75), ECRAN, .01, corps)

# appliquer les arrondis (le glTF garde la forme finale)
for o in bpy.data.objects:
    if o.type == "MESH":
        bpy.context.view_layer.objects.active = o
        for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)

bpy.ops.export_scene.gltf(filepath=os.path.join(ICI, "octet.glb"), export_format="GLB", export_yup=True)

# un rendu de contrôle (rapide, avec Eevee)
bpy.ops.object.camera_add(location=(3.2, -5.2, 2.6)); cam = bpy.context.object; bpy.context.scene.camera = cam
bpy.ops.object.empty_add(location=(0, 0, 1.05)); t = cam.constraints.new("TRACK_TO"); t.target = bpy.context.object
bpy.ops.object.light_add(type="AREA", location=(2, -3, 4)); bpy.context.object.data.energy = 600; bpy.context.object.data.size = 3
bpy.ops.object.light_add(type="POINT", location=(-2.5, 1, 2)); bpy.context.object.data.energy = 300; bpy.context.object.data.color = (.37, .98, .93)
w = bpy.data.worlds.new("fond"); w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = hexa("#140c26"); bpy.context.scene.world = w
bpy.context.scene.view_settings.view_transform = "Standard"   # garder les couleurs franches d'Octet
r = bpy.context.scene.render; r.engine = "BLENDER_EEVEE"; r.resolution_x, r.resolution_y = 640, 640; r.filepath = os.path.join(ICI, "apercu.png")
bpy.ops.render.render(write_still=True)
print("FINI", os.path.getsize(os.path.join(ICI, "octet.glb")), "octets")
