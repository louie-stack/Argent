"""python tools/strip.py <dir> <out.png> [per sheet]: phone screens side by side"""
import sys, glob
from PIL import Image
f = sorted(glob.glob(sys.argv[1] + '/p*.png')); n = int(sys.argv[3]) if len(sys.argv) > 3 else 5
for k in range(0, len(f), n):
    g = [Image.open(x).convert('RGB') for x in f[k:k + n]]; w, h = g[0].size; o = Image.new('RGB', ((w + 12) * n, h), (255, 0, 255))
    for i, x in enumerate(g): o.paste(x, (i * (w + 12), 0))
    o.save(sys.argv[2].replace('.png', f'_{k // n}.png'))
print(len(f))
