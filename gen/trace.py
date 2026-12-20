import cv2, json, numpy as np
from scipy.ndimage import gaussian_filter1d
im = cv2.imread('../research/brand/argent-mark.png', cv2.IMREAD_UNCHANGED)
a = im[:, :, 3]
big = cv2.resize(a, None, fx=8, fy=8, interpolation=cv2.INTER_CUBIC)
big = cv2.GaussianBlur(big, (0, 0), 6)
_, th = cv2.threshold(big, 127, 255, cv2.THRESH_BINARY)
cs, hier = cv2.findContours(th, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
H, W = th.shape
out = []
for i, c in enumerate(cs):
    if cv2.contourArea(c) < 2000: continue
    p = c[:, 0, :].astype(float)
    # curvature-aware smoothing: smooth, but keep sharp corners by blending by local turn angle
    sm = np.stack([gaussian_filter1d(p[:, k], 10, mode='wrap') for k in (0, 1)], 1)
    d1 = np.roll(p, -25, 0) - p; d0 = p - np.roll(p, 25, 0)
    ang = np.abs(np.arctan2(d1[:, 1], d1[:, 0]) - np.arctan2(d0[:, 1], d0[:, 0]))
    ang = np.minimum(ang, 2 * np.pi - ang)
    wgt = np.clip((ang - 0.5) / 0.6, 0, 1)[:, None]  # 1 at sharp corners
    wgt = gaussian_filter1d(wgt[:, 0], 4, mode='wrap')[:, None]
    q = sm * (1 - wgt) + p * wgt
    ap = cv2.approxPolyDP(q.astype(np.float32).reshape(-1, 1, 2), 0.9, True)[:, 0, :]
    pts = [[float((x - W / 2) / H), float((H - y) / H)] for x, y in ap]
    out.append({'pts': pts}); print(len(ap))
json.dump(out, open('mark.json', 'w'))
