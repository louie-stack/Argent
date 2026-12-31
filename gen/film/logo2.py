"""Two-colour token logos, redrawn sharp at 1024 px from the small files GIGA serves."""
import sys, numpy as np
from PIL import Image, ImageFilter
D = 'tex/giga/'
for n, f in (('NVDA', 'NVDA.webp'), ('AAPL', 'AAPL.webp'), ('SPY', 'SPY.png')):
    i = Image.open(D + f).convert('RGBA'); bg = Image.new('RGBA', i.size, (0, 0, 0, 255)); bg.alpha_composite(i); a = np.asarray(bg.convert('RGB')).astype(float); h, w = a.shape[:2]; yy, xx = np.mgrid[:h, :w]; m = np.hypot(xx - w / 2, yy - h / 2) < w * .46; P = a[m]
    c0, c1 = P[np.argmin(P.sum(1))], P[np.argmax(np.linalg.norm(P - P[np.argmin(P.sum(1))], axis=1))]
    for _ in range(12): k = np.linalg.norm(P - c0, axis=1) < np.linalg.norm(P - c1, axis=1); c0, c1 = np.median(P[k], 0), np.median(P[~k], 0)
    t = np.clip(((a - c0) @ (c1 - c0)) / ((c1 - c0) @ (c1 - c0)), 0, 1); b = np.asarray(Image.fromarray((t * 255).astype('uint8')).resize((1024, 1024), Image.BICUBIC).filter(ImageFilter.GaussianBlur({'NVDA': 3, 'AAPL': 11, 'SPY': 5}[n]))) / 255.; s = np.clip((b - .5) * 5 + .5, 0, 1)[..., None]; s = s * s * (3 - 2 * s)
    print(n, w, c0, c1); q = Image.fromarray((c0 * (1 - s) + c1 * s).astype('uint8')); k = int(1024 * {'NVDA': .74, 'AAPL': .72, 'SPY': .9}[n]); o = Image.new('RGB', (1024, 1024), tuple(int(v) for v in {'NVDA': c0, 'AAPL': c1, 'SPY': c0}[n])); o.paste(q.resize((k, k), Image.LANCZOS), ((1024 - k) // 2,) * 2); o.save(D + n + '_big.png')
