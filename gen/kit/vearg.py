"""veARG: a time-lock dial. A silver ARG coin set in a thick white ceramic bezel, tilted toward camera.
Six inset keys around the bezel light azure one month at a time, then reset. Fees arrive as six glowing
comet trails curving in from the pools. A soft light sweeps the coin. Dark studio. Seamless loop.
usage: blender -b -P vearg.py -- <outdir> <frames> [still|anim] [samples] [res] [frame]"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, bpy
from mathutils import Vector, Matrix

a = kit.args(); OUT, N = a[0], int(a[1]); still = len(a) > 2 and a[2] == 'still'
SAMPLES = int(a[3]) if len(a) > 3 else 64; RES = int(a[4]) if len(a) > 4 else 1000; F0 = int(a[5]) if len(a) > 5 else 0
IMG = 'C:/Users/Graph/Desktop/Argent/v2/img/coin_n_bl.png'
sc = kit.reset()
WHITE = kit.white('bezel', rough=.26)
FACE = kit.coin_metal('coin', rough=.16, col=(.9, .92, .95)); kit.image_normal(FACE, IMG, scale=.86, rot=0)
TILT = math.radians(46)
dial = kit.empty('dial'); dial.rotation_euler = (TILT, 0, 0)
# bezel: soft, thick ceramic ring with a recessed seat for the coin
R0, R1 = 1.06, 1.72
prof = [(R0, -.12), (R0, .16), (R0 + .03, .2), (R0 + .08, .22), (R1 - .14, .24), (R1 - .04, .2), (R1, .1), (R1, -.12), (R1 - .06, -.2), (R0 + .06, -.2), (R0, -.12)]
bez = kit.lathe(prof, 'bezel', WHITE, dial, seg=240)
seat = kit.lathe([(0, -.1), (R0 + .01, -.1), (R0 + .01, -.06), (0, -.06)], 'seat', kit.silver('seat', rough=(.3, .4), col=(.5, .53, .58), brushed=False), dial, seg=160)
coin = kit.coin_reeded(1.0, .13, 'coin', FACE, parent=dial, reeds=140); coin.location = (0, 0, .005)
# keys: six arcs inset in the bezel top, each with its own material
kmats = []
for i in range(6):
    m = bpy.data.materials.new(f'key{i}'); m.use_nodes = True; P = m.node_tree.nodes['Principled BSDF']
    P.inputs['Base Color'].default_value = (.82, .84, .88, 1); P.inputs['Metallic'].default_value = 1; P.inputs['Roughness'].default_value = .18
    P.inputs['Emission Color'].default_value = (*kit.AZ_LIGHT, 1); P.inputs['Emission Strength'].default_value = 0
    kmats.append(m)
    a0 = math.pi / 2 - (i + 1) * math.tau / 6 + .07; a1 = a0 + math.tau / 6 - .14
    kit.torus(1.39, .045, f'key{i}', m, dial, loc=(0, 0, .245), seg=(64, 20), arc=(a0, a1))
# comet trails: each a chain of glowing beads that shrink toward the tail
NK = 16
GL = [kit.glow(f'g{k}', 9 * (1 - k / NK) ** 1.5 + .3) for k in range(NK)]
comets = []
for i in range(6):
    beads = [kit.sphere(.034 * (1 - k / NK * .7), f'cm{i}_{k}', GL[k], seg=16) for k in range(NK)]
    comets.append(beads)

kit.studio('dark', 1.3)
# a big soft card behind the camera so the coin face reads bright silver; it sweeps slowly
sweep = kit.emitter_plane((4.5, 3.2), (0, -2.6, 5.6), (-24, 0, 0), 2.2, (1, 1, 1), grad=(.0, .95))
D, el = 8.0, math.radians(22)
kit.camera((0, -D * math.cos(el), D * math.sin(el) + .1), (0, 0, .1), lens=58)
kit.render_setup(RES, RES, SAMPLES)

def comet_path(i, u):
    """from a pool out at the edge of frame, a curling arc into the bezel's lit key ring"""
    ang = math.pi / 2 + i * math.tau / 6 + .5
    start = Vector((math.cos(ang) * 4.2, math.sin(ang) * 1.6 + .8, math.sin(ang * 2) * .9 + .6))
    end_local = Vector((math.cos(ang - .9) * 1.39, math.sin(ang - .9) * 1.39, .3))
    end = dial.matrix_world @ end_local
    mid = (start + end) / 2 + Vector((0, -.8, 1.0))
    v = (1 - u) ** 2 * start + 2 * (1 - u) * u * mid + u * u * end
    return v

def update(t, f):
    dial.matrix_world  # ensure matrices
    bpy.context.view_layer.update()
    sweep.location = (math.sin(t * math.tau) * 1.8, -2.6, 5.6)
    for i, m in enumerate(kmats):
        on = max(0, min(1, (t * 6 / .8 - i) * 1.6)) if t < .88 else max(0, 1 - (t - .88) / .1)
        P = m.node_tree.nodes['Principled BSDF']
        P.inputs['Emission Strength'].default_value = on * 2.2
        P.inputs['Base Color'].default_value = tuple(.82 * (1 - on) + c * on for c in (.03, .09, .9)) + (1,)
        P.inputs['Metallic'].default_value = 1 - on
    for i, beads in enumerate(comets):
        u0 = (t * 2 + i / 6) % 1
        for k, b in enumerate(beads):
            u = u0 - k * .007
            if u < 0 or u > 1: b.hide_render = True; continue
            b.hide_render = False; b.location = comet_path(i, u)
            s = min(1, u / .1) * (1 - max(0, (u - .9) / .1)); b.scale = (s, s, s)

if still:
    update(F0 / N, F0); sc.render.filepath = os.path.join(OUT, f'f{F0:04d}.png'); os.makedirs(OUT, exist_ok=True); bpy.ops.render.render(write_still=True); print('FRAME', F0)
else:
    kit.render_frames(update, N, OUT)
