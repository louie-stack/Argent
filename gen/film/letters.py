"""General Sans outlines -> tex/letters.json, so film headlines can be real 3D letters. { char: [advance, [[cmd, x, y, ...], ...]] } in em units."""
import json, string, os
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
H = os.path.dirname(os.path.abspath(__file__)); f = TTFont(H + '/../../v2/fonts/general-sans-w500.woff2'); gs, cm, U = f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm; O = {}
class P(BasePen):
    def __init__(s): super().__init__(gs); s.v = []
    def add(s, k, *p): s.v.append([k, *[round(c / U, 5) for q in p for c in q]])
    def _moveTo(s, a): s.add('moveTo', a)
    def _lineTo(s, a): s.add('lineTo', a)
    def _curveToOne(s, a, b, c): s.add('curveTo', a, b, c)
    def _qCurveToOne(s, a, b): s.add('qCurveTo', a, b)
for c in string.ascii_letters + string.digits + " .,'%:+$": p = P(); n = cm[ord(c)]; gs[n].draw(p); O[c] = [f['hmtx'][n][0] / U, p.v]
json.dump(O, open(H + '/tex/letters.json', 'w'), separators=(',', ':')); print(len(O), {x[0] for g in O.values() for x in g[1]})
