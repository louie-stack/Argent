"""composite RGBA frames onto a flat section colour. usage: comp.py <indir> <hex> <out.png|outdir> [frame]"""
import sys, os
from PIL import Image
src, hexc, out = sys.argv[1], sys.argv[2], sys.argv[3]
bg = tuple(int(hexc.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))
files = sorted(f for f in os.listdir(src) if f.endswith('.png'))
if out.endswith('.png'): files = files[:1] if len(sys.argv) < 5 else [files[int(sys.argv[4])]]
else: os.makedirs(out, exist_ok=True)
def blue(im):  # Cycles' cobalt pulled onto the site's azure (hue 230); greys untouched
    import numpy as np
    h, s, v = [np.asarray(c).astype(float) for c in im.convert('HSV').split()]; w = np.clip((s - 60) / 90, 0, 1) * ((h > 140) & (h < 172)); h = h + (230 / 360 * 255 - h) * w; v = np.clip(v * (1 + .12 * w), 0, 255); s = np.clip(s * (1 + float(os.environ.get('SAT', 0)) * w), 0, 255)
    return Image.merge('HSV', [Image.fromarray(x.round().astype('uint8')) for x in (h, s, v)]).convert('RGB')
box = None
if os.environ.get('TRIM'):
    bb = [Image.open(os.path.join(src, f)).convert('RGBA').getchannel('A').point(lambda a: 255 if a > 150 else 0).getbbox() for f in files]; W, H = Image.open(os.path.join(src, files[0])).size; m = int(os.environ['TRIM'])
    x0, y0, x1, y1 = min(b[0] for b in bb) - m, min(b[1] for b in bb) - m, max(b[2] for b in bb) + m, max(b[3] for b in bb) + m; n = max(x1 - x0, y1 - y0); n += n % 2; cx, cy = (x0 + x1) // 2, (y0 + y1) // 2; box = (cx - n // 2, cy - n // 2, cx - n // 2 + n, cy - n // 2 + n); print(box)
if os.environ.get('BOX'): box = tuple(map(int, os.environ['BOX'].split(',')))
for f in files:
    im = Image.open(os.path.join(src, f)).convert('RGBA'); im = im.crop(box) if box else im
    if os.environ.get('FEATHER'):      # the soft shadow fades out before it reaches the frame, so no box edge shows
        import numpy as np; F = float(os.environ['FEATHER']); n, m = im.size; e = lambda k: np.clip(np.minimum(np.arange(k), np.arange(k)[::-1]) / F, 0, 1); a = np.asarray(im).copy(); q = np.minimum.outer(e(m), e(n)); a[..., 3] = (a[..., 3] * q * q * (3 - 2 * q)).round(); im = Image.fromarray(a)
    b = Image.new('RGBA', im.size, bg + (255,)); b.alpha_composite(im)
    b = blue(b.convert('RGB')) if os.environ.get('AZURE') else b.convert('RGB')
    b.save(out if out.endswith('.png') else os.path.join(out, f))
