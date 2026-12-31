"""python tok20_vearg.py <raw litvm/vearg png folder>: round 22 page files for the two redesigned tokens (tok20_post.py made the other three). The lock is taller than a coin, so it is fitted by height."""
import sys, os, numpy as np; from PIL import Image
W = os.path.dirname(os.path.abspath(__file__)) + '/../../v2/img/tok20/'
for k in ('litvm', 'vearg'):
    im = Image.open(f'{sys.argv[1]}/{k}.png').convert('RGBA'); a = im.getchannel('A'); h, s, v = [np.asarray(c).astype(float) for c in im.convert('RGB').convert('HSV').split()]
    w = np.clip((s - 70) / 90, 0, 1) * ((h > 138) & (h < 176)); h += (230 / 360 * 255 - h) * w; v = np.clip(v * (1 + .10 * w), 0, 255)
    r = Image.merge('HSV', [Image.fromarray(x.round().astype('uint8')) for x in (h, s, v)]).convert('RGB'); r.putalpha(a); x0, y0, x1, y1 = r.getbbox(); S = 828 if k == 'litvm' else (y1 - y0) + 8
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; r.crop([round(q) for q in (cx - S / 2, cy - S / 2, cx + S / 2, cy + S / 2)]).resize((440, 440), Image.LANCZOS).save(W + k + '.webp', quality=90, method=6); print(k, Image.open(W + k + '.webp').getbbox())
