"""General Sans outlines -> tex/letters.json, so film headlines can be real 3D letters. { char: [advance, [[cmd, x, y, ...], ...]] } in em units."""
import json, string, os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
H = os.path.dirname(os.path.abspath(__file__)); f = TTFont(sys.argv[1] if len(sys.argv) > 1 else H + '/../../v2/fonts/general-sans-w500.woff2'); gs, cm, U = f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm; O = {}
class P(BasePen):
    def __init__(s): super().__init__(gs); s.v = []
    def add(s, k, *p): s.v.append([k, *[round(c / U, 5) for q in p for c in q]])
    def _moveTo(s, a): s.add('moveTo', a)
    def _lineTo(s, a): s.add('lineTo', a)
    def _curveToOne(s, a, b, c): s.add('curveTo', a, b, c)
    def _qCurveToOne(s, a, b): s.add('qCurveTo', a, b)
for c in string.ascii_letters + string.digits + " .,'\u2019%:+$&" if len(sys.argv) > 2 else string.ascii_letters + string.digits + " .,'%:+$": p = P(); n = cm[ord(c)]; gs[n].draw(p); O[c] = [f['hmtx'][n][0] / U, p.v]
if len(sys.argv) > 2: O['L'][1] = [['moveTo', .074, 0], ['lineTo', .074, .71], ['lineTo', .226, .71], ['lineTo', .226, .128], ['lineTo', .553, .128], ['lineTo', .553, 0]]      # Geist's variable L crosses itself
json.dump(O, open(sys.argv[2] if len(sys.argv) > 2 else H + '/tex/letters.json', 'w'), separators=(',', ':')); print(len(O), {x[0] for g in O.values() for x in g[1]})
