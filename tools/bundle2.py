"""Inline v2/ into one self-contained HTML (fonts, images, ES modules as data URIs)."""
import base64, re, sys, os
ROOT = os.path.join(os.path.dirname(__file__), '..', 'v2')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(os.path.join(ROOT, '..', '..', 'Argent Homepage v2.html'))
MT = {'.mp4': 'video/mp4', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.js': 'text/javascript', '.vtt': 'text/vtt'}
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
def tok(s):  # coin3d.js builds these names from a template string
    d = {f'{k}_{c}': uri(f'img/tok_{k}_{c}.webp') for k in ('ltc', 'zkltc', 'litvm') for c in 'nr'}
    return re.sub(r'`img/tok_\$\{t\.k\}_([nr])\.webp`', lambda m: "window.__tok[t.k + '_" + m.group(1) + "']", s), d
def js(m): return '<script>' + imgs(rd(m.group(1))).replace('</script', '<\\/script') + '</script>'
html = re.sub(r'<script src="([^"]+)"></script>', js, html)
# modules: each embedded once as a data URI, wired together with an import map (no nesting)
import json
fix = lambda t: (t.replace('"./three.core.min.js"', '"argent:three-core"').replace("'./three.module.min.js'", "'argent:three'")
                  .replace("'../vendor/three.module.min.js'", "'argent:three'").replace("'./studio.js'", "'argent:studio'").replace("'./coins.js'", "'argent:coins'")
                  .replace("'../vendor/RoundedBoxGeometry.js'", "'argent:rbox'")
                  .replace("'./set.js'", "'argent:set'").replace("'../vendor/SVGLoader.js'", "'argent:svgloader'"))
# round 7: studio/set/scenes (real-time 3D) are no longer loaded by the page, so they stay out of the bundle
M = {'argent:three-core': 'vendor/three.core.min.js', 'argent:three': 'vendor/three.module.min.js', 'argent:coins': 'js/coins.js', 'argent:coin3d': 'js/coin3d.js'}
imap = {k: b64(tok(fix(imgs(rd(v))))[0].encode(), '.js') for k, v in M.items()}
html = html.replace("'./js/coins.js'", "'argent:coins'").replace("'./js/coin3d.js'", "'argent:coin3d'").replace("'./js/scenes.js'", "'argent:scenes'")
html = html.replace('<script type="module">', '<script type="importmap">' + json.dumps({'imports': imap}) + '</script>\n<script type="module">', 1)
# media (dark set only) is looked up by main.js through window.__media
# the four films go in at 720p so the single file stays light to open (the site itself serves 1080p)
import subprocess, tempfile
LITE = tempfile.mkdtemp()
def film(f):
    if not (f.startswith('film_') and f.endswith('.mp4') and '_dark' not in f): return uri(f'media/{f}')
    o = os.path.join(LITE, f); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(ROOT, 'media', f), '-vf', 'scale=1280:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', o], check=True)
    return 'data:video/mp4;base64,' + base64.b64encode(open(o, 'rb').read()).decode()
media = {f'media/{f}': film(f) for f in sorted(os.listdir(os.path.join(ROOT, 'media'))) if '_dark.' in f or f.startswith('film_')}
html = html.replace('<body>', '<body>\n<script>window.__media=' + json.dumps(media) + ';window.__tok=' + json.dumps(tok('')[1]) + '</script>', 1)
html = re.sub(r'(src|href|content)="(img/[^"]+)"', lambda m: f'{m.group(1)}="{uri(m.group(2))}"', html)
open(OUT, 'w', encoding='utf8').write(html)
print(OUT, round(len(html) / 1e6, 2), 'MB')
