"""Inline site/ into one self-contained HTML (fonts, images, video as data URIs) -> Desktop."""
import base64, re, sys, mimetypes, os
ROOT = os.path.join(os.path.dirname(__file__), '..', 'site')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/Desktop/Argent Homepage v1.html')
MT = {'.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.jpg': 'image/jpeg'}
cache = {}
def uri(rel, base):
    p = os.path.normpath(os.path.join(base, rel))
    if p not in cache:
        ext = os.path.splitext(p)[1].lower()
        cache[p] = f"data:{MT.get(ext, 'application/octet-stream')};base64," + base64.b64encode(open(p, 'rb').read()).decode()
    return cache[p]
html = open(os.path.join(ROOT, 'index.html'), encoding='utf8').read()
css = open(os.path.join(ROOT, 'css/main.css'), encoding='utf8').read()
css = re.sub(r"url\((\.\./[^)'\"]+)\)", lambda m: f"url({uri(m.group(1), os.path.join(ROOT, 'css'))})", css)
html = html.replace('<link rel="stylesheet" href="css/main.css">', '<style>' + css + '</style>')
html = re.sub(r'<link rel="preload"[^>]*>\n?', '', html)
def js(m):
    src = open(os.path.join(ROOT, m.group(1)), encoding='utf8').read()
    src = re.sub(r"'(img/[^']+)'", lambda k: "'" + uri(k.group(1), ROOT) + "'", src)
    src = src.replace('</script', '<\\/script')
    return '<script>' + src + '</script>'
html = re.sub(r'<script src="([^"]+)"></script>', js, html)
html = re.sub(r'(src|href|poster)="(img/[^"]+)"', lambda m: f'{m.group(1)}="{uri(m.group(2), ROOT)}"', html)
html = re.sub(r'url\((img/[^)]+)\)', lambda m: f'url({uri(m.group(1), ROOT)})', html)
open(OUT, 'w', encoding='utf8').write(html)
print(OUT, round(len(html) / 1e6, 2), 'MB')
