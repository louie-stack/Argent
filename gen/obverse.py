"""Argent coin obverse: the Argent mark struck large on a mirror field, frosted, with smooth sculpted bevels.
Fine inner border, beaded ring, raised rim. Outputs:
  v2/img/coin_n.png + coin_r.png      for three.js (flipped top-to-bottom, green inverted, as the coin samples it)
  v2/img/coin_n_bl.png                upright, for Blender
"""
import numpy as np, json, os, sys
from PIL import Image, ImageDraw
from scipy import ndimage as nd

N = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
TOKEN = sys.argv[2] if len(sys.argv) > 2 else 'arg'      # arg | ltc | zkltc | litvm: one mint, one family of coins
SS = 2                                   # supersample masks, then downsample: clean anti-aliased edges
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'v2', 'img')
ys, xs = np.mgrid[0:N, 0:N]
X = (xs + .5) / N * 2 - 1; Y = 1 - (ys + .5) / N * 2
Rr = np.hypot(X, Y); TH = np.arctan2(Y, X); px = 2 / N

def mask_img(draw_fn):
    M = N * SS; im = Image.new('L', (M, M), 0); d = ImageDraw.Draw(im)
    draw_fn(d, lambda x, y: ((x + 1) / 2 * M, (1 - y) / 2 * M))
    return np.asarray(im.resize((N, N), Image.LANCZOS), np.float32) / 255

def pillow(m, width, power=.6):
    """height rises smoothly from the mask edge: a struck, rounded device with a soft shoulder"""
    # signed distance, smoothed: no stair-stepping in the bevel
    sd = (nd.distance_transform_edt(m > .5) - nd.distance_transform_edt(m <= .5)) * px
    inside = np.clip(nd.gaussian_filter(sd, 3.0 * N / 2048), 0, None)
    h = np.clip(inside / width, 0, 1)
    h = (1 - (1 - h) ** 2) ** power            # ease-out shoulder, no hard crease
    return h * np.clip(m * 1.0, 0, 1)

H = np.zeros((N, N), np.float32); dev = np.zeros((N, N), np.float32)
field = Rr < .8
H += field * (.16 - .035 * (1 - (Rr / .8) ** 2))          # mirror field, faintly dished

# the official mark (rebuilt from their X avatar in gen/logo/build.py): solids minus holes
MX = json.load(open(os.path.join(HERE, 'logo', 'mark_x.json')))
if TOKEN != 'arg':
    LG = json.load(open(os.path.join(HERE, 'kit', 'logos.json')))
    star = [[(np.cos(np.pi / 2 + i * np.pi / 5) * (1 if i % 2 == 0 else .42), np.sin(np.pi / 2 + i * np.pi / 5) * (1 if i % 2 == 0 else .42)) for i in range(10)]]
    ps = LG['litvm'][0] + LG['litvm'][1] if TOKEN == 'litvm' else star if TOKEN == 'yours' else LG['ltc']
    al = np.array([p for q in ps for p in q]); c0 = (al.max(0) + al.min(0)) / 2; ex = np.abs(al - c0).max()
    k_ = (.44 if TOKEN == 'litvm' else .5) / ex / .9
    MX = {'solids': [[((x - c0[0]) * k_, (y - c0[1]) * k_ - .035) for x, y in q] for q in ps], 'holes': []}
s = .9; cy = .035          # lifted: the A's mass sits low (wide feet), so optical centre is above the box centre
def draw_mark(d, P):
    for poly in MX['solids']: d.polygon([P(x * s, cy + y * s) for x, y in poly], fill=255)
    for poly in MX['holes']: d.polygon([P(x * s, cy + y * s) for x, y in poly], fill=0)
if TOKEN == 'usdc':          # the dollar between two arcs
    def draw_mark(d, P):
        from PIL import ImageFont
        M = N * SS; f = ImageFont.truetype(os.path.join(HERE, 'gs500.ttf'), int(M * .34)); x, y = P(0, .01)
        d.text((x, y), '$', font=f, fill=255, anchor='mm', stroke_width=int(M * .006))
        x0, y0 = P(-.5, .5); x1, y1 = P(.5, -.5)
        for a in (118, -62): d.arc([x0, y0, x1, y1], a, a + 124, fill=255, width=int(M * .036))
mk = mask_img(draw_mark)
# iron out tracing jitter: blur, then re-cut the edge with a narrow smoothstep (keeps corners crisp-ish)
H = np.maximum(H, .16 + pillow(mk, .04, .8) * .42 * (mk > .02))
dev = np.maximum(dev, mk)

# ---- struck like the reverse: fine engine-turned field, inner border, legend band, beaded border, rim ----
FONT = os.path.join(HERE, 'gs500.ttf')
from PIL import ImageFont
field_r = .745
# engine turning: very fine concentric guilloche waves in the field, behind the mark (frosted devices stay smooth)
# a soft sunburst behind the mark, like the reverse: alternating long and short rays, fading out
NR = 48
ray = (np.cos(TH * NR) * .5 + .5) ** 6
reach = np.where(np.cos(TH * NR / 2) > 0, .72, .6)
rays = ray * np.clip((reach - Rr) / .12, 0, 1) * np.clip((Rr - .12) / .1, 0, 1) * (mk < .02)
H += rays * .014
dev = np.maximum(dev, np.clip(rays * 2, 0, 1) * .25)
H = np.where((Rr > field_r) & (Rr < field_r + .01), .3, H)
band_ = (Rr >= field_r + .01) & (Rr < .905)
H = np.where(band_, .14, H)
def arc_text(text, radius, top=True, size=.07, track=1.0):
    im = Image.new('L', (N, N), 0); f = ImageFont.truetype(FONT, int(size / 2 * N))
    widths = [f.getlength(c) for c in text]; tot = sum(widths) * track; circ = radius * N / 2
    a = (np.pi / 2 + tot / circ / 2) if top else (-np.pi / 2 - tot / circ / 2)
    for c, w in zip(text, widths):
        da = w * track / circ; mid = a - da / 2 if top else a + da / 2
        g = Image.new('L', (int(w * 2 + 40), int(size / 2 * N * 1.8)), 0)
        ImageDraw.Draw(g).text((g.width / 2, g.height / 2), c, font=f, fill=255, anchor='mm')
        g = g.rotate(np.degrees(mid - np.pi / 2) if top else np.degrees(mid + np.pi / 2), resample=Image.BICUBIC, expand=True)
        cx_, cy_ = ((np.cos(mid) * radius + 1) / 2 * N, (1 - np.sin(mid) * radius) / 2 * N)
        im.paste(255, (int(cx_ - g.width / 2), int(cy_ - g.height / 2)), g)
        a = a - da if top else a + da
    return np.asarray(im, np.float32) / 255
LEG = {'usdc': ('USDC  \u00b7  DIGITAL DOLLAR', os.environ.get('USDC_LEGEND', 'PRACTICE TOKEN')), 'arg': ('ARGENT  \u00b7  LIQUIDITY HUB', 'NATIVE DEX  \u00b7  LITVM'), 'ltc': ('LITECOIN  \u00b7  SINCE 2011', '84,000,000 LTC'),
       'zkltc': ('ZKLTC  \u00b7  LITECOIN ON LITVM', 'NATIVE ASSET'), 'yours': ('YOUR TOKEN  \u00b7  YOUR POOL', 'STRUCK ON ARGENT'), 'litvm': ('LITVM  \u00b7  BUILT FOR LITECOIN', 'NETWORK TOKEN')}[TOKEN]
txt = np.maximum(arc_text(LEG[0], .83, True, .072, 1.18), arc_text(LEG[1], .83, False, .066, 1.18))
H = np.maximum(H, (txt > .5) * (.36 + pillow(txt, .006, .6) * .1))
dev = np.maximum(dev, (txt > .5) * 1.0)
for sgn in (-1, 1):                                   # six-point stars at 3 and 9 o'clock, as on the reverse
    a_ = np.arctan2(Y, X - sgn * .83); r_ = np.hypot(X - sgn * .83, Y)
    H = np.where(r_ < .022 * (.55 + .45 * np.cos(a_ * 6) ** 2), .42, H)
NB = 140
ba = (np.round(TH / (2 * np.pi) * NB) / NB) * 2 * np.pi
bd = np.hypot(X - np.cos(ba) * .925, Y - np.sin(ba) * .925)
bead = np.sqrt(np.clip(1 - (bd / .0125) ** 2, 0, 1))
H = np.where((Rr > .905) & (Rr < .945), np.maximum(.14, .14 + bead * .3), H)
H = np.where(Rr >= .945, .62 + .12 * np.clip((Rr - .945) / .02, 0, 1) ** .5, H)
H = nd.gaussian_filter(H, 1.0 * N / 2048)

strength = 9.0 * N / 2048
gy, gx = np.gradient(H)
nx, ny, nz = -gx * strength * N / 2048 * 40, gy * strength * N / 2048 * 40, np.ones_like(H)
l = np.sqrt(nx * nx + ny * ny + nz * nz); nx, ny, nz = nx / l, ny / l, nz / l
nrm = np.stack([nx * .5 + .5, ny * .5 + .5, nz * .5 + .5], -1)
rough = .2 + np.clip(dev, 0, 1) * .3            # mirror field, frosted mark and beads (soft-edged)
rough = np.where(Rr >= .945, .14, rough); rough = np.where(band_ & ~(txt > .5), .16, rough)

def save(arr, name, mode):
    Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8), mode).save(os.path.join(OUT, name))
PRE = 'coin' if TOKEN == 'arg' else 'tok_' + TOKEN
save(nrm, PRE + '_n_bl.png', 'RGB')
t = nrm[:, ::-1].copy(); t[..., 0] = 1 - t[..., 0]      # three.js samples it mirrored left-to-right
save(t, PRE + '_n.png', 'RGB'); save(rough[:, ::-1].copy(), PRE + '_r.png', 'L')
Image.fromarray((np.clip((H - H.min()) / (H.max() - H.min()), 0, 1) * 255).astype(np.uint8)).resize((512, 512)).save(os.path.join(HERE, f'obverse_height_{TOKEN}.png'))
print('done', N)
