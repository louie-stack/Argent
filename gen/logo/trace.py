"""Trace the official Argent A (from their X avatar) into clean polygons. Output: mark_x.json (y-up, unit height), preview."""
import numpy as np, cv2, json, sys, os
from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__))
im = cv2.imread(os.path.join(H, 'src.jpg'), cv2.IMREAD_GRAYSCALE).astype(np.float32)
S = 8
big = cv2.resize(im, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
big = cv2.GaussianBlur(big, (0, 0), S * .9)
h, w = big.shape; yy, xx = np.mgrid[0:h, 0:w]
cx, cy = w / 2, h / 2
r = np.hypot(xx - cx, yy - cy)
inside = r < w * .43                         # drop the ring
m = ((big > 70) & inside).astype(np.uint8) * 255
cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
cs = [c for c in cs if cv2.contourArea(c) > (w * h) * .004]
print('pieces', len(cs), [int(cv2.contourArea(c)) for c in cs])
polys = []
for c in cs:
    c = cv2.approxPolyDP(c, S * .55, True)[:, 0, :].astype(float)
    polys.append(c)
allp = np.concatenate(polys); mn, mx = allp.min(0), allp.max(0); sc = 1 / (mx[1] - mn[1]); mid = (mn + mx) / 2
out = [{'pts': [[(x - mid[0]) * sc, -(y - mid[1]) * sc] for x, y in p]} for p in polys]
json.dump(out, open(os.path.join(H, 'mark_x.json'), 'w'))
prev = np.zeros((h // S * 2, w // S * 2), np.uint8)
for p in polys: cv2.fillPoly(prev, [np.round(p / S * 2).astype(np.int32)], 255)
cv2.imwrite(os.path.join(H, 'trace_prev.png'), prev)
print([len(p) for p in polys])
