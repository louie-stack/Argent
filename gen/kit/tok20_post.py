"""python tok20_post.py: after run_tok20.sh. Pulls deep cobalt onto the site's azure (not on LTC), then writes the page's webp files. Run once per fresh render: the colour step is not repeatable on its own output."""
import os, numpy as np; from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/../out/tok20/'; W = H + '/../../v2/img/tok20/'
for k in ("zkltc", "arg"):      # vearg and litvm: tok20_vearg.py
    im = Image.open(O + k + '.png').convert('RGBA'); a = im.getchannel('A'); h, s, v = [np.asarray(c).astype(float) for c in im.convert('RGB').convert('HSV').split()]
    w = np.clip((s - 70) / 90, 0, 1) * ((h > 138) & (h < 176)); h += (230 / 360 * 255 - h) * w; v = np.clip(v * (1 + .16 * w), 0, 255); s = np.clip(s * (1 - .06 * w), 0, 255)
    r = Image.merge('HSV', [Image.fromarray(x.round().astype('uint8')) for x in (h, s, v)]).convert('RGB'); r.putalpha(a); r.save(O + k + '.png')
for k in ("ltc", "zkltc", "arg"): Image.open(O + k + '.png').convert('RGBA').crop((36, 36, 864, 868)).resize((440, 440), Image.LANCZOS).save(W + k + '.webp', quality=88, method=6)
