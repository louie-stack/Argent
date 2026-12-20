"""Native vs passing through. Same white ceramic hub, same camera, two stories.
out:  three clear glass pipes run out of the hub and off the card; silver beads leave through them.
in:   a closed glass ring around the hub; azure beads circulate inside it and never leave.
usage: blender -b -P native.py -- <out|in> <outdir> <frames> [still|anim] [samples] [w] [h]"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, bpy
from mathutils import Vector

a = kit.args(); MODE, OUT, N = a[0], a[1], int(a[2]); still = len(a) > 3 and a[3] == 'still'
SAMPLES = int(a[4]) if len(a) > 4 else 64; W = int(a[5]) if len(a) > 5 else 1200; H = int(a[6]) if len(a) > 6 else 620
sc = kit.reset()
WHITE = kit.white('w', rough=.28); GLASS = kit.glass('g'); SILVER = kit.silver('s', rough=(.06, .14)); BLUE = kit.blue()
BEADB = kit.blueglass('bb'); GLOW = kit.glow('glow', 4.5)

Z = .19     # pipes leave from the middle of the hub's side wall
hub = kit.lathe([(0, 0), (.86, 0), (.92, .05), (.93, .33), (.88, .4), (.6, .42), (.56, .48), (0, .48)], 'hub', WHITE, seg=200)
NB = 22
if MODE == 'out':
    dirs = [math.radians(a_) for a_ in (165, 35, -55)]
    for i, d in enumerate(dirs):
        # the pipe starts deep inside the opaque hub, so the joint is hidden in the wall: it grows out of the side
        p = kit.lathe([(0, 0), (.075, 0), (.075, 7.3), (0, 7.3)], f'p{i}', GLASS, seg=64)
        p.rotation_euler = (0, math.radians(90), d); p.location = (math.cos(d) * .5, math.sin(d) * .5, Z)
        # moulded flare: the hub's ceramic sweeps out into a soft socket around the pipe (concave fillet)
        fl = [(.075, .2)] + [(.075 + .07 * (1 - math.sin(math.pi / 2 * k / 10)) ** 2, .2 * k / 10) for k in range(10, -1, -1)][1:] + [(.06, -.05), (.06, .2)]
        fl = [(.15, -.05), (.15, 0)] + [(.075 + .075 * (1 - k / 12) ** 2.2, .16 * k / 12) for k in range(13)] + [(.075, .16), (.07, .16), (.07, -.05)]
        so = kit.lathe(fl, f'fl{i}', WHITE, seg=64)
        so.rotation_euler = (0, math.radians(90), d); so.location = (math.cos(d) * .9, math.sin(d) * .9, Z)
    cap = kit.sphere(.2, 'cap', SILVER, loc=(0, 0, .48), seg=48); cap.scale = (1, 1, .55)
    beads = [kit.sphere(.055, f'b{i}', SILVER, seg=24) for i in range(NB)]
else:
    Rr = 1.95
    loop = kit.torus(Rr, .13, 'loop', GLASS, loc=(0, 0, Z), seg=(260, 40))
    cap = kit.sphere(.2, 'cap', BLUE, loc=(0, 0, .48), seg=48); cap.scale = (1, 1, .55)
    kit.torus(.72, .014, 'glowring', GLOW, loc=(0, 0, .422), seg=(200, 10))
    BB = kit.blue('beadblue', rough=.12); BB.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (*kit.AZ, 1); BB.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .6
    beads = [kit.sphere(.075, f'b{i}', BB, seg=24) for i in range(26)]

kit.studio('light', 1.3)
kit.catcher()
D, el = 9.6, math.radians(26)
kit.camera((0, -D * math.cos(el), D * math.sin(el) + .2), (0, 0, .2), lens=50)
kit.render_setup(W, H, SAMPLES)

def update(t, f):
    for i, b in enumerate(beads):
        if MODE == 'out':
            pi = i % 3; d = [math.radians(a_) for a_ in (165, 35, -55)][pi]
            u = (t * 1 + (i // 3) / (NB / 3) + pi * .11) % 1
            rr = .9 + u * 6.0
            b.location = (math.cos(d) * rr, math.sin(d) * rr, Z)
            s_ = min(1, u / .04); b.scale = (s_, s_, s_)
        else:
            ang = t * math.tau + i / len(beads) * math.tau
            b.location = (math.cos(ang) * Rr, math.sin(ang) * Rr, Z)

kit.render_frames(update, N, OUT, still=still)
