"""The official Argent A, rebuilt as clean geometry (800-unit space measured from their X avatar):
left stroke + right stroke + swoosh, straight edges exact, swoosh edges as fitted smooth curves,
with the hairline seams where the pieces overlap. Writes mark_x.json (y-up, height 1), mark.svg, preview."""
import numpy as np, cv2, json, os
H = os.path.dirname(os.path.abspath(__file__))
im = cv2.imread(os.path.join(H, 'src.jpg'), cv2.IMREAD_GRAYSCALE).astype(np.float32)
S = 8
big = cv2.GaussianBlur(cv2.resize(im, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC), (0, 0), S * .9)
h, w = big.shape; yy, xx = np.mgrid[0:h, 0:w]
M = (big > 70) & (np.hypot(xx - w / 2, yy - h / 2) < w * .43)
F = S / 2                                           # 800-space -> mask pixels

def fit(xs, ys, deg):
    return np.poly1d(np.polyfit(xs, ys, deg))
# swoosh edges, measured column by column: the white run that contains the expected swoosh line
guess = np.poly1d(np.polyfit([338, 444, 529, 666], [426, 386, 372, 365], 2))
tx, ty, bx, by = [], [], [], []
prev = None
for x in range(262, 662, 3):
    col = M[int(330 * F):int(600 * F), int(x * F)].astype(np.int8)
    edges = np.flatnonzero(np.diff(np.r_[0, col, 0]))
    runs = [(edges[i] / F + 330, edges[i + 1] / F + 330) for i in range(0, len(edges), 2)]
    yref = guess(x) + 6 if x >= 338 else (prev - 8 if prev else 520)
    hit = [r for r in runs if r[0] - 2 <= yref <= r[1] + 2]
    if not hit: continue
    r = hit[0]
    if x >= 338 and r[0] > guess(x) - 14: tx.append(x); ty.append(r[0])
    bx.append(x); by.append(r[1]); prev = r[1]
top = np.poly1d(np.polyfit(tx, ty, 3)); bot = np.poly1d(np.polyfit(bx, by, 3))
print('top samples', len(tx), 'bottom samples', len(bx))
def tipcurve(f, x0, x1, n=40): return [(x, float(f(x))) for x in np.linspace(x0, x1, n)]

apex, cut, tip = (400, 142), (529, 372), (666, 365)
main = [apex, cut] + tipcurve(top, 529, 666, 24)[1:] + [p for p in tipcurve(bot, 660, 262, 60)] + [(243, 558), (271, 559), (254, 597), (146, 597)]
# fair the join from the bottom curve into the tip
counter = [(338, 426), (412, 316)] + [(x, float(top(x))) for x in np.linspace(444, 338, 18)][:-1]
counter.insert(2, (444, 386))
leg = [(484, 466), (548, 593), (651, 593), (556, 420)]
def seam(a, b, wd=2.2):
    a, b = np.array(a, float), np.array(b, float); d = b - a; n = np.array([-d[1], d[0]]) / np.hypot(*d) * wd / 2
    return [tuple(a + n), tuple(b + n), tuple(b - n), tuple(a - n)]
slit = seam((412, 316), (441, 240))
shelf = [(x, float(top(x)) - 1.2) for x in np.linspace(444, 529, 12)] + [(x, float(top(x)) + 1.2) for x in np.linspace(529, 444, 12)]

solids = [main, leg]; holes = [counter, slit, shelf]
# the swoosh as its own piece (it lies over both strokes in their logo), for two-material 3D
swoosh = [(x, float(top(x))) for x in np.linspace(300, 666, 40)] + tipcurve(bot, 660, 262, 50) + [(243, 558)]
allp = np.array([p for q in solids for p in q]); mn, mx = allp.min(0), allp.max(0); sc = 1 / (mx[1] - mn[1]); mid = (mn + mx) / 2
J = lambda q: [[(x - mid[0]) * sc, -(y - mid[1]) * sc] for x, y in q]
json.dump({'solids': [J(q) for q in solids], 'holes': [J(q) for q in holes], 'swoosh': J(swoosh)}, open(os.path.join(H, 'mark_x.json'), 'w'))
W_ = (mx[0] - mn[0]) * sc * 100
P = lambda q: 'M' + 'L'.join(f'{(x - mn[0]) * sc * 100:.2f} {(y - mn[1]) * sc * 100:.2f}' for x, y in q) + 'Z'
open(os.path.join(H, 'mark.svg'), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W_:.2f} 100"><path fill="#0b0d10" fill-rule="evenodd" d="{" ".join(P(q) for q in solids + holes)}"/></svg>')
prev = np.zeros((800, 800), np.uint8)
for q in solids: cv2.fillPoly(prev, [np.round(np.array(q) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
for q in holes: cv2.fillPoly(prev, [np.round(np.array(q) * 16).astype(np.int32)], 0, cv2.LINE_AA, 4)
src = cv2.resize(im, (800, 800)).astype(np.uint8)
cv2.imwrite(os.path.join(H, 'build_prev.png'), np.hstack([prev, src]))
print('ok', round(W_, 2), len(bx))
