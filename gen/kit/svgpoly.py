"""Tiny SVG path sampler (M L H V C A Z, absolute + relative) -> list of closed polygons.
Arcs are sampled properly (endpoint parameterisation). Output: JSON polygons normalised to height 1, y up."""
import re, math, json, sys

def arc_pts(x1, y1, rx, ry, phi, fa, fs, x2, y2, n=6):
    if rx == 0 or ry == 0: return [(x2, y2)]
    phi = math.radians(phi); c, s = math.cos(phi), math.sin(phi)
    dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    x1p, y1p = c * dx + s * dy, -s * dx + c * dy
    lam = x1p ** 2 / rx ** 2 + y1p ** 2 / ry ** 2
    if lam > 1: rx, ry = rx * math.sqrt(lam), ry * math.sqrt(lam)
    num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p
    den = rx * rx * y1p * y1p + ry * ry * x1p * x1p
    co = math.sqrt(max(0, num / den)) * (-1 if fa == fs else 1)
    cxp, cyp = co * rx * y1p / ry, -co * ry * x1p / rx
    cx, cy = c * cxp - s * cyp + (x1 + x2) / 2, s * cxp + c * cyp + (y1 + y2) / 2
    ang = lambda ux, uy, vx, vy: math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
    t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
    dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
    if not fs and dt > 0: dt -= 2 * math.pi
    if fs and dt < 0: dt += 2 * math.pi
    out = []
    for i in range(1, n + 1):
        t = t1 + dt * i / n
        out.append((cx + rx * math.cos(t) * c - ry * math.sin(t) * s, cy + rx * math.cos(t) * s + ry * math.sin(t) * c))
    return out

def parse(d):
    toks = re.findall(r'[MmLlHhVvCcAaZz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?', d)
    i, cmd, x, y, polys, cur = 0, None, 0.0, 0.0, [], []
    num = lambda: float(toks[i])
    while i < len(toks):
        t = toks[i]
        if re.match(r'[A-Za-z]', t): cmd = t; i += 1
        if cmd in 'Zz':
            if cur: polys.append(cur); cur = []
            continue
        rel = cmd.islower(); C = cmd.upper()
        if C == 'M':
            nx, ny = float(toks[i]), float(toks[i + 1]); i += 2
            if rel: nx += x; ny += y
            if cur: polys.append(cur)
            x, y = nx, ny; cur = [(x, y)]; cmd = 'l' if rel else 'L'
        elif C == 'L':
            nx, ny = float(toks[i]), float(toks[i + 1]); i += 2
            if rel: nx += x; ny += y
            x, y = nx, ny; cur.append((x, y))
        elif C == 'H':
            nx = float(toks[i]); i += 1; x = nx + (x if rel else 0); cur.append((x, y))
        elif C == 'V':
            ny = float(toks[i]); i += 1; y = ny + (y if rel else 0); cur.append((x, y))
        elif C == 'C':
            v = [float(toks[i + k]) for k in range(6)]; i += 6
            if rel: v = [v[k] + (x if k % 2 == 0 else y) for k in range(6)]
            p0 = (x, y)
            for k in range(1, 11):
                tt = k / 10; a = (1 - tt) ** 3; b = 3 * (1 - tt) ** 2 * tt; c = 3 * (1 - tt) * tt * tt; e = tt ** 3
                cur.append((a * p0[0] + b * v[0] + c * v[2] + e * v[4], a * p0[1] + b * v[1] + c * v[3] + e * v[5]))
            x, y = v[4], v[5]
        elif C == 'A':
            rx, ry, ph, fa, fs, nx, ny = [float(toks[i + k]) for k in range(7)]; i += 7
            if rel: nx += x; ny += y
            cur += arc_pts(x, y, rx, ry, ph, int(fa), int(fs), nx, ny); x, y = nx, ny
    if cur: polys.append(cur)
    return polys

def norm(polys_groups):
    allp = [p for g in polys_groups for poly in g for p in poly]
    mnx = min(p[0] for p in allp); mxx = max(p[0] for p in allp); mny = min(p[1] for p in allp); mxy = max(p[1] for p in allp)
    h = mxy - mny; cx = (mnx + mxx) / 2; cy = (mny + mxy) / 2
    return [[[((px - cx) / h, -(py - cy) / h) for px, py in poly] for poly in g] for g in polys_groups]

LTC = 'M42,42.7,37.7,57.2h23a1.16,1.16,0,0,1,1.2,1.12v.38l-2,6.9a1.49,1.49,0,0,1-1.5,1.1H23.2l5.9-20.1-6.6,2L24,44l6.6-2,8.3-28.2a1.51,1.51,0,0,1,1.5-1.1h8.9a1.16,1.16,0,0,1,1.2,1.12v.38L43.5,38l6.6-2-1.4,4.8Z'
LITVM = ['M12.8471 35.1047V8.88962C12.8471 7.70799 11.4237 7.11043 10.5802 7.93798L0.399504 17.9266C0.14397 18.1773 0 18.5203 0 18.8783V47.4064C0 48.1427 0.596893 48.7396 1.33319 48.7396H29.2815C29.624 48.7396 29.9533 48.6078 30.2013 48.3715L40.3113 38.7362C41.1823 37.906 40.5947 36.4379 39.3915 36.4379H14.1803C13.444 36.4379 12.8471 35.841 12.8471 35.1047Z',
         'M23.6716 0.355228L14.7144 9.4617C14.5156 9.66374 14.6588 10.0053 14.9422 10.0053H26.8009C26.9774 10.0053 27.1205 10.1483 27.1205 10.3248V22.4668C27.1205 22.6433 27.2635 22.7863 27.44 22.7863H39.4222C39.5987 22.7863 39.7417 22.9294 39.7417 23.1058V34.3166C39.7417 34.6013 40.0859 34.7439 40.2872 34.5426L49.2339 25.5959C49.2938 25.5359 49.3275 25.4547 49.3275 25.3699V12.881C49.3275 12.7046 49.1844 12.5615 49.008 12.5615H37.0258C36.8493 12.5615 36.7062 12.4184 36.7062 12.242V0.579291C36.7062 0.402822 36.5632 0.259766 36.3867 0.259766H23.8994C23.8137 0.259766 23.7316 0.294159 23.6716 0.355228Z']

if __name__ == '__main__':
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    mark = json.load(open(os.path.join(here, '..', 'mark.json')))
    out = {
        'ltc': norm([parse(LTC)])[0],
        'litvm': norm([parse(d) for d in LITVM]),        # [L piece, stepped piece]
        'argent': norm([[m['pts']] for m in mark]),        # two pieces, already y-up
    }
    # argent from mark.json is y-up already: undo the flip norm applied
    out['argent'] = [[[(x, -y) for x, y in poly] for poly in g] for g in out['argent']]
    json.dump(out, open(os.path.join(here, 'logos.json'), 'w'))
    print({k: [len(p) for g in (v if k != 'ltc' else [v]) for p in g] for k, v in out.items()})
