"""Inline v2/ into one self-contained HTML (fonts, images, ES modules as data URIs)."""
import base64, re, sys, os
ROOT = os.path.join(os.path.dirname(__file__), '..', 'v2')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/Desktop/Argent Homepage v2.html')
MT = {'.mp4': 'video/mp4', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.js': 'text/javascript'}
cache = {}
def b64(data, ext): return f"data:{MT[ext]};base64," + base64.b64encode(data).decode()
def uri(rel, base=ROOT):
    p = os.path.normpath(os.path.join(base, rel))
    if p not in cache: cache[p] = b64(open(p, 'rb').read(), os.path.splitext(p)[1].lower())
    return cache[p]
def rd(rel): return open(os.path.join(ROOT, rel), encoding='utf8').read()
html = rd('index.html'); css = rd('css/main.css')
css = re.sub(r"url\(['\"]?(\.\./[^)'\"]+)['\"]?\)", lambda m: f"url({uri(m.group(1), os.path.join(ROOT, 'css'))})", css)
html = html.replace('<link rel="stylesheet" href="css/main.css">', '<style>' + css + '</style>')
html = re.sub(r'<link rel="preload"[^>]*>\n?', '', html)
imgs = lambda s: re.sub(r"'(img/[^']+)'", lambda k: "'" + uri(k.group(1)) + "'", s)
def js(m): return '<script>' + imgs(rd(m.group(1))).replace('</script', '<\\/script') + '</script>'
html = re.sub(r'<script src="([^"]+)"></script>', js, html)
# modules: each embedded once as a data URI, wired together with an import map (no nesting)
import json
fix = lambda t: (t.replace('"./three.core.min.js"', '"argent:three-core"').replace("'./three.module.min.js'", "'argent:three'")
                  .replace("'../vendor/three.module.min.js'", "'argent:three'").replace("'./studio.js'", "'argent:studio'")
                  .replace("'../vendor/RoundedBoxGeometry.js'", "'argent:rbox'")
                  .replace("'./set.js'", "'argent:set'").replace("'../vendor/SVGLoader.js'", "'argent:svgloader'"))
# round 7: studio/set/scenes (real-time 3D) are no longer loaded by the page, so they stay out of the bundle
M = {'argent:three-core': 'vendor/three.core.min.js', 'argent:three': 'vendor/three.module.min.js', 'argent:coins': 'js/coins.js', 'argent:coin3d': 'js/coin3d.js'}
imap = {k: b64(fix(imgs(rd(v))).encode(), '.js') for k, v in M.items()}
html = html.replace("'./js/coins.js'", "'argent:coins'").replace("'./js/coin3d.js'", "'argent:coin3d'").replace("'./js/scenes.js'", "'argent:scenes'")
html = html.replace('<script type="module">', '<script type="importmap">' + json.dumps({'imports': imap}) + '</script>\n<script type="module">', 1)
# media (dark set only) is looked up by main.js through window.__media
media = {f'media/{f}': uri(f'media/{f}') for f in sorted(os.listdir(os.path.join(ROOT, 'media'))) if '_dark.' in f}
html = html.replace('<body>', '<body>\n<script>window.__media=' + json.dumps(media) + '</script>', 1)
html = re.sub(r'(src|href|content)="(img/[^"]+)"', lambda m: f'{m.group(1)}="{uri(m.group(2))}"', html)
open(OUT, 'w', encoding='utf8').write(html)
print(OUT, round(len(html) / 1e6, 2), 'MB')
