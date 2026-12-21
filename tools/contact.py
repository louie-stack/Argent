"""python tools/contact.py <dir> <cols> <cell width>: contact sheets from s*.png"""
import sys, glob
from PIL import Image
d, c, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); f = sorted(glob.glob(d + '/s*.png')); n = c * 2
for k in range(0, len(f), n):
    im = [Image.open(p).convert('RGB') for p in f[k:k+n]]; h = round(im[0].height * w / im[0].width)
    S = Image.new('RGB', (c*(w+6), 2*(h+6)), '#f0f')
    for i, m in enumerate(im): S.paste(m.resize((w, h), Image.LANCZOS), ((i % c)*(w+6), (i//c)*(h+6)))
    S.save(f'{d}/sheet{k//n}.png')
