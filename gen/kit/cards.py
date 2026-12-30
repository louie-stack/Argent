"""Product card scenes: trade (two coins change places), earn (a full bowl, yield rising out of it), launch (a blank gets struck).
Round 18: pool (the Earn film's pool, filling) and create (a new pool is opened) replace earn and launch on the page.
usage: blender -b -P cards.py -- <trade|earn|launch|pool|create> <outdir> <frames> [still|anim] [samples] [w] [h] [frame,frame..]"""
import sys, os, math, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, bpy
from mathutils import Vector
a = kit.args(); which, OUT, N = a[0], os.path.abspath(a[1]), int(a[2]); still = len(a) > 3 and a[3] == 'still'
SAMPLES = int(a[4]) if len(a) > 4 else 40; W = int(a[5]) if len(a) > 5 else 1080; H = int(a[6]) if len(a) > 6 else 900
if which in ('pool', 'create') and not still: W, H, SAMPLES = 864, 720, 30      # the size of the Trade loop: plenty for the card, and half the render time
FR = [int(x) for x in a[7].split(',')] if len(a) > 7 else [0]
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')).replace(os.sep, '/')
IMG = ROOT + '/v2/img/'; TOK = ROOT + '/gen/tok/'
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
elif which in ('pool', 'create'):
    # the pool from the films: a ceramic dish, a dark floor, a ring of light in the rim. Same footprint as the trade plinth.
    RD, FLOOR = 1.5, -.045; k_ = RD / 1.03
    def dish(parent):
        P = [(0, -.2), (1.0 * k_, -.2), (1.03 * k_, -.165), (1.03 * k_, .115), (1.018 * k_, .143), (1.0 * k_, .155), (.93 * k_, .155), (.912 * k_, .143), (.9 * k_, .115), (.885 * k_, FLOOR), (.86 * k_, FLOOR - .01), (0, FLOOR - .01)]
        kit.lathe(P, 'dish', WHITE, parent, seg=280)
        fm, nt, B = kit._mat('well'); kit._set(B, **{'Base Color': (.010, .013, .021, 1), 'Roughness': .42, 'Specular IOR Level': .16}); kit.cylinder(.882 * k_, .02, 200, name='well', mat=fm, parent=parent, loc=(0, 0, FLOOR - .01))
        # the ring: a light that can be part of the way round. value 0..1, from the front, both ways
        m, nt, B = kit._mat('ring'); kit._set(B, **{'Base Color': (.05, .065, .12, 1), 'Roughness': .4, 'Specular IOR Level': .2}); B.inputs['Emission Color'].default_value = (.045, .12, 1, 1); N_ = nt.nodes.new
        tc = N_('ShaderNodeTexCoord'); g = N_('ShaderNodeTexGradient'); g.gradient_type = 'RADIAL'; mp = N_('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.pi / 2); nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], g.inputs['Vector'])
        def M(op, a, b=None):
            n = N_('ShaderNodeMath'); n.operation = op
            for i, v in enumerate((a, b)):
                if v is None: continue
                if hasattr(v, 'node'): nt.links.new(v, n.inputs[i])
                else: n.inputs[i].default_value = v
            return n.outputs[0]
        val = N_('ShaderNodeValue'); amp = N_('ShaderNodeValue'); d = M('MULTIPLY', M('ABSOLUTE', M('SUBTRACT', g.outputs['Fac'], .5)), 2.0)      # 0 at the front, 1 at the back
        on = N_('ShaderNodeMapRange'); on.inputs['From Min'].default_value = -.02; on.inputs['From Max'].default_value = .02; nt.links.new(M('SUBTRACT', M('SUBTRACT', M('MULTIPLY', val.outputs[0], 1.06), .03), d), on.inputs['Value'])
        nt.links.new(M('MULTIPLY', on.outputs['Result'], amp.outputs[0]), B.inputs['Emission Strength'])
        kit.lathe([(.935 * k_, .1545), (.937 * k_, .159), (.992 * k_, .159), (.994 * k_, .1545)], 'ring', m, parent, seg=280)
        def ring(v, a=3.4): val.outputs[0].default_value = v; amp.outputs[0].default_value = a
        return ring
    AZc = struck('az', TOK + 'tok_zkltc_n_bl.png', 1, AZM, .24)
    if which == 'pool':
        d0 = kit.empty('d0'); ring = dish(d0); r, th = .262, .068; random.seed(9)
        AZs = struck('azs', TOK + 'tok_zkltc_n_bl.png', r, AZM, .24); AGs = struck('ags', TOK + 'tok_usdc_n_bl.png', r, rough=.2)
        spots = [(.33, y) for y in (-.87, -.29, .29, .87)] + [(.90, y) for y in (-.31, .31)]; stacks = []; order = []
        for s_, mat in ((-1, AZs), (1, AGs)):
            for i, (x, y) in enumerate(spots):
                base, add = random.choice((1, 2, 2)), random.choice((2, 3, 3)); cs = []
                me = kit.coin_reeded(r, th, 'c', mat, reeds=64)
                for j in range(base + add):
                    c = me if j == 0 else me.copy()      # copy(), not a new object on the same mesh: that one loses the smoothing and shades differently
                    if j: kit.link(c)
                    cs.append(c)
                stacks.append(dict(x=s_ * x, y=y, base=base, add=add, cs=cs, i=len(stacks)))
        for lv in range(3):
            q = [s for s in stacks if s['add'] > lv]; random.shuffle(q); order += [(s, s['base'] + lv) for s in q]
        when = {(s['i'], j): .02 + .60 * n / len(order) for n, (s, j) in enumerate(order)}; rj = lambda *k: random.Random(str(k)).random()
        cam = ((0, -6.35, 3.62), (0, 0, .50), 58)
        def update(t, f):
            sink = ease((t - .80) / .18)
            for s in stacks:
                for j, c in enumerate(s['cs']):
                    lv = j % s['add']; jx, jy, an = (rj(s['i'], lv, 1) - .5) * .022, (rj(s['i'], lv, 2) - .5) * .022, rj(s['i'], lv, 3) * 6.28
                    z = FLOOR + th * (j + .5) - sink * s['add'] * th; c.hide_render = z < FLOOR - th * .6
                    if j < s['base']: c.location = (s['x'] + jx, s['y'] + jy, z); c.rotation_euler = (0, 0, an); continue
                    u = (t - when[(s['i'], j)]) / .155
                    if u <= 0: c.hide_render = True; continue
                    k = min(1, u); e = 1 - (1 - k) ** 1.6; q = 1 - e; a = rj(s['i'], j, 5) * 6.28; R = 2.0 + rj(s['i'], j, 6) * .8
                    c.location = (s['x'] + jx + math.cos(a) * R * q, s['y'] + jy + (math.sin(a) * .7 + .15) * R * q, z + (1 - k * k) * (2.5 + rj(s['i'], j, 7) * .5))
                    c.rotation_euler = (q * (4 + 3 * rj(s['i'], j, 8)), q * 2.2, an + q * 3)
            ring(1, 1.9 + 2.2 * math.exp(-((t - .72) / .07) ** 2))
    else:
        r, th = .575, .115; YS = struck('ys', TOK + 'tok_yours_n_bl.png', r, rough=.3); LS = struck('ls', TOK + 'tok_zkltc_n_bl.png', r, AZM, .24)
        A_, B_ = kit.empty('A'), kit.empty('B'); ra, rb_ = dish(A_), dish(B_); C1 = kit.coin_reeded(r, th, 'C1', YS); C2 = kit.coin_reeded(r, th, 'C2', LS)
        tr = [(kit.coin_reeded(.25, .05, f'ti{i}', struck(f'ti{i}', TOK + 'tok_zkltc_n_bl.png', .25, AZM, .24), reeds=60), kit.coin_reeded(.25, .05, f'to{i}', struck(f'to{i}', TOK + 'tok_yours_n_bl.png', .25, rough=.24), reeds=60)) for i in range(3)]
        cam = ((0, -6.35, 3.62), (0, 0, .50), 58)
        def update(t, f):
            t = (t + .66) % 1; T_ = t
            for i, (ci, co) in enumerate(tr):
                a_ = .47 + i * .075; u = (t - a_) / .15; v = (t - a_ - .075) / .16; y_ = (-.12, .22, .02)[i]
                ci.hide_render = not 0 < u < 1; co.hide_render = not 0 < v < 1; u, v = min(1, max(0, u)), min(1, max(0, v))
                ci.location = (3.1 - 2.45 * u, y_, .22 + 1.5 * (1 - u) + .95 * 4 * u * (1 - u) * .5); ci.rotation_euler = (math.radians(66) - u * 1.1, 0, -.5 + u * 2.2)
                co.location = (-.65 - 2.45 * v, y_, .22 + 1.5 * v + .95 * 4 * v * (1 - v) * .5); co.rotation_euler = (math.radians(3) + v * 1.1, 0, .3 + v * 2.2)
            out = ease((t - .79) / .21); A_.location.x = -6.2 * out; B_.location.x = 6.2 * (1 - out); B_.scale = (1, 1, 1)
            rb_(0, 0); ra(ease((t - .30) / .17), 1.9 + 3.0 * math.exp(-((t - .47) / .05) ** 2))
            for c, s, t0 in ((C1, -1, .02), (C2, 1, .09)):
                k = min(1, max(0, (t - t0) / .23)); c.hide_render = k <= 0; e = 1 - (1 - k) ** 2.2
                down = k ** 2.4; tilt = 1 - ease((k - .18) / .74)
                c.location = (s * (.612 + .5 * (1 - e)) + A_.location.x, 0 - .25 * (1 - e), FLOOR + th / 2 + (1 - down) * 2.9)
                c.rotation_euler = (math.radians(82) * tilt, 0, s * (1 - e) * 1.6)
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
if which == 'pool' or which == 'create':
    # flat coins look back past the set, so what stands there is what they show: one soft grey panel instead of the bare rim lamp
    for o in bpy.data.objects:
        if o.name.startswith('rim') and o.type == 'LIGHT': o.visible_glossy = False
    kit.emitter_plane((16, 7), (0, 7.5, 3.4), (-90, 0, 0), .82, (.93, .96, 1), grad=(.0, 1.0))
if which != 'launch': kit.catcher(z=-.2)
kit.camera(*cam[:2], lens=cam[2]); kit.render_setup(W, H, SAMPLES)
if still:
    os.makedirs(OUT, exist_ok=True)
    for f in FR: update(f / N, f); sc.render.filepath = os.path.join(OUT, f'f{f:04d}.png'); bpy.ops.render.render(write_still=True); print('FRAME', f)
else: kit.render_frames(update, N, OUT, *map(int, os.environ.get('RANGE', f'0,{N}').split(',')))
