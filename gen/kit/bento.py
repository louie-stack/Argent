"""Trust icons (stills), same set: white ceramic, azure lacquer, silver.
pools: two interlocking pool discs | lock: azure padlock, silver shackle | check: ceramic badge, raised azure tick
shield: ceramic shield with an azure inlay
usage: blender -b -P bento.py -- <which> <out.png> [samples] [res]"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, bpy

a = kit.args(); W, OUTP = a[0], a[1]; SAMPLES = int(a[2]) if len(a) > 2 else 96; RES = int(a[3]) if len(a) > 3 else 440
sc = kit.reset()
WHITE, BLUE, SILVER = kit.white(rough=.28), kit.blue(), kit.silver(rough=(.06, .14))

def rrect(w, h, r, n=10, cx=0, cy=0):
    pts = []
    for (qx, qy, a0) in [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]:
        for i in range(n + 1):
            t = math.radians(a0 + 90 * i / n); pts.append((cx + qx + r * math.cos(t), cy + qy + r * math.sin(t)))
    return pts
def circle(r, n=96, cx=0, cy=0): return [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
def flat(ob, z=0):           # logo() stands pieces up; lay one flat on the floor
    ob.rotation_euler = (0, 0, 0); ob.location.z = z

H = .8
if W == 'pools':
    d1 = kit.lathe([(0, 0), (.8, 0), (.86, .04), (.87, .2), (.82, .26), (0, .26)], 'd1', WHITE, seg=200); d1.location = (-.42, .1, 0)
    d2 = kit.lathe([(0, 0), (.8, 0), (.86, .04), (.87, .2), (.82, .26), (0, .26)], 'd2', BLUE, seg=200); d2.location = (.42, -.1, .32)
    d2.rotation_euler = (math.radians(-8), math.radians(10), 0)
    kit.torus(.62, .014, 'r1', kit.glow('g', 3), loc=(-.42, .1, .265), seg=(160, 10))
    H = .6
elif W == 'lock':
    body = kit.logo([[rrect(1.3, 1.0, .22)]], depth=.5, bevel=.05, name='body', mats=[BLUE])[0]; body.location = (0, 0, .5)
    kit.torus(.42, .085, 'shackle', SILVER, loc=(0, 0, 1.0), seg=(120, 28), arc=(0, math.pi), rot=(math.radians(90), 0, 0))
    for sx in (-.42, .42): kit.cylinder(.085, .3, name='leg', mat=SILVER, loc=(sx, 0, .95))
    kh = kit.logo([[circle(.11)], [[(-.05, -.05), (.05, -.05), (.035, -.3), (-.035, -.3)]]], depth=.04, bevel=.01, name='kh', mats=[WHITE])
    for o in kh: o.location = (0, -.3, .55)
    H = 1.3
elif W == 'check':
    badge = kit.lathe([(0, 0), (.76, 0), (.8, .05), (.8, .14), (.75, .2), (.64, .2), (.62, .17), (0, .17)], 'badge', WHITE, seg=220)
    badge.rotation_euler = (math.radians(78), 0, 0); badge.location = (0, .1, .8)
    tick = kit.logo([[[(x * .8, y * .8) for x, y in [(-.48, .02), (-.33, .17), (-.12, -.05), (.36, .43), (.51, .28), (-.12, -.35)]]]], depth=.14, bevel=.03, name='tick', mats=[BLUE])[0]
    tick.parent = badge; tick.rotation_euler = (0, 0, 0); tick.location = (0, 0, .2)
    H = 1.0
else:   # shield
    sh = []
    for i in range(41):
        t = i / 40; x = -.75 + 1.5 * t
        sh.append((x, .7 + .06 * math.cos(math.pi * (t - .5))))      # gently domed top
    for i in range(1, 40):
        t = i / 40; ang = math.pi * t
        x = .75 * math.cos(ang * .5) ; y = -.95 * math.sin(ang * .5)
    sh = sh + [(.75 * (1 - k / 30) ** .6, .1 - 1.1 * (k / 30) ** 1.4) for k in range(1, 31)]
    sh = sh + [(-x, y) for (x, y) in reversed(sh[41:-1])]
    s1 = kit.logo([[sh]], depth=.28, bevel=.05, name='sh', mats=[WHITE])[0]; s1.location = (0, 0, 1.08)
    inner = [(x * .72, y * .72 + .03) for (x, y) in sh]
    s2 = kit.logo([[inner]], depth=.1, bevel=.025, name='shi', mats=[BLUE])[0]; s2.location = (0, -.13, 1.08)
    H = 1.1

kit.studio('light', 1.2)
kit.catcher()
D, el, az = 6.0, math.radians(22), math.radians(-24)      # three-quarter view: shows depth on every piece
kit.camera((-D * math.cos(el) * math.sin(az), -D * math.cos(el) * math.cos(az), D * math.sin(el) + .55), (0, 0, .55), lens=60)
kit.render_setup(RES, RES, SAMPLES)
sc.render.filepath = OUTP; bpy.ops.render.render(write_still=True); print('OK', W)
