"""Bed for the "Our experience" reel: Pixabay 499581 ("Technology Tech"), cut on its own bars: it steps up on "$850M", drops back while the contracts are shown,
comes in again on "Now, that same team", and closes on the track's real ending. The gaps between lines are set so each key word sits on a beat. python bed_exp.py"""
import json, os, re, numpy as np, librosa, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__))); sr = 48000; src = os.path.expanduser('~/Desktop/Buildstitch/Film/music/tools/pbm/499581.mp3')
y, _ = librosa.load(src, sr=sr, mono=False); m = librosa.resample(y.mean(0), orig_sr=sr, target_sr=22050); hp = 128; on = librosa.onset.onset_strength(y=m, sr=22050, hop_length=hp); T = librosa.times_like(on, sr=22050, hop_length=hp)
sc = lambda b, p: float(np.interp(p + np.arange(int(84 / b)) * b, T, on).mean()); c = sorted(((sc(b, p), b, p) for b in np.arange(.49, .54, .0001) for p in np.arange(0, .54, .01)), reverse=True)[:1][0]
c = max((sc(b, p), b, p) for b in np.arange(c[1] - .0002, c[1] + .0002, .00001) for p in np.arange(max(0, c[2] - .02), c[2] + .02, .002)); B, P = c[1], c[2]; BAR = 4 * B; print('beat', round(B, 5), 'bpm', round(60 / B, 2), 'phase', round(P, 3), 'score', round(c[0], 2), 'mean', round(float(on.mean()), 2))
low = librosa.onset.onset_strength(y=librosa.effects.preemphasis(m, coef=-.95), sr=22050, hop_length=hp); print('downbeat', [round(float(np.interp(P + k * B + np.arange(20) * BAR, T, low).mean()), 2) for k in range(4)])
# --- the spoken lines: key word of each line on a beat, "$850M" on beat 0, "Now" on beat 44
LEN, W = json.load(open('../len.json')), json.load(open('../words.json')); w = lambda k, x, n=0: [a for a, _, z in W[k] if z == x][n]; LEAD = .1
KEY = {'exp3': w('exp3', 'eight'), 'exp4': w('exp4', 'single'), 'exp5': w('exp5', 'no'), 'exp6': w('exp6', 'open'), 'exp7': w('exp7', 'nobody'), 'exp8': 0.0}; BASE = {'exp1': .62, 'exp2': .7, 'exp3': .75, 'exp4': .85, 'exp5': .7, 'exp6': .65, 'exp7': .75}; HEAD = 1.0
t = HEAD + LEN['exp1'] + BASE['exp1'] + LEN['exp2'] + BASE['exp2']; H1 = t + KEY['exp3'] - LEAD; G = dict(BASE); t += LEN['exp3']
best = None      # small choices of beat for each line; keep the pauses closest to natural and arrive on beat 44
import itertools
def walk(t, ks, acc, cost):
    global best
    if not ks:
        if best is None or cost < best[0]: best = (cost, acc)
        return
    prev, k = ks[0]; free = t + BASE[prev] + KEY[k] - LEAD; n0 = round((free - H1) / B)
    for n in ([44] if k == 'exp8' else [n0 - 1, n0, n0 + 1]):
        g = H1 + n * B + LEAD - KEY[k] - t
        if .38 <= g <= 1.35: walk(t + g + LEN[k], ks[1:], {**acc, prev: g}, cost + (g - BASE[prev]) ** 2)
walk(t, [('exp3', 'exp4'), ('exp4', 'exp5'), ('exp5', 'exp6'), ('exp6', 'exp7'), ('exp7', 'exp8')], {}, 0); G.update(best[1]); H2 = H1 + 44 * B; e8 = H2 + LEAD; end = e8 + LEN['exp8']; N = 45.2; print('gaps', {k: round(v, 3) for k, v in G.items()}, 'H1', round(H1, 2), 'H2', round(H2, 2), 'argent', round(e8 + w('exp8', 'argent'), 2), 'beat', round(H2 + 8 * B, 2))
s = open('../../film.js', encoding='utf8').read(); s, n = re.subn(r'exp: \{ head: [^{]*gaps: \{[^}]*\} *\}', lambda _: f"exp: {{ head: {HEAD}, tail: {N - end:.4f}, gaps: {{ " + ', '.join(f'{k}: {v:.4f}' for k, v in sorted(G.items())) + ' } }', s, count=1); assert n == 1; open('../../film.js', 'w', encoding='utf8').write(s)
# --- the music, by beat number in the track
out = np.zeros((2, int(N * sr) + sr)); F = int(.03 * sr); at = lambda k: P + k * B
def lay(a, b, film):
    x = y[:, int(max(0, a) * sr):int(b * sr) + F].copy(); r = np.sin(np.linspace(0, np.pi / 2, F)); x[:, :F] *= r; x[:, -F:] *= r[::-1]; i = int(film * sr); q = min(x.shape[1], out.shape[1] - i); out[:, i:i + q] += x[:, :q]
lay(at(36) - H1, at(68), 0); lay(at(88), at(108), H1 + 32 * B); lay(at(156), at(164) + 3.2, H2 + 8 * B)
out = out[:, :int(N * sr)]; f = int(.25 * sr); out[:, :f] *= np.linspace(0, 1, f); f = int(.8 * sr); out[:, -f:] *= np.cos(np.linspace(0, np.pi / 2, f))
ref, _ = sf.read('bed_trade_v1.wav'); out *= np.sqrt(np.mean(ref ** 2)) / np.sqrt(np.mean(out ** 2)); out = np.tanh(out) if np.abs(out).max() > .98 else out; sf.write('bed_exp.wav', out.T, sr); print('peak', round(float(np.abs(out).max()), 2), ' '.join(f"{20 * np.log10(np.sqrt(np.mean(out[:, t:t + sr] ** 2)) + 1e-5):.0f}" for t in range(0, out.shape[1] - sr, sr)))
