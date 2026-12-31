"""python tools/livecheck.py: does the live site serve exactly the files in v2/? Compares every published file by content."""
import subprocess, hashlib, urllib.request, urllib.parse, os, sys; from concurrent.futures import ThreadPoolExecutor
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); U = 'https://argent-chi.vercel.app/'; fs = [f[3:] for f in subprocess.check_output(['git', 'ls-files', 'v2'], cwd=R, text=True).splitlines()]
def ck(f):
    try: d = urllib.request.urlopen(urllib.request.Request(U + ('' if f == 'index.html' else urllib.parse.quote(f)), headers={'User-Agent': 'Mozilla/5.0', 'Cache-Control': 'no-cache'}), timeout=40).read()
    except Exception as e: return f, str(e)
    n = lambda b: hashlib.sha1(b.replace(b'\r\n', b'\n')).hexdigest(); return f, 'same' if n(d) == n(open(f'{R}/v2/{f}', 'rb').read()) else 'DIFFERENT'
r = list(ThreadPoolExecutor(12).map(ck, fs)); bad = [x for x in r if x[1] != 'same']; print(len(r), 'files,', len(bad), 'not matching', bad[:12])
