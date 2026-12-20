"""Argent coin reverse: a pressed-silver proof design, built as a height map.
Device: a classical exchange hall (six fluted columns, pediment carrying the Argent mark) in front of a
radiant sunburst, standing on waves of liquidity. Legend ring, beaded border, raised rim.
Outputs a normal map + roughness map (frosted devices on a mirror field, like a proof strike).
"""
import numpy as np, json, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as nd

N = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'v2', 'img')
FONT = os.path.join(HERE, 'gs500.ttf')

ys, xs = np.mgrid[0:N, 0:N]
X = (xs + .5) / N * 2 - 1
Y = 1 - (ys + .5) / N * 2          # y up
Rr = np.hypot(X, Y); TH = np.arctan2(Y, X)
px = 2 / N                         # one pixel in coin units

def mask_img(draw_fn):
    im = Image.new('L', (N, N), 0); d = ImageDraw.Draw(im); draw_fn(d); return np.asarray(im, np.float32) / 255
def P(x, y): return ((x + 1) / 2 * N, (1 - y) / 2 * N)

def pillow(m, width, power=.55):
    """sculpted relief: height rises from the edge of a mask like a struck, rounded device"""
    d = nd.distance_transform_edt(m > .5) * px
    return np.clip(d / width, 0, 1) ** power * (m > .5)

H = np.zeros((N, N), np.float32)
dev = np.zeros((N, N), np.float32)    # where the frosted devices are (for roughness)

# ---- field: mirror-flat, very slightly dished toward the centre ----
field = Rr < .745
H += field * (.16 - .05 * (1 - (Rr / .745) ** 2))

# ---- sunburst behind the hall: alternating long and short rays from the sun ----
sx, sy = 0, .1
dx, dy = X - sx, Y - sy; sr = np.hypot(dx, dy); sa = np.arctan2(dy, dx)
NR = 48
ray = (np.cos(sa * NR) * .5 + .5) ** 6
longr = (np.cos(sa * NR / 2) > 0)
reach = np.where(longr, .74, .6)
fade = np.clip((reach - sr) / .12, 0, 1) * np.clip((sr - .3) / .05, 0, 1)
rays = ray * fade * field
H += rays * .05
sun = np.clip((.3 - sr) / .02, 0, 1) * field
H += sun * .03 + pillow(sr < .27, .2, .8) * .06 * field
dev += np.clip(rays * 2, 0, 1) * .5 + sun * .6

# ---- the exchange hall ----
def rect(d, x0, y0, x1, y1): d.rectangle([*P(x0, y1), *P(x1, y0)], fill=255)
hall = np.zeros((N, N), np.float32)
# stylobate: three steps
steps = [(-.4, -.36, .44), (-.36, -.325, .405), (-.325, -.29, .37)]
for i, (y0, y1, hw) in enumerate(steps):
    m = mask_img(lambda d: rect(d, -hw, y0, hw, y1))
    hall = np.maximum(hall, .5 + i * .04 + pillow(m, .012, .5) * .1 - (1 - m) * 9)
# columns
COLS = 6; cw = .052; span = .31
for k in range(COLS):
    cx = -span + k * (2 * span / (COLS - 1))
    u = np.clip((X - cx) / (cw / 2), -1, 1)
    inside = (np.abs(X - cx) < cw / 2) & (Y > -.29) & (Y < .07)
    flute = (np.cos(u * np.pi * 4.5) * .5 + .5) * .03
    col = (.55 + .2 * np.sqrt(np.clip(1 - u * u, 0, 1)) - flute) * inside
    # entasis: a touch slimmer near the top
    hall = np.maximum(hall, col)
    for (yy, hh, ww) in [(-.29, .022, 1.5), (.07, .026, 1.6)]:   # base + capital
        m = mask_img(lambda d: rect(d, cx - cw * ww / 2, yy - (0 if yy < 0 else hh), cx + cw * ww / 2, yy + (hh if yy < 0 else 0)))
        hall = np.maximum(hall, (.66 + pillow(m, .01, .5) * .1) * (m > .5))
# entablature (architrave + frieze with dentils)
m = mask_img(lambda d: rect(d, -.395, .096, .395, .165))
ent = (.66 + pillow(m, .012, .5) * .12) * (m > .5)
dent = ((np.cos(X * np.pi * 60) > .2) & (Y > .1) & (Y < .118)) * -.04
hall = np.maximum(hall, ent + dent * (m > .5))
line = (np.abs(Y - .128) < .0035) * (m > .5) * -.03
hall += line
# pediment with a recessed tympanum
tri = mask_img(lambda d: d.polygon([P(-.42, .165), P(.42, .165), P(0, .34)], fill=255))
tym = mask_img(lambda d: d.polygon([P(-.34, .182), P(.34, .182), P(0, .3)], fill=255))
ped = (.68 + pillow(tri, .016, .5) * .12) * (tri > .5) - tym * .1
hall = np.maximum(hall, ped)
# the Argent mark in the tympanum
mark = json.load(open(os.path.join(HERE, 'mark.json')))
def draw_mark(d):
    pts_all = [m_['pts'] for m_ in mark]
    xs_ = [p[0] for poly in pts_all for p in poly]; ys_ = [p[1] for poly in pts_all for p in poly]
    mnx, mxx, mny, mxy = min(xs_), max(xs_), min(ys_), max(ys_)
    s = .1 / (mxy - mny)
    for poly in pts_all:
        d.polygon([P((p[0] - (mnx + mxx) / 2) * s, .232 + (p[1] - (mny + mxy) / 2) * s) for p in poly], fill=255)
mk = mask_img(draw_mark)
hall = np.maximum(hall, (.62 + pillow(mk, .008, .6) * .14) * (mk > .5))
H = np.where(hall > 0, np.maximum(H, hall * .62), H)
dev = np.maximum(dev, (hall > 0) * 1.0)

# ---- waves of liquidity in the exergue ----
wv = np.zeros((N, N), np.float32)
for i, yb in enumerate([-.47, -.545, -.62]):
    w = yb + .022 * np.sin(X * np.pi * (7 + i) + i * 1.3)
    band = np.clip(1 - np.abs(Y - w) / .016, 0, 1) ** .7
    wv = np.maximum(wv, band * (Rr < .7))
H = np.maximum(H, wv * .36 + .16 * (wv > 0))
dev = np.maximum(dev, (wv > .1) * 1.0)

# ---- inner bead ring + legend band ----
H = np.where((Rr > .745) & (Rr < .755), .3, H)                    # thin inner border
band_ = (Rr >= .755) & (Rr < .905)
H = np.where(band_, .14, H)
def arc_text(text, radius, top=True, size=.07, track=1.0):
    im = Image.new('L', (N, N), 0)
    f = ImageFont.truetype(FONT, int(size / 2 * N))
    widths = [f.getlength(c) for c in text]
    tot = sum(widths) * track
    circ = radius * N / 2
    ang0 = (np.pi / 2 + tot / circ / 2) if top else (-np.pi / 2 - tot / circ / 2)
    a = ang0
    for c, w in zip(text, widths):
        da = w * track / circ
        mid = a - da / 2 if top else a + da / 2
        g = Image.new('L', (int(w * 2 + 40), int(size / 2 * N * 1.8)), 0)
        ImageDraw.Draw(g).text((g.width / 2, g.height / 2), c, font=f, fill=255, anchor='mm')
        rot = np.degrees(mid - np.pi / 2) if top else np.degrees(mid + np.pi / 2)
        g = g.rotate(rot, resample=Image.BICUBIC, expand=True)
        cx_, cy_ = P(np.cos(mid) * radius, np.sin(mid) * radius)
        im.paste(255, (int(cx_ - g.width / 2), int(cy_ - g.height / 2)), g)
        a = a - da if top else a + da
    return np.asarray(im, np.float32) / 255
txt = np.maximum(arc_text('ARGENT  \u00b7  NATIVE TO LITVM', .83, True, .072, 1.18),
                 arc_text('84,000,000,000 ARG  \u00b7  MMXXVI', .83, False, .062, 1.16))
H = np.maximum(H, (txt > .5) * (.36 + pillow(txt, .006, .6) * .1))
dev = np.maximum(dev, (txt > .5) * 1.0)
# separators: small six-point stars at 3 and 9 o'clock
for sgn in (-1, 1):
    a = np.arctan2(Y, X - sgn * .83); r_ = np.hypot(X - sgn * .83, Y)
    star = (r_ < .022 * (.55 + .45 * np.cos(a * 6) ** 2))
    H = np.where(star, .42, H)

# beaded border
NB = 140
ba = (np.round(TH / (2 * np.pi) * NB) / NB) * 2 * np.pi
bx, by = np.cos(ba) * .925, np.sin(ba) * .925
bd = np.hypot(X - bx, Y - by)
bead = np.sqrt(np.clip(1 - (bd / .0125) ** 2, 0, 1))
H = np.where((Rr > .905) & (Rr < .945), np.maximum(.14, .14 + bead * .3), H)
# raised rim with a rounded inner edge
rim = Rr >= .945
H = np.where(rim, .62 + .12 * np.clip((Rr - .945) / .02, 0, 1) ** .5, H)

# soften like a struck die, add the faintest metal grain to devices
H = nd.gaussian_filter(H, 1.2 * N / 2048)
rng = np.random.default_rng(3)
grain = nd.gaussian_filter(rng.standard_normal((N, N)).astype(np.float32), .8) * .0016
# grain left out: it made the maps incompressible for no visible gain

# ---- normal map ----
strength = 9.0 * N / 2048
gy, gx = np.gradient(H)
nx, ny, nz = -gx * strength * N / 2048 * 40, gy * strength * N / 2048 * 40, np.ones_like(H)
l = np.sqrt(nx * nx + ny * ny + nz * nz); nx, ny, nz = nx / l, ny / l, nz / l
nrm = np.stack([(nx * .5 + .5), (ny * .5 + .5), (nz * .5 + .5)], -1)
# roughness: mirror field, frosted devices, polished rim
rough = np.where(dev > .5, .5, .2) + (dev > .5) * nd.gaussian_filter(rng.standard_normal((N, N)), 1) * .06
rough = np.where(rim, .14, rough); rough = np.where(band_ & ~(txt > .5), .16, rough)
rough = np.clip(rough, 0, 1)
# the coin samples this texture flipped top-to-bottom: flip it, and the green (y) channel with it
nrm = nrm[::-1].copy(); nrm[..., 1] = 1 - nrm[..., 1]; rough = rough[::-1].copy()

def save(arr, name, mode):
    img = Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8), mode)
    img.save(os.path.join(OUT, name)); return img
np.save(os.path.join(HERE, 'reverse_h.npy'), H)
save(nrm, 'coin_back_n.png', 'RGB'); save(rough, 'coin_back_r.png', 'L')
Image.fromarray((np.clip((H - H.min()) / (H.max() - H.min()), 0, 1) * 255).astype(np.uint8)).save(os.path.join(HERE, 'reverse_height.png'))
print('done', N)
