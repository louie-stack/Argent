"""Faint engraved line art for the page backdrop, taken from the ARG coin reverse (rim, sunburst, waves).
python gen/engrave.py -> v2/img/bg/{rim,rays,waves}.svg + grain.png"""
import math, os
from PIL import Image
import random
O = os.path.join(os.path.dirname(__file__), '..', 'v2', 'img', 'bg'); C = 800
def save(n, w, h, body): open(os.path.join(O, n), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" fill="none" stroke="#dce4f5" stroke-width="1.1">{body}</svg>')
P = lambda r, a: (C + r * math.cos(a), C + r * math.sin(a))
circ = lambda r, o=1: f'<circle cx="{C}" cy="{C}" r="{r}" opacity="{o}"/>'
def reed(r0, r1, n): return '<path d="' + ''.join('M%.1f %.1fL%.1f %.1f' % (*P(r0, 2*math.pi*i/n), *P(r1, 2*math.pi*i/n)) for i in range(n)) + '"/>'
def beads(r, n, s): return ''.join('<circle cx="%.1f" cy="%.1f" r="%s"/>' % (*P(r, 2*math.pi*i/n), s) for i in range(n))
def rosette(r, amp, lobes, ph):
    pts = [P(r + amp*math.sin(lobes*t + ph), t) for t in (2*math.pi*i/1440 for i in range(1440))]
    return '<path d="M' + 'L'.join('%.1f %.1f' % p for p in pts) + 'Z"/>'
# rim: milled edge, beads and a woven engine-turned band
save('rim.svg', 1600, 1600, circ(790) + reed(764, 786, 300) + circ(760) + beads(738, 132, 6.5) + circ(716)
     + ''.join(rosette(640, 52, 36, 2*math.pi*k/8) for k in range(8)) + circ(566) + circ(556, .6))
# rays: the sunburst, as slim struck flutes in alternating lengths
def ray(a, r0, r1, w):
    x0, y0 = P(r0, a); x1, y1 = P(r1, a); m = r0 + (r1 - r0) * .62; xa, ya = P(m, a - w); xb, yb = P(m, a + w)
    return 'M%.1f %.1fL%.1f %.1fL%.1f %.1fL%.1f %.1fZ' % (x0, y0, xa, ya, x1, y1, xb, yb)
n = 96
save('rays.svg', 1600, 1600, circ(790) + beads(768, 132, 6) + circ(746) + '<path d="' + ''.join(ray(2*math.pi*i/n, 250 if i % 2 else 210, 720 if i % 2 == 0 else 600, .009) for i in range(n)) + '"/>' + circ(190) + circ(180, .6))
# waves: the coin's water, as banded contour lines (tiles horizontally: whole periods across 1600)
b = ''
for k in range(22):
    y, amp = 40 + k * 17, 20 * (.35 + .65 * math.sin(math.pi * (k + .5) / 22))
    b += '<path opacity="%.2f" d="M' % (.3 + .7 * k / 21) + 'L'.join('%d %.1f' % (x, y + amp * math.sin(2*math.pi*4*x/1600 + k*.16) + amp*.35*math.sin(2*math.pi*2*x/1600 - k*.22)) for x in range(0, 1601, 10)) + '"/>'
save('waves.svg', 1600, 440, b)
# grain: neutral dither so the dark gradients never band
random.seed(7); g = Image.new('LA', (192, 192)); g.putdata([(255 if random.random() < .5 else 0, random.randint(0, 3)) for _ in range(192*192)]); g.save(os.path.join(O, 'grain.png'), optimize=True)
