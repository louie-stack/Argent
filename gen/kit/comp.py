"""composite RGBA frames onto a flat section colour. usage: comp.py <indir> <hex> <out.png|outdir> [frame]"""
import sys, os
from PIL import Image
src, hexc, out = sys.argv[1], sys.argv[2], sys.argv[3]
bg = tuple(int(hexc.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))
files = sorted(f for f in os.listdir(src) if f.endswith('.png'))
if out.endswith('.png'): files = files[:1] if len(sys.argv) < 5 else [files[int(sys.argv[4])]]
else: os.makedirs(out, exist_ok=True)
for f in files:
    im = Image.open(os.path.join(src, f)).convert('RGBA'); b = Image.new('RGBA', im.size, bg + (255,)); b.alpha_composite(im)
    b.convert('RGB').save(out if out.endswith('.png') else os.path.join(out, f))
