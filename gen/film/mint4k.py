# film-only coin faces at 3072 px (the page keeps its light 1024 copies). python gen/film/mint4k.py
import subprocess, os, shutil, sys
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); I = R + '/v2/img/'; O = R + '/gen/film/tex/'; os.makedirs(O, exist_ok=True)
os.environ['USDC_LEGEND'] = 'USD COIN'
for k in [a for a in sys.argv[1:] if a != 'back'] or [] if len(sys.argv) > 1 else ('arg', 'zkltc', 'usdc', 'ltc', 'litvm', 'yours'):
    p = 'coin' if k == 'arg' else 'tok_' + k; names = [f'{p}_{x}.png' for x in ('n', 'r', 'n_bl')]
    keep = {n: open(I + n, 'rb').read() for n in names if os.path.exists(I + n)}          # the page's own files go back exactly as they were
    try:
        subprocess.run([sys.executable, R + '/gen/obverse.py', '3072', k], check=True, stdout=subprocess.DEVNULL)
        for x in 'nr': Image.open(f'{I}{p}_{x}.png').convert('RGB').save(f'{O}{k}_{x}.webp', quality=95, method=4)
    finally:
        for n in names:
            if n in keep: open(I + n, 'wb').write(keep[n])
            elif os.path.exists(I + n): os.remove(I + n)
    print(k, flush=True)
# the reverse (temple) face, same treatment
if len(sys.argv) < 2 or 'back' in sys.argv:
    names = [I + 'coin_back_n.png', I + 'coin_back_r.png', R + '/gen/reverse_h.npy']; keep = {n: open(n, 'rb').read() for n in names if os.path.exists(n)}
    try:
        subprocess.run([sys.executable, R + '/gen/reverse.py', '3072'], check=True, stdout=subprocess.DEVNULL)
        for x in 'nr': Image.open(f'{I}coin_back_{x}.png').convert('RGB').save(f'{O}back_{x}.webp', quality=95, method=4)
    finally:
        for n in names:
            if n in keep: open(n, 'wb').write(keep[n])
            elif os.path.exists(n): os.remove(n)
