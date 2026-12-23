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
    h, s, v = [np.asarray(c).astype(float) for c in im.convert('HSV').split()]; w = np.clip((s - 60) / 90, 0, 1) * ((h > 140) & (h < 172)); h = h + (230 / 360 * 255 - h) * w; v = np.clip(v * (1 + .12 * w), 0, 255)
    return Image.merge('HSV', [Image.fromarray(x.round().astype('uint8')) for x in (h, s, v)]).convert('RGB')
for f in files:
    im = Image.open(os.path.join(src, f)).convert('RGBA'); b = Image.new('RGBA', im.size, bg + (255,)); b.alpha_composite(im)
    b = blue(b.convert('RGB')) if os.environ.get('AZURE') else b.convert('RGB')
    b.save(out if out.endswith('.png') else os.path.join(out, f))
