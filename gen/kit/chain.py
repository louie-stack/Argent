"""Chain icons: Litecoin (silver Litecoins, one stood up), LitVM (3D mark), Argent (3D mark).
usage: blender -b -P chain.py -- <which> <outdir> <frames> [still] [samples]"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from mathutils import Vector

which, outdir, N = kit.args()[0], kit.args()[1], int(kit.args()[2])
still = len(kit.args()) > 3 and kit.args()[3] == 'still'
samples = int(kit.args()[4]) if len(kit.args()) > 4 else 64
sc = kit.reset()
WHITE, SILVER, BLUE = kit.white(), kit.silver(rough=(.08, .16)), kit.blue()
root = kit.empty('root')

if which == 'ltc':
    r, t = .56, .115
    face = kit.coin_metal('coin', rough=.12, reeds=0, rings=520)
    coins = []
    offs = [(0, 0, 0), (.02, -.015, .6), (-.018, .012, 1.4), (.012, .008, 2.1), (-.006, .012, -.35)]
    SX = -.62
    for k, (dx, dy, rz) in enumerate(offs):
        top = k == len(offs) - 1
        c_ = kit.coin_reeded(r, t, f'c{k}', face, parent=root, mark=kit.LOGOS['ltc'] if top else None, mark_mat=BLUE)
        c_.location = (SX + dx, dy, t / 2 + k * t); c_.rotation_euler = (0, 0, rz); coins.append(c_)
        for ch in c_.children: ch.scale = (r * 1.02, r * 1.02, 1)
    # the stood-up coin: upright on its edge, clear of the stack, face turned to camera
    stand = kit.coin_reeded(r * 1.08, t, 'stand', face, parent=root, mark=kit.LOGOS['ltc'], mark_mat=BLUE)
    for ch in stand.children: ch.scale = (r * 1.08 * 1.02, r * 1.08 * 1.02, 1)
    stand.rotation_euler = (math.radians(90), 0, math.radians(18))
    stand.location = (.66, .18, r * 1.08 + .001)
    base_rz, H = math.radians(-6), .95
elif which == 'litvm':
    obs = kit.logo(kit.LOGOS['litvm'], depth=.3, bevel=.028, name='lv', mats=[WHITE, BLUE], parent=root)
    for o in obs: o.location = (0, 0, .5)
    base_rz, H = math.radians(-22), 1.0
else:
    # official mark: the A in brushed silver, the swoosh laid over it in azure lacquer (a touch proud)
    obs = kit.logo([kit.LOGOS['argent'][0]], depth=.24, bevel=.02, name='ag', mats=[SILVER], parent=root)
    obs += kit.logo([kit.LOGOS['argent'][1]], depth=.32, bevel=.022, name='sw', mats=[BLUE], parent=root)
    for o in obs: o.location = (0, 0, .5)
    base_rz, H = math.radians(-10), 1.0
    root.scale = (1.22, 1.22, 1.22)

kit.studio('light')
if which == 'ltc':   # a soft card high behind camera: coin faces mirror it bright instead of the black flags
    kit.emitter_plane((4.5, 1.6), (-.4, 2.8, 2.6), (-47, 0, 0), 2.6, (1, 1, 1))
kit.catcher()
D, el = (5.6 if which == 'ltc' else 4.6), math.radians(27 if which == 'ltc' else 20)
kit.camera((0, -D * math.cos(el), D * math.sin(el) + H * .45), (0, 0, H * .45), lens=60)
kit.render_setup(560, 480, samples)

# a narrow light strip that travels across the set once per loop: a glint, not a turn
glint = kit.emitter_plane((.6, 5), (-6, -2.8, 1.2), (90, 0, 0), 40, (1, 1, 1), name='glint')
if which == 'litvm':
    blue_piece = obs[1]; b0 = blue_piece.location.copy()

def update(t, f):
    ph = 2 * math.pi * t
    root.rotation_euler = (0, 0, base_rz)
    e = .5 - .5 * math.cos(math.pi * min(1, t / .55))           # glint crosses in the first 55% then rests off-frame
    glint.location = (-6 + 12 * e, -2.8, 1.2)
    if which == 'argent':
        root.location = (0, 0, .05 * math.sin(ph))
    elif which == 'litvm':
        k = max(0, math.sin(math.pi * min(1, max(0, (t - .5) / .45)))) ** 2   # slides out, then clicks home
        blue_piece.location = (b0.x + .1 * k, b0.y, b0.z + .1 * k)

kit.render_frames(update, N, outdir, still=still)
