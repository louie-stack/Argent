import bpy, json, math, sys
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else 'C:/Users/Graph/Desktop/Argent/gen/a_monument.png'
RES = int(argv[1]) if len(argv) > 1 else 1400
SAMPLES = int(argv[2]) if len(argv) > 2 else 256
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
data = json.load(open('C:/Users/Graph/Desktop/Argent/gen/mark.json'))

# --- mark geometry
cu = bpy.data.curves.new('mark', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
cu.extrude = 0.11; cu.bevel_depth = 0.012; cu.bevel_resolution = 4
for o in data:
    sp = cu.splines.new('POLY'); pts = o['pts']; sp.points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts): sp.points[i].co = (x, y, 0, 1)
    sp.use_cyclic_u = True
ob = bpy.data.objects.new('mark', cu); sc.collection.objects.link(ob)
ob.rotation_euler = (math.radians(90), 0, math.radians(-16))
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bpy.ops.object.convert(target='MESH')
bpy.ops.object.shade_auto_smooth(angle=math.radians(35)) if hasattr(bpy.ops.object, 'shade_auto_smooth') else None

# --- brushed silver
m = bpy.data.materials.new('silver'); m.use_nodes = True
nt = m.node_tree; P = nt.nodes['Principled BSDF']
P.inputs['Base Color'].default_value = (0.80, 0.84, 0.90, 1)
P.inputs['Metallic'].default_value = 1.0
P.inputs['Roughness'].default_value = 0.20
for k, v in (('Anisotropic', 0.55), ('Anisotropic Rotation', 0.0)):
    if k in P.inputs: P.inputs[k].default_value = v
tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
mp.inputs['Scale'].default_value = (1.0, 260.0, 1.0)
nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 6.0; nz.inputs['Detail'].default_value = 8
bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.014
nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], P.inputs['Normal'])
# micro roughness variation
rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = 0.16; rr.inputs['To Max'].default_value = 0.28
nt.links.new(nz.outputs['Fac'], rr.inputs['Value']); nt.links.new(rr.outputs['Result'], P.inputs['Roughness'])
ob.data.materials.append(m)

# --- world: very dark navy
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.004, 0.007, 0.016, 1)
w.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.0

def area(name, loc, rot, size, energy, color, shape='RECTANGLE', sy=None):
    L = bpy.data.lights.new(name, 'AREA'); L.energy = energy; L.color = color; L.shape = shape
    L.size = size
    if sy: L.size_y = sy
    o = bpy.data.objects.new(name, L); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    sc.collection.objects.link(o); return o
# moon key: high, left, slightly behind -> cool rim on left edges
area('moon', (-2.2, 1.6, 2.6), (-35, -40, 0), 1.2, 260, (0.72, 0.82, 1.0))
area('key', (-2.6, -2.8, 2.4), (-60, 0, -40), 1.6, 180, (0.85, 0.9, 1.0))
# horizon glow behind (rim from behind, low)
area('rimL', (-1.4, 2.4, 0.5), (-90, 0, -30), 0.4, 120, (0.6, 0.75, 1.0), 'RECTANGLE', 2.0)
area('rimR', (1.4, 2.4, 0.6), (-90, 0, 30), 0.4, 90, (0.6, 0.75, 1.0), 'RECTANGLE', 2.0)

# gradient softbox in front (reflected by the faces)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -3.2, 1.2), rotation=(math.radians(90), 0, 0))
sb = bpy.context.active_object; sb.scale = (5, 3.2, 1)
sm = bpy.data.materials.new('soft'); sm.use_nodes = True; snt = sm.node_tree
for n in list(snt.nodes): snt.nodes.remove(n)
outn = snt.nodes.new('ShaderNodeOutputMaterial'); em = snt.nodes.new('ShaderNodeEmission')
tc2 = snt.nodes.new('ShaderNodeTexCoord'); sep = snt.nodes.new('ShaderNodeSeparateXYZ')
cr = snt.nodes.new('ShaderNodeValToRGB')
cr.color_ramp.elements[0].position = 0.15; cr.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1)
cr.color_ramp.elements[1].position = 0.95; cr.color_ramp.elements[1].color = (0.55, 0.62, 0.74, 1)
snt.links.new(tc2.outputs['Generated'], sep.inputs['Vector']); snt.links.new(sep.outputs['Y'], cr.inputs['Fac'])
snt.links.new(cr.outputs['Color'], em.inputs['Color']); em.inputs['Strength'].default_value = 2.2
snt.links.new(em.outputs['Emission'], outn.inputs['Surface'])
sb.data.materials.append(sm); sb.visible_camera = False

# diagonal streak strip (reflected across the face)
bpy.ops.mesh.primitive_plane_add(size=1, location=(-0.4, -3.0, 1.0), rotation=(math.radians(90), math.radians(-38), 0))
st = bpy.context.active_object; st.scale = (0.10, 6.0, 1)
stm = bpy.data.materials.new('streak'); stm.use_nodes = True
for n in list(stm.node_tree.nodes): stm.node_tree.nodes.remove(n)
o2 = stm.node_tree.nodes.new('ShaderNodeOutputMaterial'); e2 = stm.node_tree.nodes.new('ShaderNodeEmission')
e2.inputs['Color'].default_value = (0.85, 0.92, 1.0, 1); e2.inputs['Strength'].default_value = 9.0
stm.node_tree.links.new(e2.outputs['Emission'], o2.inputs['Surface']); st.data.materials.append(stm); st.visible_camera = False
# dark water plane below to reflect into lower bevels
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, -0.002))
wp = bpy.context.active_object
wm = bpy.data.materials.new('water'); wm.use_nodes = True
wm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.005, 0.008, 0.015, 1)
wm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.08
wp.data.materials.append(wm); wp.visible_camera = False

# --- camera: low, near eye height, looking slightly up
cd = bpy.data.cameras.new('cam'); cd.lens = 135
cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (0.0, -5.4, 0.28); cam.rotation_euler = (math.radians(92.5), 0, 0)

sc.render.engine = 'CYCLES'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences
    for t in ('CUDA',):
        try: pr.compute_device_type = t; break
        except Exception: pass
    pr.get_devices(); [setattr(d, 'use', True) for d in pr.devices]
    sc.cycles.device = 'GPU'
except Exception as e: print('gpu', e)
sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.render.film_transparent = True
sc.render.resolution_x = RES; sc.render.resolution_y = RES
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast' if 'AgX - Medium High Contrast' in [l.name for l in []] else 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.color_depth = '16'
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('DONE', OUT)
