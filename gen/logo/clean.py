"""Rebuild the traced A as clean geometry: find true corners, then each run between corners becomes either a
perfectly straight edge or a smoothly faired curve. Writes mark_x.json, mark.svg, preview."""
import numpy as np, cv2, json, os
from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__))
im = cv2.imread(os.path.join(H, 'src.jpg'), cv2.IMREAD_GRAYSCALE).astype(np.float32)
S = 8
big = cv2.GaussianBlur(cv2.resize(im, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC), (0, 0), S * .9)
h, w = big.shape; yy, xx = np.mgrid[0:h, 0:w]
m = ((big > 70) & (np.hypot(xx - w / 2, yy - h / 2) < w * .43)).astype(np.uint8) * 255
cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
cs = [c[:, 0, :].astype(float) for c in cs if cv2.contourArea(c) > w * h * .004]
allp = np.concatenate(cs); HT = allp[:, 1].max() - allp[:, 1].min()

def clean(c):
    n = len(c)
    # resample evenly
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(np.r_[c, c[:1]], axis=0).T))]; L = d[-1]
    t = np.linspace(0, L, int(L / 2), endpoint=False)
    c = np.c_[np.interp(t, d, np.r_[c[:, 0], c[0, 0]]), np.interp(t, d, np.r_[c[:, 1], c[0, 1]])]; n = len(c)
    cs_ = np.c_[nd.gaussian_filter1d(c[:, 0], 3, mode='wrap'), nd.gaussian_filter1d(c[:, 1], 3, mode='wrap')]
    k = max(6, int(HT * .012 / 2))
    a = np.roll(cs_, k, 0); b = np.roll(cs_, -k, 0)
    v1, v2 = cs_ - a, b - cs_
    ang = np.degrees(np.abs(np.arctan2(v1[:, 0] * v2[:, 1] - v1[:, 1] * v2[:, 0], (v1 * v2).sum(1))))
    corners = [i for i in range(n) if ang[i] > 28 and ang[i] == ang[np.arange(i - k, i + k + 1) % n].max()]
    out = []
    for ci, i0 in enumerate(corners):
        i1 = corners[(ci + 1) % len(corners)]
        idx = np.arange(i0, i1 + (n if i1 <= i0 else 0) + 1) % n
        seg = c[idx]; p0, p1 = seg[0], seg[-1]; ch = p1 - p0; Lc = np.hypot(*ch) or 1
        dev = np.abs(ch[0] * (seg[:, 1] - p0[1]) - ch[1] * (seg[:, 0] - p0[0])) / Lc
        if dev.max() < HT * .012:
            out.append(p0)                                   # straight edge
        else:
            sm = np.c_[nd.gaussian_filter1d(seg[:, 0], len(seg) * .06 + 2, mode='nearest'), nd.gaussian_filter1d(seg[:, 1], len(seg) * .06 + 2, mode='nearest')]
            sm[0], sm[-1] = p0, p1
            # blend the ends back to the exact corners
            wgt = np.clip(np.minimum(np.arange(len(seg)), np.arange(len(seg))[::-1]) / (len(seg) * .15 + 1), 0, 1)[:, None]
            sm = seg * (1 - wgt) + sm * wgt
            sm = nd.gaussian_filter1d(sm, 1.5, axis=0, mode='nearest'); sm[0] = p0
            out += list(sm[:-1][::3])
    return np.array(out)

polys = [clean(c) for c in cs]
allp = np.concatenate(polys); mn, mx = allp.min(0), allp.max(0); sc = 1 / (mx[1] - mn[1]); mid = (mn + mx) / 2
json.dump([{'pts': [[(x - mid[0]) * sc, -(y - mid[1]) * sc] for x, y in p]} for p in polys], open(os.path.join(H, 'mark_x.json'), 'w'))
# svg: viewBox fits the mark exactly
W_ = (mx[0] - mn[0]) * sc * 100; H_ = 100
paths = ' '.join('M' + 'L'.join(f'{(x - mn[0]) * sc * 100:.2f} {(y - mn[1]) * sc * 100:.2f}' for x, y in p) + 'Z' for p in polys)
open(os.path.join(H, 'mark.svg'), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W_:.2f} {H_}"><path fill="#0b0d10" d="{paths}"/></svg>')
prev = np.zeros((h // 4, w // 4), np.uint8)
for p in polys: cv2.fillPoly(prev, [np.round(p / 4 * 16).astype(np.int32)], 255, lineType=cv2.LINE_AA, shift=4)
cv2.imwrite(os.path.join(H, 'clean_prev.png'), prev)
print([len(p) for p in polys], round(W_, 2))
