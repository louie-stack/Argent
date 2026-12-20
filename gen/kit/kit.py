"""Argent 3D kit: one set of materials, one studio rig, shared builders. Every asset imports this.
Palette: satin white ceramic, polished silver, glossy azure, clear glass, azure light."""
import bpy, bmesh, math, json, os, sys
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
LOGOS = json.load(open(os.path.join(HERE, 'logos.json')))
AZ = (0.042, 0.107, 1.0)          # #3a5cff in linear
AZ_LIGHT = (0.13, 0.25, 1.0)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene

# ---------------------------------------------------------------- materials
def _mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes['Principled BSDF']
def _set(P, **kw):
    for k, v in kw.items():
        if k in P.inputs: P.inputs[k].default_value = v

def white(name='white', rough=.34):
    m, nt, P = _mat(name)
    _set(P, **{'Base Color': (.86, .875, .9, 1), 'Roughness': rough, 'Coat Weight': .35, 'Coat Roughness': .12,
               'Subsurface Weight': .08, 'Subsurface Radius': (.1, .1, .12), 'Subsurface Scale': .02, 'Specular IOR Level': .5})
    # a whisper of surface noise so it reads as fired ceramic, not CG plastic
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 180; nz.inputs['Detail'].default_value = 4
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .025
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], P.inputs['Normal'])
    return m

def silver(name='silver', rough=(.1, .2), col=(.86, .88, .91), brushed=True):
    m, nt, P = _mat(name)
    _set(P, **{'Base Color': (*col, 1), 'Metallic': 1.0})
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1, 1, 1) if not brushed else (1, 260, 1)
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5; nz.inputs['Detail'].default_value = 8
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
    rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = rough[0]; rr.inputs['To Max'].default_value = rough[1]
    nt.links.new(nz.outputs['Fac'], rr.inputs['Value']); nt.links.new(rr.outputs['Result'], P.inputs['Roughness'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .012
    nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], P.inputs['Normal'])
    return m

def coin_metal(name='coinmetal', col=(.86, .88, .92), rough=.14, reeds=140, rings=420):
    m, nt, P = _mat(name)
    _set(P, **{'Base Color': (*col, 1), 'Metallic': 1.0, 'Roughness': rough})
    tc = nt.nodes.new('ShaderNodeTexCoord'); geo = nt.nodes.new('ShaderNodeNewGeometry')
    # face mask (normal mostly along local Z)
    sepn = nt.nodes.new('ShaderNodeSeparateXYZ'); vt = nt.nodes.new('ShaderNodeVectorTransform'); vt.vector_type = 'NORMAL'; vt.convert_from = 'WORLD'; vt.convert_to = 'OBJECT'
    nt.links.new(geo.outputs['Normal'], vt.inputs['Vector']); nt.links.new(vt.outputs['Vector'], sepn.inputs['Vector'])
    ab = nt.nodes.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; nt.links.new(sepn.outputs['Z'], ab.inputs[0])
    fm = nt.nodes.new('ShaderNodeMapRange'); fm.inputs['From Min'].default_value = .5; fm.inputs['From Max'].default_value = .9; nt.links.new(ab.outputs[0], fm.inputs['Value'])
    # reeding: angle around Z
    gr = nt.nodes.new('ShaderNodeTexGradient'); gr.gradient_type = 'RADIAL'; nt.links.new(tc.outputs['Object'], gr.inputs['Vector'])
    m1 = nt.nodes.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; m1.inputs[1].default_value = reeds * 2 * math.pi; nt.links.new(gr.outputs['Fac'], m1.inputs[0])
    sn = nt.nodes.new('ShaderNodeMath'); sn.operation = 'SINE'; nt.links.new(m1.outputs[0], sn.inputs[0])
    # lathe rings: distance from axis
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
    cx = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(sep.outputs['X'], cx.inputs['X']); nt.links.new(sep.outputs['Y'], cx.inputs['Y'])
    ln = nt.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; nt.links.new(cx.outputs[0], ln.inputs[0])
    m2 = nt.nodes.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = rings * 2 * math.pi; nt.links.new(ln.outputs['Value'], m2.inputs[0])
    s2 = nt.nodes.new('ShaderNodeMath'); s2.operation = 'SINE'; nt.links.new(m2.outputs[0], s2.inputs[0])
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'FLOAT'
    nt.links.new(fm.outputs['Result'], mix.inputs['Factor']); nt.links.new(sn.outputs[0], mix.inputs['A']); nt.links.new(s2.outputs[0], mix.inputs['B'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .06; bp.inputs['Distance'].default_value = .002
    nt.links.new(mix.outputs['Result'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], P.inputs['Normal'])
    return m

def blue(name='blue', rough=.16):
    m, nt, P = _mat(name)
    _set(P, **{'Base Color': (.004, .02, .55, 1), 'Roughness': rough, 'Coat Weight': .7, 'Coat Roughness': .05,
               'Subsurface Weight': .06, 'Subsurface Radius': (.1, .2, 1.0), 'Subsurface Scale': .03})
    return m

def glass(name='glass', rough=.0, tint=(1, 1, 1), ior=1.45):
    m, nt, P = _mat(name)
    _set(P, **{'Base Color': (*tint, 1), 'Roughness': rough, 'Transmission Weight': 1.0, 'IOR': ior})
    return m

def blueglass(name='blueglass', rough=.06):
    m, nt, P = _mat(name)
    _set(P, **{'Base Color': (.25, .4, 1.0, 1), 'Roughness': rough, 'Transmission Weight': 1.0, 'IOR': 1.45,
               'Emission Color': (*AZ, 1), 'Emission Strength': .25})
    return m

def glow(name='glow', strength=6.0, col=AZ_LIGHT):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = strength
    nt.links.new(e.outputs[0], o.inputs['Surface']); return m

def image_normal(mat, path, scale=1.0, rot=0.0):
    """add a normal map image (object-space planar on xy) to a principled material"""
    nt = mat.node_tree; P = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Location'].default_value = (.5, .5, 0); mp.inputs['Scale'].default_value = (.5 / scale, .5 / scale, 1); mp.inputs['Rotation'].default_value = (0, 0, rot)
    im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(path); im.image.colorspace_settings.name = 'Non-Color'; im.extension = 'EXTEND'
    nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 1.0
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], im.inputs['Vector'])
    nt.links.new(im.outputs['Color'], nm.inputs['Color'])
    prev = [l for l in nt.links if l.to_socket == P.inputs['Normal']]
    if prev and prev[0].from_node.type == 'BUMP':      # keep the reeding / lathe bump on top of the relief
        nt.links.new(nm.outputs['Normal'], prev[0].from_node.inputs['Normal'])
    else:
        nt.links.new(nm.outputs['Normal'], P.inputs['Normal'])
    return im

# ---------------------------------------------------------------- geometry
def link(ob, parent=None):
    bpy.context.scene.collection.objects.link(ob)
    if parent: ob.parent = parent
    return ob
def empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None); e.location = loc; return link(e, parent)

def smooth(ob, angle=35):
    for p in ob.data.polygons: p.use_smooth = True
    try:
        mod = ob.modifiers.new('ws', 'WEIGHTED_NORMAL'); mod.keep_sharp = True
    except Exception: pass
    return ob

def logo(polys_groups, depth=.12, bevel=.02, name='logo', mats=None, parent=None, res=4):
    """extruded, bevelled logo; one object per group (so each piece can take its own material). Lies in XZ (stands up)."""
    obs = []
    for gi, polys in enumerate(polys_groups):
        cu = bpy.data.curves.new(f'{name}{gi}', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
        cu.extrude = depth / 2; cu.bevel_depth = bevel; cu.bevel_resolution = res; cu.offset = -bevel * .5
        for poly in polys:
            sp = cu.splines.new('POLY'); sp.points.add(len(poly) - 1)
            for i, (x, y) in enumerate(poly): sp.points[i].co = (x, y, 0, 1)
            sp.use_cyclic_u = True
        ob = bpy.data.objects.new(f'{name}{gi}', cu); link(ob, parent)
        ob.rotation_euler = (math.radians(90), 0, 0)
        bpy.context.view_layer.objects.active = ob
        for o in bpy.context.selected_objects: o.select_set(False)
        ob.select_set(True); bpy.ops.object.convert(target='MESH')
        smooth(ob)
        if mats: ob.data.materials.append(mats[gi % len(mats)])
        obs.append(ob)
    return obs

def cylinder(r, h, seg=128, bevel=.0, name='cyl', mat=None, parent=None, loc=(0, 0, 0)):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=r, depth=h)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); link(ob, parent); ob.location = loc
    if bevel:
        b = ob.modifiers.new('bv', 'BEVEL'); b.width = bevel; b.segments = 6; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(40)
    smooth(ob)
    if mat: me.materials.append(mat)
    return ob

def torus(R, r, name='torus', mat=None, parent=None, loc=(0, 0, 0), seg=(192, 32), arc=None, rot=(0, 0, 0)):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    U, V = seg; full = arc is None; a0, a1 = (0, 2 * math.pi) if full else arc
    rows = []
    for i in range(U + (0 if full else 1)):
        u = a0 + (a1 - a0) * i / U
        row = []
        for j in range(V):
            v = 2 * math.pi * j / V
            row.append(bm.verts.new(((R + r * math.cos(v)) * math.cos(u), (R + r * math.cos(v)) * math.sin(u), r * math.sin(v))))
        rows.append(row)
    n = len(rows)
    for i in range(n if full else n - 1):
        a, b = rows[i], rows[(i + 1) % n]
        for j in range(V): bm.faces.new((a[j], b[j], b[(j + 1) % V], a[(j + 1) % V]))
    if not full:
        bm.faces.new(list(reversed(rows[0]))); bm.faces.new(rows[-1])
    bm.normal_update(); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); link(ob, parent); ob.location = loc; ob.rotation_euler = rot
    smooth(ob)
    if mat: me.materials.append(mat)
    return ob

def sphere(r, name='sph', mat=None, parent=None, loc=(0, 0, 0), seg=48):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); link(ob, parent); ob.location = loc; smooth(ob)
    if mat: me.materials.append(mat)
    return ob

def lathe(profile, name='lathe', mat=None, parent=None, seg=160, loc=(0, 0, 0), rfun=None):
    """profile: [(r, z), ...] revolved around Z. rfun(i, j, r, z) -> r lets a profile vary by angle (reeding)."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); rings = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        rings.append([bm.verts.new(((rfun(i, j, r, z) if rfun else r) * math.cos(a), (rfun(i, j, r, z) if rfun else r) * math.sin(a), z)) for j, (r, z) in enumerate(profile)])
    for i in range(seg):
        A, B = rings[i], rings[(i + 1) % seg]
        for j in range(len(profile) - 1): bm.faces.new((A[j], B[j], B[j + 1], A[j + 1]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.normal_update(); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); link(ob, parent); ob.location = loc; smooth(ob)
    if mat: me.materials.append(mat)
    return ob

def tube(points, r, name='tube', mat=None, parent=None, cyclic=False, res=12):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(points) - 1)
    for i, p in enumerate(points): sp.points[i].co = (*p, 1)
    sp.use_cyclic_u = cyclic
    ob = bpy.data.objects.new(name, cu); link(ob, parent)
    if mat: cu.materials.append(mat)
    return ob

def coin_reeded(r=1.0, t=.16, name='coin', face=None, parent=None, reeds=110, depth=None, mark=None, mark_mat=None):
    """crisp struck coin: real milled edge (geometry, not bump), small bevels, raised flat rim, recessed field."""
    depth = depth or r * .016; b = t * .1; f = t * .09
    band = [(r, z) for z in [t / 2 - b - k * (t - 2 * b) / 6 for k in range(7)]]
    prof = [(0, t / 2 - f), (r * .84, t / 2 - f), (r * .855, t / 2), (r - b * 1.2, t / 2), (r - b * .3, t / 2 - b * .3)] + band + \
           [(r - b * .3, -t / 2 + b * .3), (r - b * 1.2, -t / 2), (r * .855, -t / 2), (r * .84, -t / 2 + f), (0, -t / 2 + f)]
    nb = (5, 5 + len(band))
    def rf(i, j, rr, z):
        if nb[0] <= j < nb[1]: return rr - (depth if (i % 4) >= 2 else 0)
        return rr
    ob = lathe(prof, name, face, parent, seg=reeds * 4, rfun=rf)
    if mark is not None:
        ms = logo([mark], depth=.03, bevel=.006, name=name + 'mk', mats=[mark_mat or face], parent=ob, res=3)
        for m in ms: m.rotation_euler = (0, 0, 0); m.scale = (r * .95, r * .95, 1); m.location = (0, 0, t / 2 - f)
    return ob

def coin_obj(r=1.0, t=.16, name='coin', face=None, edge=None, rim=None, parent=None, normal_img=None, mark=None, mark_mat=None):
    """struck coin standing on its face (axis Z). Rounded edge, raised rim, optional relief normal map or raised mark."""
    e = t * .42
    prof = [(0, t / 2 - .012), (r * .86, t / 2 - .012), (r * .885, t / 2)]
    for i in range(9):
        a = math.pi / 2 - i / 8 * math.pi / 2; prof.append((r - e + math.cos(a) * e, t / 2 - e + math.sin(a) * e))
    for i in range(1, 9):
        a = -i / 8 * math.pi / 2; prof.append((r - e + math.cos(a) * e, -t / 2 + e + math.sin(a) * e))
    prof += [(r * .885, -t / 2), (r * .86, -t / 2 + .012), (0, -t / 2 + .012)]
    ob = lathe(prof, name, face, parent, seg=192)
    if normal_img and face: image_normal(face, normal_img, scale=r * .86 / .86)
    if mark is not None:
        ms = logo([mark], depth=.03, bevel=.006, name=name + 'mk', mats=[mark_mat or face], parent=ob, res=3)
        for m in ms: m.rotation_euler = (0, 0, 0); m.scale = (r * .95, r * .95, 1); m.location = (0, 0, t / 2 - .012 + .012)
    return ob

# ---------------------------------------------------------------- studio
def emitter_plane(size, loc, rot, strength, col=(1, 1, 1), name='softbox', grad=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=.5); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); link(ob); ob.location = loc; ob.rotation_euler = [math.radians(a) for a in rot]; ob.scale = (*size, 1)
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    o = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = strength
    if grad:
        tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB')
        cr.color_ramp.elements[0].position = grad[0]; cr.color_ramp.elements[0].color = (0, 0, 0, 1)
        cr.color_ramp.elements[1].position = grad[1]; cr.color_ramp.elements[1].color = (*col, 1)
        nt.links.new(tc.outputs['Generated'], sep.inputs['Vector']); nt.links.new(sep.outputs['Y'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], em.inputs['Color'])
    else:
        em.inputs['Color'].default_value = (*col, 1)
    nt.links.new(em.outputs[0], o.inputs['Surface']); me.materials.append(m)
    ob.visible_camera = False; ob.visible_shadow = False
    return ob

def flag(size, loc, rot, name='flag'):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=.5); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); link(ob); ob.location = loc; ob.rotation_euler = [math.radians(a) for a in rot]; ob.scale = (*size, 1)
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; P = nt.nodes['Principled BSDF']
    P.inputs['Base Color'].default_value = (.004, .005, .007, 1); P.inputs['Roughness'].default_value = 1
    # soft edges: alpha falls off toward the border, so reflections never show a hard rectangle
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (-.5, -.5, 0); mp.inputs['Scale'].default_value = (2, 2, 1)
    gr = nt.nodes.new('ShaderNodeTexGradient'); gr.gradient_type = 'QUADRATIC_SPHERE'
    nt.links.new(tc.outputs['Generated'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], gr.inputs['Vector'])
    nt.links.new(gr.outputs['Fac'], P.inputs['Alpha']); me.materials.append(m)
    ob.visible_camera = False; ob.visible_shadow = False; ob.visible_diffuse = False; ob.visible_transmission = True
    return ob

def area(name, loc, target, size, energy, col=(1, 1, 1), sy=None):
    L = bpy.data.lights.new(name, 'AREA'); L.energy = energy; L.color = col; L.shape = 'RECTANGLE'; L.size = size; L.size_y = sy or size
    ob = bpy.data.objects.new(name, L); link(ob); ob.location = loc
    d = Vector(target) - Vector(loc); ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return ob

def studio(mode='light', scale=1.0):
    """light: bright neutral studio for white sections. dark: low-key studio with cool rims for sable sections."""
    sc = bpy.context.scene
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
    s = scale
    if mode == 'light':
        bg.inputs['Color'].default_value = (.62, .65, .7, 1); bg.inputs['Strength'].default_value = .32
        area('key', (-3.2 * s, -2.4 * s, 4.6 * s), (0, 0, 0), 2.6 * s, 900 * s * s, (1, .985, .97))
        flag((3 * s, 7 * s), (4.2 * s, .5 * s, 1.5 * s), (0, -70, 0)); flag((2.2 * s, 7 * s), (-4.6 * s, 1.5 * s, 1.2 * s), (0, 75, 0))
        flag((8 * s, 2 * s), (0, 4.5 * s, .8 * s), (80, 0, 0))
        area('fill', (3.6 * s, -2.8 * s, 2.2 * s), (0, 0, .2), 4 * s, 160 * s * s, (.92, .95, 1))
        area('rim', (1.2 * s, 3.8 * s, 2.6 * s), (0, 0, .3), 2.2 * s, 260 * s * s, (.9, .94, 1))
        emitter_plane((9 * s, 6 * s), (0, 0, 6 * s), (0, 0, 0), 2.2)
        emitter_plane((6 * s, 3 * s), (-6 * s, 0, 2 * s), (0, 90, 0), 1.2, grad=(.1, .9))
        emitter_plane((2.4 * s, 6 * s), (5.5 * s, -1 * s, 2 * s), (0, -90, 0), .9)
    else:
        bg.inputs['Color'].default_value = (.008, .01, .016, 1); bg.inputs['Strength'].default_value = 1
        area('key', (-3 * s, -2.2 * s, 4.4 * s), (0, 0, 0), 2.6 * s, 380 * s * s, (.96, .97, 1))
        area('rimL', (-3.6 * s, 3.2 * s, 1.6 * s), (0, 0, .4), 1.2 * s, 340 * s * s, (.6, .72, 1), 3 * s)
        area('rimR', (3.8 * s, 2.6 * s, 1.8 * s), (0, 0, .4), 1.0 * s, 300 * s * s, (.75, .82, 1), 3 * s)
        area('fill', (2.8 * s, -3.4 * s, 1.2 * s), (0, 0, .3), 3 * s, 60 * s * s, (.8, .86, 1))
        emitter_plane((8 * s, 4 * s), (0, 0, 6 * s), (0, 0, 0), 1.0, (.85, .9, 1), grad=(.0, 1.0))
        emitter_plane((1.0 * s, 6 * s), (-5 * s, 1 * s, 2 * s), (0, 90, 0), 2.5, (.7, .8, 1))
        emitter_plane((1.0 * s, 6 * s), (5 * s, 1 * s, 2 * s), (0, -90, 0), 2.0, (.8, .86, 1))

def catcher(size=30, z=0):
    me = bpy.data.meshes.new('floor'); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=size / 2); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new('floor', me); link(ob); ob.location = (0, 0, z); ob.is_shadow_catcher = True
    m = bpy.data.materials.new('floor'); m.use_nodes = True; me.materials.append(m)
    return ob

def camera(loc, target, lens=50, ortho=None, shift=(0, 0)):
    sc = bpy.context.scene
    cd = bpy.data.cameras.new('cam'); cd.lens = lens; cd.shift_x, cd.shift_y = shift
    if ortho: cd.type = 'ORTHO'; cd.ortho_scale = ortho
    cam = bpy.data.objects.new('cam', cd); link(cam); sc.camera = cam
    cam.location = loc; d = Vector(target) - Vector(loc); cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return cam

def render_setup(w, h, samples=96, transparent=True, view=None):
    view = view or os.environ.get('ARG_VIEW', 'AgX')
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    pr = bpy.context.preferences.addons['cycles'].preferences
    for t in ('CUDA',):
        try: pr.compute_device_type = t; pr.get_devices(); break
        except Exception: pass
    for d in pr.devices: d.use = (d.type != 'CPU')
    sc.cycles.device = 'GPU'; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    try: sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception: pass
    sc.cycles.max_bounces = 16; sc.cycles.transmission_bounces = 16; sc.cycles.glossy_bounces = 8
    sc.render.film_transparent = transparent
    try: sc.cycles.film_transparent_glass = True; sc.cycles.film_transparent_roughness = .2
    except Exception: pass
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = view
    try: sc.view_settings.look = 'AgX - Punchy' if view == 'AgX' else 'None'
    except Exception: pass
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    sc.render.image_settings.color_depth = '8'
    sc.render.use_persistent_data = True

def args():
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    return a

def render_frames(update, n, outdir, start=0, end=None, still=False):
    sc = bpy.context.scene; os.makedirs(outdir, exist_ok=True)
    end = n if end is None else end
    for f in range(start, end):
        t = f / n
        update(t, f)
        sc.render.filepath = os.path.join(outdir, f'f{f:04d}.png')
        bpy.ops.render.render(write_still=True)
        print('FRAME', f, flush=True)
        if still: break
