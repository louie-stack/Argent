"""Round 20 tokens: five coins told apart by material and outline, not by small print. One symbol each, no lettering.
ltc = Litecoin blue with the white L; zkltc = the same coin in clear blue glass; arg = silver; vearg = that same silver coin held inside a blue padlock; litvm = black glass in a steel frame, the blue piece lit (round 22).
usage: blender -b -P tokens.py -- <which> <out dir> <size> <samples>"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, bpy
which, out, S, N = kit.args()[0], kit.args()[1], int(kit.args()[2]), int(kit.args()[3])
sc = kit.reset(); root = kit.empty('root'); R, T = 1.0, .2
lin = lambda h: tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)))
def lacquer(name, col, rough=.3, metal=0, coat=.6):
    m, nt, P = kit._mat(name); kit._set(P, **{'Base Color': (*col, 1), 'Roughness': rough, 'Metallic': metal, 'Coat Weight': coat, 'Coat Roughness': .08}); return m
WHITE, SILVER = kit.white(rough=.28), kit.coin_metal('sil', col=(.9, .92, .95), rough=.17, reeds=0, rings=300)
kit._set(WHITE.node_tree.nodes['Principled BSDF'], **{'Base Color': (.95, .96, .98, 1), 'Emission Color': (1, 1, 1, 1), 'Emission Strength': .22})
BRIGHT = kit.white('bright', rough=.25); kit._set(BRIGHT.node_tree.nodes['Principled BSDF'], **{'Base Color': (1, 1, 1, 1), 'Emission Color': (1, 1, 1, 1), 'Emission Strength': .55})
def body(face, r=R):      # a milled edge, a rounded rim, and a field that is very slightly domed so it catches a sweep of light
    dome = [(r * .80 * k / 28, T / 2 - .022 + .030 * (1 - (k / 28) ** 2)) for k in range(29)]; rim = [(r * .825, T / 2 - .012), (r * .845, T / 2 + .012), (r * .87, T / 2 + .022), (r * .93, T / 2 + .022), (r * .965, T / 2 + .012), (r * .985, T / 2 - .012)]
    band = [(r, T / 2 - .03 - k * (T - .06) / 6) for k in range(7)]; prof = dome + rim + band + [(r * .97, -T / 2), (0, -T / 2)]; a, b = len(dome + rim), len(dome + rim + band)
    return kit.lathe(prof, 'coin', face, root, seg=384, rfun=lambda i, j, q, z: q - (r * .02 if a <= j < b and i % 4 >= 2 else 0))
def mark(c, groups, mats, k, dy=0, h=.05, r=R, fine=False):      # raised symbol, optically centred
    pts = [p for g in groups for q in g for p in q]; x0, x1 = min(p[0] for p in pts), max(p[0] for p in pts); y0, y1 = min(p[1] for p in pts), max(p[1] for p in pts); s = k * r / max(x1 - x0, y1 - y0); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    for i, g in enumerate(groups):
        o = kit.logo([[[((x - cx) * s, (y - cy) * s + dy) for x, y in q] for q in g]], depth=h * 2 + (.03 if fine and i else 0), bevel=.003 if fine and i else .012, name=f'm{i}', mats=[mats[i]], parent=c, res=1 if fine and i else 4)[0]; o.rotation_euler = (0, 0, 0); o.location = (0, 0, T / 2 - .012)
L = kit.LOGOS
if which == 'ltc': c = body(lacquer('lb', lin('2459a8'), .24, .35)); mark(c, [L['ltc']], [WHITE], 1.12)
elif which == 'zkltc':
    g = kit.glass('g', rough=.02, tint=(.52, .66, 1.0), ior=1.48); P = g.node_tree.nodes['Principled BSDF']; kit._set(P, **{'Emission Color': (.06, .14, 1, 1), 'Emission Strength': .16, 'Coat Weight': .6})
    c = body(g); mark(c, [L['ltc']], [kit.glow('gl', 1.9, (.86, .92, 1.0))], 1.12, h=.04); kit.cylinder(.80, .012, 128, 0, 'lit', kit.glow('lt', .95, (.035, .10, 1.0)), c, (0, 0, -T / 2 + .03)); kit.torus(.90, .013, 'halo', kit.glow('hl', 7, (.2, .36, 1.0)), c, (0, 0, 0))
elif which == 'arg': c = body(SILVER); mark(c, L['argent'], [WHITE, kit.blue()], 1.16, dy=.02, fine=True)
elif which == 'vearg':      # the ARG coin, whole and unchanged, held inside a blue padlock with a steel shackle
    c = kit.empty('lock', parent=root); BL = lacquer('case', (.010, .045, .80), .2, .15, .9); r = .80; h = .19
    prof = [(.0, h - .10), (.655, h - .10), (.665, h - .02), (.685, h + .005), (.70, h + .012), (.755, h + .012), (.785, h), (.80, h - .03), (.80, -h + .03), (.785, -h), (0, -h)]
    kit.lathe(prof, 'case', BL, c, seg=256)
    k = body(SILVER, .655); k.parent = c; k.location = (0, 0, h - .085); mark(k, L['argent'], [BRIGHT, kit.blue()], 1.10, dy=.012, r=.655, fine=True)
    STEEL = kit.coin_metal('steel', col=(.9, .92, .95), rough=.13, reeds=0, rings=0); q = .40; y = .92; n = 48
    kit.tube([(-q, .5, 0), (-q, y, 0)] + [(-q * math.cos(math.pi * i / n), y + q * .96 * math.sin(math.pi * i / n), 0) for i in range(1, n)] + [(q, y, 0), (q, .5, 0)], .092, 'shackle', STEEL, c, res=24)
    for x in (-q, q):      # collars where the shackle enters the case
        o = kit.cylinder(.128, .20, 96, .025, 'collar', BL, c, (x, .72, 0)); o.rotation_euler = (math.radians(90), 0, 0)
    c.location = (0, 0, -.30)
else:      # litvm: black glass in a milled steel frame, the blue piece of the mark lit from inside
    c = kit.lathe([(.80, T / 2 - .03), (.815, T / 2 + .015), (.835, T / 2 + .03), (.93, T / 2 + .03), (.965, T / 2 + .015), (.985, T / 2 - .01)] + [(1, T / 2 - .03 - k * (T - .06) / 6) for k in range(7)] + [(.97, -T / 2), (0, -T / 2)], 'frame', kit.coin_metal('fr', col=(.86, .89, .94), rough=.15, reeds=0, rings=0), root, seg=384, rfun=lambda i, j, q, z: q - (.02 if 6 <= j < 13 and i % 4 >= 2 else 0))
    kit.lathe([(0, T / 2 - .01), (.4, T / 2 - .012), (.79, T / 2 - .022), (.812, T / 2 - .03), (.812, -T / 2 + .02)], 'glass', lacquer('bg', (.004, .007, .020), .10, .2, 1), c, seg=384)
    kit.torus(.795, .0075, 'ring', kit.glow('rg', 3.2, (.03, .13, 1.0)), c, (0, 0, T / 2 - .012))
    lit = lacquer('lit', (.004, .035, .95), .22, 0, .9); kit._set(lit.node_tree.nodes['Principled BSDF'], **{'Emission Color': (.004, .045, 1, 1), 'Emission Strength': .55})
    mark(c, L['litvm'], [BRIGHT, lit], .98, h=.06)
c.rotation_euler = (math.radians(90 - 7), 0, math.radians(-13))
kit.studio('light', 1.25)
# what the faces mirror: one long soft card up on the left that falls away to dark on the right, and a thin bright line low down
kit.emitter_plane((7, 5), (-3.2, -7, 4.2), (58, 0, -24), 3.4 if which != 'zkltc' else 2.0, grad=(.15, .95)); kit.emitter_plane((.35, 6), (1.7, -7, .2), (90, 0, 14), 5.0)
kit.camera((0, -9, .0), (0, 0, 0), ortho=2.3); kit.render_setup(S, S, N)
sc.render.filepath = os.path.join(out, which + '.png'); bpy.ops.render.render(write_still=True)
