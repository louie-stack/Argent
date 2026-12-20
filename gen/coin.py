import bpy, json, math, sys
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0]; RES = int(argv[1]); SAMPLES = int(argv[2]); FRAMES = int(argv[3]) if len(argv) > 3 else 1
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
data = json.load(open('C:/Users/Graph/Desktop/Argent/gen/mark.json'))

def silver(name, rough=(0.14, 0.26), col=(0.82, 0.86, 0.92), scale=(1, 300, 1), radial=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; P = nt.nodes['Principled BSDF']
    P.inputs['Base Color'].default_value = (*col, 1); P.inputs['Metallic'].default_value = 1.0
    if 'Anisotropic' in P.inputs: P.inputs['Anisotropic'].default_value = 0.5
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 6; nz.inputs['Detail'].default_value = 8
    if radial:  # concentric brushing on the coin field
        gr = nt.nodes.new('ShaderNodeVectorMath'); gr.operation = 'LENGTH'
        nt.links.new(tc.outputs['Object'], gr.inputs[0])
        cm = nt.nodes.new('ShaderNodeCombineXYZ'); mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 220
        nt.links.new(gr.outputs['Value'], mul.inputs[0]); nt.links.new(mul.outputs[0], cm.inputs['X']); nt.links.new(cm.outputs[0], nz.inputs['Vector'])
    else:
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = scale
        nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.02
    nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], P.inputs['Normal'])
    rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = rough[0]; rr.inputs['To Max'].default_value = rough[1]
    nt.links.new(nz.outputs['Fac'], rr.inputs['Value']); nt.links.new(rr.outputs['Result'], P.inputs['Roughness'])
    return m

root = bpy.data.objects.new('root', None); sc.collection.objects.link(root)
# disc
bpy.ops.mesh.primitive_cylinder_add(vertices=256, radius=1.0, depth=0.16)
disc = bpy.context.active_object; disc.parent = root
bv = disc.modifiers.new('bv', 'BEVEL'); bv.width = 0.035; bv.segments = 6; bv.limit_method = 'ANGLE'
disc.data.materials.append(silver('field', (0.26, 0.4), (0.5, 0.55, 0.63), radial=True))
bpy.ops.object.shade_smooth()
# raised rim ring on the front face
bpy.ops.mesh.primitive_torus_add(major_radius=0.9, minor_radius=0.022, major_segments=256, minor_segments=24, location=(0, 0, 0.08))
rim = bpy.context.active_object; rim.parent = root; rim.data.materials.append(silver('rim', (0.08, 0.16), (0.88, 0.91, 0.95)))
bpy.ops.object.shade_smooth()
# embossed mark
cu = bpy.data.curves.new('mk', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = 0.03; cu.bevel_depth = 0.008; cu.bevel_resolution = 3
S = 1.05
for o in data:
    sp = cu.splines.new('POLY'); pts = o['pts']; sp.points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts): sp.points[i].co = (x * S, (y - 0.5) * S, 0, 1)
    sp.use_cyclic_u = True
mk = bpy.data.objects.new('mk', cu); sc.collection.objects.link(mk); mk.location = (0, 0, 0.09); mk.parent = root
bpy.context.view_layer.objects.active = mk; mk.select_set(True); bpy.ops.object.convert(target='MESH')
mk.data.materials.append(silver('mark', (0.06, 0.14), (0.92, 0.94, 0.97), scale=(1, 300, 1)))

w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0, 0, 0, 1)
def area(name, loc, rot, size, energy, color, sy=None):
    L = bpy.data.lights.new(name, 'AREA'); L.energy = energy; L.color = color; L.shape = 'RECTANGLE'; L.size = size
    if sy: L.size_y = sy
    o = bpy.data.objects.new(name, L); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; sc.collection.objects.link(o)
area('key', (-2.5, 2.0, 3.5), (-30, -35, 0), 0.8, 520, (0.78, 0.86, 1.0))
area('fill', (3, 1, 2.5), (-20, 40, 0), 2.5, 90, (0.6, 0.72, 0.95))
area('rim', (0, -3, 1.0), (75, 0, 0), 0.3, 160, (0.7, 0.8, 1.0), 4)
# softbox gradient reflected in face
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 4.2)); sb = bpy.context.active_object; sb.scale = (6, 6, 1)
sm = bpy.data.materials.new('soft'); sm.use_nodes = True; snt = sm.node_tree
for n in list(snt.nodes): snt.nodes.remove(n)
o2 = snt.nodes.new('ShaderNodeOutputMaterial'); em = snt.nodes.new('ShaderNodeEmission'); tc2 = snt.nodes.new('ShaderNodeTexCoord')
sep = snt.nodes.new('ShaderNodeSeparateXYZ'); cr = snt.nodes.new('ShaderNodeValToRGB')
cr.color_ramp.elements[0].position = 0.3; cr.color_ramp.elements[0].color = (0, 0, 0, 1)
cr.color_ramp.elements[1].position = 0.75; cr.color_ramp.elements[1].color = (0.5, 0.58, 0.7, 1)
snt.links.new(tc2.outputs['Generated'], sep.inputs['Vector']); snt.links.new(sep.outputs['X'], cr.inputs['Fac'])
snt.links.new(cr.outputs['Color'], em.inputs['Color']); em.inputs['Strength'].default_value = 0.7; snt.links.new(em.outputs['Emission'], o2.inputs['Surface'])
sb.data.materials.append(sm); sb.visible_camera = False

# camera straight on the face; coin tilts toward the camera
cd = bpy.data.cameras.new('cam'); cd.lens = 85
cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (0, 0, 7.0)
root.rotation_euler = (math.radians(-18), math.radians(0), 0)
sc.frame_start = 1; sc.frame_end = FRAMES
for f in range(1, FRAMES + 1):
    ph = (f - 1) / FRAMES * 2 * math.pi
    root.rotation_euler = (math.radians(-16 + 6 * math.cos(ph)), math.radians(22 * math.sin(ph)), 0)
    root.keyframe_insert('rotation_euler', frame=f)

sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'CUDA'; pr.get_devices()
for d in pr.devices: d.use = True
sc.cycles.device = 'GPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.render.resolution_x = RES; sc.render.resolution_y = RES
sc.view_settings.view_transform = 'AgX'
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
if FRAMES == 1: bpy.ops.render.render(write_still=True)
else: bpy.ops.render.render(animation=True)
print('DONE')
