"""The Machine: a glass vault column on a white ceramic base, capped by a ceramic collar with a lit azure slot.
Revenue arrives as azure beads through a curved glass pipe into the cap; a silver ARG coin drops through the slot
onto the stack. The stack only ever grows: it sinks into the base as coins land (locked forever). Dark studio.
Seamless loop: two coins per loop.
usage: blender -b -P machine.py -- <outdir> <frames> [still|anim] [samples] [w] [h] [frame]"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, bpy
from mathutils import Vector

a = kit.args(); OUT, N = a[0], int(a[1]); still = len(a) > 2 and a[2] == 'still'
SAMPLES = int(a[3]) if len(a) > 3 else 64; W = int(a[4]) if len(a) > 4 else 900; H = int(a[5]) if len(a) > 5 else 900
F0 = int(a[6]) if len(a) > 6 else 0
IMG = 'C:/Users/Graph/Desktop/Argent/v2/img/coin_n_bl.png'
sc = kit.reset()
WHITE = kit.white('w', rough=.26); GLASS = kit.glass('g'); BEAD = kit.glow('bead', 2.4)
FACE = kit.coin_metal('coin', rough=.16, col=(.9, .92, .95)); kit.image_normal(FACE, IMG, scale=.86, rot=0)
GLOW = kit.glow('slot', 3.2)

r, t = .5, .12
BASE_T, COL_T, CAP_Z = .62, 3.05, 3.05
TOPZ = 2.25
base = kit.lathe([(0, 0), (1.02, 0), (1.08, .05), (1.1, .4), (1.04, .56), (.9, .62), (.68, .62), (.68, .64), (0, .64)], 'base', WHITE, seg=220)
col = kit.lathe([(.7, BASE_T - .02), (.7, COL_T), (.64, COL_T), (.64, BASE_T - .02)], 'col', GLASS, seg=200)
cap = kit.lathe([(.62, CAP_Z - .02), (.92, CAP_Z - .02), (.98, CAP_Z + .05), (.98, CAP_Z + .26), (.9, CAP_Z + .34), (.62, CAP_Z + .34), (.56, CAP_Z + .3), (.56, CAP_Z - .02)], 'cap', WHITE, seg=220)
kit.torus(.59, .012, 'slot', GLOW, loc=(0, 0, CAP_Z + .31), seg=(200, 10))
kit.torus(.95, .008, 'capline', GLOW, loc=(0, 0, CAP_Z + .16), seg=(200, 8))
def pipe_at(u):
    x = -4.2 + u * (4.2 - .98); z = CAP_Z + .16 - (1 - u) ** 2 * 1.4; return (x, 0, z)
pipe_o = kit.tube([pipe_at(i / 40) for i in range(41)], .085, 'pipe', GLASS)
NB = 9; beads = [kit.sphere(.05, f'b{i}', BEAD, seg=20) for i in range(NB)]

NS = 22
stack = [kit.coin_reeded(r, t, f's{k}', FACE, reeds=90) for k in range(NS)]
drops = [kit.coin_reeded(r, t, f'd{i}', FACE, reeds=90) for i in range(2)]
SPAWN = [.1, .6]; FALL = .2

kit.studio('dark', 1.3)
# tall strips close in: crisp vertical highlights down the glass
kit.emitter_plane((.5, 6), (-2.4, -1.8, 2), (90, 0, -55), 6, (1, 1, 1))
kit.emitter_plane((.35, 6), (2.6, -1.4, 2), (90, 0, 60), 5, (.85, .9, 1))
kit.emitter_plane((3, 3), (0, -4, 4.5), (-55, 0, 0), 1.6, (1, 1, 1))
D, el = 8.6, math.radians(19)
kit.camera((-.55, -D * math.cos(el), D * math.sin(el) + 1.8), (-.55, 0, 1.8), lens=50)
kit.render_setup(W, H, SAMPLES)
sc.cycles.film_transparent_glass = False   # glass refracts the coins properly; it sits over near-black anyway

def landed_by(x): return sum(1 for s in SPAWN if x >= s + FALL)

def update(tt, f):
    nl = landed_by(tt)
    top = TOPZ - t + nl * t - 2 * t * tt
    for k, c in enumerate(stack):
        z = top - t / 2 - k * t
        c.location = (0, 0, z); c.hide_render = z < 0
        ident = k - nl; c.rotation_euler = (0, 0, .35 if ident % 2 else -.2)
    for i, (d, s) in enumerate(zip(drops, SPAWN)):
        u = (tt - s) / FALL
        if 0 <= u < 1:
            d.hide_render = False
            tau = s + FALL; land = TOPZ - t + landed_by(tau) * t - 2 * t * tau - t / 2
            z0 = CAP_Z + .4
            d.location = (0, 0, z0 + (land - z0) * u * u)
            rz = .35 if (i + 1) % 2 else -.2
            d.rotation_euler = (0, 0, rz + (1 - u) * 2.2); sc_ = min(1, u / .08); d.scale = (sc_, sc_, sc_)
        else:
            d.hide_render = True
    for i, b in enumerate(beads):
        u = (tt * 2 + i / NB) % 1
        b.location = pipe_at(u); s_ = min(1, u / .08) * (1 - max(0, (u - .92) / .08)); b.scale = (s_, s_, s_)

if still:
    update(F0 / N, F0); os.makedirs(OUT, exist_ok=True); sc.render.filepath = os.path.join(OUT, f'f{F0:04d}.png'); bpy.ops.render.render(write_still=True); print('FRAME', F0)
else:
    kit.render_frames(update, N, OUT)
