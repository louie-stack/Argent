"""Product card scenes: trade (two coins change places), earn (a full bowl, yield rising out of it), launch (a blank gets struck).
usage: blender -b -P cards.py -- <trade|earn|launch> <outdir> <frames> [still|anim] [samples] [w] [h] [frame,frame..]"""
import sys, os, math, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, bpy
from mathutils import Vector
a = kit.args(); which, OUT, N = a[0], os.path.abspath(a[1]), int(a[2]); still = len(a) > 3 and a[3] == 'still'
SAMPLES = int(a[4]) if len(a) > 4 else 40; W = int(a[5]) if len(a) > 5 else 1080; H = int(a[6]) if len(a) > 6 else 900
FR = [int(x) for x in a[7].split(',')] if len(a) > 7 else [0]
IMG = 'C:/Users/Graph/Desktop/Argent/v2/img/'; TOK = 'C:/Users/Graph/Desktop/Argent/gen/tok/'
sc = kit.reset(); WHITE = kit.white(rough=.28); BLUE = kit.blue()
AZM = (.05, .12, .86)
def struck(name, img, r=1.0, col=(.9, .92, .95), rough=.17):
    m = kit.coin_metal(name, rough=rough, col=col, reeds=0, rings=0 if img else 420)
    if img: kit.image_normal(m, img, scale=r * .875)
    return m
ease = lambda x: 0 if x <= 0 else 1 if x >= 1 else x * x * x * (x * (6 * x - 15) + 10)
def plinth(r, z=0, h=.2, parent=None):
    p = kit.lathe([(0, -h), (r - .05, -h), (r, -h + .05), (r, -.05), (r - .015, -.015), (r - .05, 0), (0, 0)], 'plinth', WHITE, parent, seg=240, loc=(0, 0, z))
    g = kit.torus(r + .001, .014, 'groove', kit.glow('grv', 2.2), parent, loc=(0, 0, z - h * .55), seg=(240, 12)); return p

if which == 'trade':
    plinth(1.5)
    A = kit.coin_reeded(.66, .13, 'A', struck('az', TOK + 'tok_zkltc_n_bl.png', .66, AZM, .24)); B = kit.coin_reeded(.66, .13, 'B', struck('ag', IMG + 'coin_n_bl.png', .66, rough=.24))
    for c in (A, B): c.data.transform(__import__('mathutils').Matrix.Scale(1, 4))
    cam = ((0, -6.4, 2.5), (0, 0, .56), 58)
    def update(t, f):
        k = (ease(min(1, (t % .5) / .36)) + (1 if t >= .5 else 0)) * math.pi
        for c, o in ((A, math.pi), (B, 0)):
            an = k + o; c.location = (math.cos(an) * .78, math.sin(an) * .62, .80 + .03 * math.sin(t * math.tau + o))
            v = math.sin(math.pi * min(1, (t % .5) / .36)) ** 2
            c.rotation_euler = (math.radians(74), 0, math.radians(-10 if math.cos(an) > 0 else 10) * (1 - v) + v * .5 * (1 if o else -1))
elif which == 'earn':
    prof = [(0, .02), (.6, .04), (.95, .16), (1.22, .42), (1.36, .74), (1.40, .80), (1.45, .82), (1.50, .80), (1.51, .75), (1.36, .36), (1.05, .05), (.72, -.1), (.66, -.2), (0, -.2)]
    bowl = kit.lathe(prof, 'bowl', WHITE, seg=200)
    kit.torus(.69, .013, 'grv', kit.glow('grv', 2.2), loc=(0, 0, -.13), seg=(200, 12))
    F = struck('ag', IMG + 'coin_n_bl.png', .4); FL = struck('lt', TOK + 'tok_ltc_n_bl.png', .4); AZ = struck('az', IMG + 'coin_n_bl.png', .27, AZM, .2)
    bpy.ops.rigidbody.world_add(); rw = sc.rigidbody_world; rw.substeps_per_frame = 12; rw.solver_iterations = 20
    def rb(o, kind, shape):
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.rigidbody.object_add(type=kind); o.select_set(False)
        o.rigid_body.collision_shape = shape; o.rigid_body.friction = .45; o.rigid_body.restitution = .05; o.rigid_body.use_margin = True; o.rigid_body.collision_margin = .002; o.rigid_body.mass = 1
    rb(bowl, 'PASSIVE', 'MESH'); random.seed(4); pile = []
    for i in range(84):
        c = kit.coin_reeded(.4, .075, f'p{i}', FL if i % 3 == 0 else F, reeds=70)
        an = i * 2.4; c.location = (math.cos(an) * .5 * ((i * .618) % 1), math.sin(an) * .5 * ((i * .618) % 1), 1.0 + i * .16); c.rotation_euler = (random.uniform(-.5, .5), random.uniform(-.5, .5), random.random() * 6); rb(c, 'ACTIVE', 'CYLINDER'); pile.append(c)
    sc.frame_end = 240; rw.point_cache.frame_end = 240
    for f in range(1, 321): sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get(); M = [c.evaluated_get(dg).matrix_world.copy() for c in pile]
    bpy.ops.rigidbody.world_remove()
    for c, m in zip(pile, M):
        c.matrix_world = m
        if m.translation.z < -.05 or m.translation.to_2d().length > 1.45: c.hide_render = True
    rise = [kit.coin_reeded(.27, .055, f'r{i}', AZ, reeds=60) for i in range(4)]
    cam = ((0, -6.8, 3.4), (0, 0, .92), 58)
    def update(t, f):
        for i, c in enumerate(rise):
            u = (t + i / 4) % 1; s = ease(u / .16) * (1 - ease((u - .8) / .2)); c.scale = (max(s, .001),) * 3; c.hide_render = s < .01
            c.location = ((-.62, .22, .64, -.2)[i] * (1 + .25 * u), (-.1, .1, -.05, -.3)[i], 1.0 + 1.35 * u)
            c.rotation_euler = (math.radians(68), 0, (u * 1.0 + i * .13) * math.tau)
else:
    # the minting line: a ceramic rail, a die that comes down once, a blank that leaves as somebody's token
    me = kit.cylinder(1, 1, 4); bpy.data.objects.remove(me)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -.13)); rail = bpy.context.object; rail.scale = (14, 1.7, .26); bpy.ops.object.transform_apply(scale=True)
    bv = rail.modifiers.new('b', 'BEVEL'); bv.width = .07; bv.segments = 6; rail.data.materials.append(WHITE); kit.smooth(rail)
    kit.tube([(-7, -.853, -.15), (7, -.853, -.15)], .013, 'ln', kit.glow('grv', 2.2))
    kit.lathe([(.80, -.01), (.80, .015), (.83, .03), (.90, .03), (.93, .015), (.93, -.01)], 'seat', kit.silver('seat', rough=(.18, .26)), seg=200)
    SF, BF = struck('st', TOK + 'tok_yours_n_bl.png', .72), struck('bl', None, rough=.2)
    S = kit.coin_reeded(.72, .13, 'S', SF); B = kit.coin_reeded(.72, .13, 'B', BF)
    die = kit.empty('die'); kit.lathe([(0, 0), (.70, 0), (.73, .03), (.73, .3), (.80, .36), (.80, .95), (.76, 1.0), (.42, 1.02), (.42, 3.4), (0, 3.4)], 'dieb', kit.silver('dies', rough=(.12, .2)), die, seg=220)
    kit.torus(.80, .03, 'band', BLUE, die, loc=(0, 0, .66), seg=(220, 16))
    gm = kit.glow('hit', 0); hit = kit.torus(.755, .016, 'hit', gm, loc=(0, 0, .13), seg=(200, 12))
    cam = ((0, -7.6, 5.0), (0, 0, .72), 56)
    def update(t, f):
        dn = ease((t - .12) / .13) if t < .3 else 1 - ease((t - .32) / .2); dn = max(0, min(1, dn))
        die.location = (0, 0, .131 + (1 - dn) * 1.3)
        hitv = max(0, 1 - abs(t - .27) / .09); gm.node_tree.nodes['Emission'].inputs['Strength'].default_value = 14 * hitv; hit.hide_render = hitv <= 0
        out = ease((t - .74) / .24); done = t >= .26
        S.hide_render = not done; S.location = (-4.4 * out, 0, .066); S.rotation_euler = (0, 0, out * 1.2)
        B.hide_render = done and t < .72; B.location = ((0 if not done else 4.4 * (1 - out)), 0, .066); B.rotation_euler = (0, 0, 0)

kit.studio('light', 1.15)
kit.emitter_plane((5, 2.2), (-.6, -3.4, 5.2), (32, 0, 0), 1.5, (1, 1, 1), grad=(.0, .95))
if which == 'trade':
    kit.flag((6, 3), (0, -6.5, 1.0), (90, 0, 0)); kit.emitter_plane((5, 1.1), (0, -6.0, 3.6), (62, 0, 0), 1.6, (1, 1, 1), grad=(.0, .95))
if which != 'launch': kit.catcher(z=-.2)
kit.camera(*cam[:2], lens=cam[2]); kit.render_setup(W, H, SAMPLES)
if still:
    os.makedirs(OUT, exist_ok=True)
    for f in FR: update(f / N, f); sc.render.filepath = os.path.join(OUT, f'f{f:04d}.png'); bpy.ops.render.render(write_still=True); print('FRAME', f)
else: kit.render_frames(update, N, OUT)
