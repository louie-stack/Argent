"""Bed for the "Our experience" reel (round 22): Pixabay 499581 ("Technology Tech"), cut on its own bars. The track opens up on "Giga Dex", again on "eight hundred and fifty
million", and again on "Litecoin"; from there it plays through untouched: "Argent" lands 8 beats before its real last hit, which then rings out in a room. python bed_exp.py"""
import json, os, re, numpy as np, librosa, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__))); sr = 48000; src = os.path.expanduser('~/Desktop/Buildstitch/Film/music/tools/pbm/499581.mp3')
y, _ = librosa.load(src, sr=sr, mono=False); m = librosa.resample(y.mean(0), orig_sr=sr, target_sr=22050); hp = 128; on = librosa.onset.onset_strength(y=m, sr=22050, hop_length=hp); T = librosa.times_like(on, sr=22050, hop_length=hp)
sc = lambda b, p: float(np.interp(p + np.arange(int(84 / b)) * b, T, on).mean()); c = sorted(((sc(b, p), b, p) for b in np.arange(.49, .54, .0001) for p in np.arange(0, .54, .01)), reverse=True)[:1][0]
c = max((sc(b, p), b, p) for b in np.arange(c[1] - .0002, c[1] + .0002, .00001) for p in np.arange(max(0, c[2] - .02), c[2] + .02, .002)); B, P = c[1], c[2]; BAR = 4 * B; print('beat', round(B, 5), 'bpm', round(60 / B, 2), 'phase', round(P, 3), 'score', round(c[0], 2), 'mean', round(float(on.mean()), 2))
low = librosa.onset.onset_strength(y=librosa.effects.preemphasis(m, coef=-.95), sr=22050, hop_length=hp); print('downbeat', [round(float(np.interp(P + k * B + np.arange(20) * BAR, T, low).mean()), 2) for k in range(4)])
# --- the spoken lines, by beat from "Giga": eight hundred on 16, Litecoin on 40, Argent on 64, last hit on 72
LEN, W = json.load(open('../len.json')), json.load(open('../words.json')); w = lambda k, x, n=0: [a for a, _, z in W[k] if z == x][n]; LEAD = .06; HEAD = 1.0; HIT = 72; RING = 3.3
KEY = {'exp4': (w('exp4', 'eight'), 16), 'exp6': (w('exp6', 'litecoin'), 40), 'exp9': (w('exp9', 'argent'), 64)}; G = {'exp1': .6}; H1 = HEAD + LEN['exp1'] + .6 + w('exp2', 'giga') - LEAD
t = HEAD + LEN['exp1'] + .6 + LEN['exp2']; prev = 'exp2'; ks = [f'exp{i}' for i in range(3, 10)]; run = []; W8 = {'exp2': 1.0, 'exp3': 1.0, 'exp4': 1.0, 'exp5': 1.05, 'exp6': 1.1, 'exp7': .85, 'exp8': 1.05}
for k in ks:
    run.append(prev); t += LEN[k]
    if k in KEY: x = H1 + KEY[k][1] * B + LEAD - KEY[k][0] - (t - LEN[k]); z = sum(W8[r] for r in run); G.update({r: x * W8[r] / z for r in run}); t += x; run = []
    prev = k
N = H1 + HIT * B + RING; TAIL = N - t; print('gaps', {k: round(v, 2) for k, v in G.items()}, 'giga', round(H1, 2), '850', round(H1 + 16 * B, 2), 'litecoin', round(H1 + 40 * B, 2), 'argent', round(H1 + 64 * B, 2), 'hit', round(H1 + 72 * B, 2), 'len', round(N, 2)); assert min(G.values()) > .3
s = open('../../film.js', encoding='utf8').read(); s, n = re.subn(r'exp: \{ head: [^{]*gaps: \{[^}]*\} *\}', lambda _: f"exp: {{ head: {HEAD}, tail: {TAIL:.4f}, gaps: {{ " + ', '.join(f'{k}: {v:.4f}' for k, v in sorted(G.items())) + ' } }', s, count=1); assert n == 1; open('../../film.js', 'w', encoding='utf8').write(s)
# --- the music, by beat number in the track
out = np.zeros((2, int(N * sr) + sr)); F = int(.03 * sr); at = lambda k: P + k * B
def lay(a, b, film):
    x = y[:, int(max(0, a) * sr):int(b * sr) + F].copy(); r = np.sin(np.linspace(0, np.pi / 2, F)); x[:, :F] *= r; x[:, -F:] *= r[::-1]; i = int(film * sr); q = min(x.shape[1], out.shape[1] - i); out[:, i:i + q] += x[:, :q]
lay(at(36) - H1, at(48), 0); lay(at(96), at(120), H1 + 12 * B); lay(at(128), min(at(164) + RING, y.shape[1] / sr - .1), H1 + 36 * B)
# the last hit rings: a soft 3 second room on the final beat only
i = int((H1 + HIT * B - .02) * sr); dry = np.zeros_like(out); m0 = int(.55 * sr); dry[:, i:i + m0] = out[:, i:i + m0] * np.cos(np.linspace(0, np.pi / 2, m0)); rng = np.random.default_rng(7); tt = np.arange(int(3.4 * sr)) / sr
from scipy.signal import fftconvolve, butter, sosfilt
for c in (0, 1): ir = sosfilt(butter(2, [120, 5200], 'band', fs=sr, output='sos'), rng.standard_normal(len(tt))) * np.exp(-tt * 1.35) * np.minimum(1, tt / .02); wet = fftconvolve(dry[c], ir)[:out.shape[1]]; wet *= .95 * np.abs(dry[c]).max() / (np.abs(wet).max() + 1e-9); out[c] += wet
out = out[:, :int(N * sr)]; f = int(.25 * sr); out[:, :f] *= np.linspace(0, 1, f); f = int(1.3 * sr); out[:, -f:] *= np.cos(np.linspace(0, np.pi / 2, f))
ref, _ = sf.read('bed_trade_v1.wav'); out *= np.sqrt(np.mean(ref ** 2)) / np.sqrt(np.mean(out ** 2)); out = np.tanh(out) if np.abs(out).max() > .98 else out; sf.write('bed_exp.wav', out.T, sr); print('peak', round(float(np.abs(out).max()), 2), ' '.join(f"{20 * np.log10(np.sqrt(np.mean(out[:, t:t + sr] ** 2)) + 1e-5):.0f}" for t in range(0, out.shape[1] - sr, sr)))
