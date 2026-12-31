"""Bed for the "Our experience" reel (round 21): Pixabay 499581 ("Technology Tech"), cut on its own bars. The track opens up on the GIGA name, builds and opens up again
on "$850M", and its real last hit lands on "Argent". The gaps between lines are set so each key word sits on a beat or half beat. python bed_exp.py"""
import json, os, re, numpy as np, librosa, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__))); sr = 48000; src = os.path.expanduser('~/Desktop/Buildstitch/Film/music/tools/pbm/499581.mp3')
y, _ = librosa.load(src, sr=sr, mono=False); m = librosa.resample(y.mean(0), orig_sr=sr, target_sr=22050); hp = 128; on = librosa.onset.onset_strength(y=m, sr=22050, hop_length=hp); T = librosa.times_like(on, sr=22050, hop_length=hp)
sc = lambda b, p: float(np.interp(p + np.arange(int(84 / b)) * b, T, on).mean()); c = sorted(((sc(b, p), b, p) for b in np.arange(.49, .54, .0001) for p in np.arange(0, .54, .01)), reverse=True)[:1][0]
c = max((sc(b, p), b, p) for b in np.arange(c[1] - .0002, c[1] + .0002, .00001) for p in np.arange(max(0, c[2] - .02), c[2] + .02, .002)); B, P = c[1], c[2]; BAR = 4 * B; print('beat', round(B, 5), 'bpm', round(60 / B, 2), 'phase', round(P, 3), 'score', round(c[0], 2), 'mean', round(float(on.mean()), 2))
low = librosa.onset.onset_strength(y=librosa.effects.preemphasis(m, coef=-.95), sr=22050, hop_length=hp); print('downbeat', [round(float(np.interp(P + k * B + np.arange(20) * BAR, T, low).mean()), 2) for k in range(4)])
# --- the spoken lines: "GIGA" on beat 0, "eight hundred" on 32, "Argent" on 64; the rest on the nearest half beat
import itertools
LEN, W = json.load(open('../len.json')), json.load(open('../words.json')); w = lambda k, x, n=0: [a for a, _, z in W[k] if z == x][n]; LEAD = .06; HEAD = 1.0; TAIL = 5.2
KEY = {'exp3': w('exp3', 'swap'), 'exp4': w('exp4', 'nvidia'), 'exp5': w('exp5', 'share'), 'exp6': w('exp6', 'eight'), 'exp7': w('exp7', 'forty'), 'exp8': w('exp8', 'no'), 'exp9': w('exp9', 'argent')}
BASE = {'exp1': .6, 'exp2': 1.0, 'exp3': 1.3, 'exp4': .8, 'exp5': .75, 'exp6': .7, 'exp7': .8, 'exp8': .75}; FIX = {'exp6': 32, 'exp9': 64}
H1 = HEAD + LEN['exp1'] + BASE['exp1'] + w('exp2', 'giga') - LEAD; best = None
def walk(t, ks, acc, cost):
    global best
    if best and cost >= best[0]: return
    if not ks: best = (cost, acc); return
    prev, k = ks[0]; n0 = round((t + BASE[prev] + KEY[k] - LEAD - H1) / B * 2) / 2
    for n in ([FIX[k]] if k in FIX else [n0 + d / 2 for d in range(-4, 5)]):
        g = H1 + n * B + LEAD - KEY[k] - t
        if .3 <= g <= 2.4: walk(t + g + LEN[k], ks[1:], {**acc, prev: g}, cost + (g - BASE[prev]) ** 2 + (.02 if n % 1 else 0))
ks = ['exp2', 'exp3', 'exp4', 'exp5', 'exp6', 'exp7', 'exp8', 'exp9']; walk(HEAD + LEN['exp1'] + BASE['exp1'] + LEN['exp2'], list(zip(ks, ks[1:])), {}, 0); G = {'exp1': BASE['exp1'], **best[1]}
end = HEAD + sum(LEN[k] for k in ['exp1'] + ks) + sum(G.values()); N = end + TAIL; print('gaps', {k: round(v, 2) for k, v in G.items()}, 'giga', round(H1, 2), '850', round(H1 + 32 * B, 2), 'argent', round(H1 + 64 * B, 2), 'len', round(N, 2))
s = open('../../film.js', encoding='utf8').read(); s, n = re.subn(r'exp: \{ head: [^{]*gaps: \{[^}]*\} *\}', lambda _: f"exp: {{ head: {HEAD}, tail: {N - end:.4f}, gaps: {{ " + ', '.join(f'{k}: {v:.4f}' for k, v in sorted(G.items())) + ' } }', s, count=1); assert n == 1; open('../../film.js', 'w', encoding='utf8').write(s)
# --- the music, by beat number in the track
out = np.zeros((2, int(N * sr) + sr)); F = int(.03 * sr); at = lambda k: P + k * B
def lay(a, b, film):
    x = y[:, int(max(0, a) * sr):int(b * sr) + F].copy(); r = np.sin(np.linspace(0, np.pi / 2, F)); x[:, :F] *= r; x[:, -F:] *= r[::-1]; i = int(film * sr); q = min(x.shape[1], out.shape[1] - i); out[:, i:i + q] += x[:, :q]
lay(at(36) - H1, at(64), 0); lay(at(96), at(116), H1 + 28 * B); lay(at(148), at(164) + 5.5, H1 + 48 * B)
out = out[:, :int(N * sr)]; f = int(.25 * sr); out[:, :f] *= np.linspace(0, 1, f); f = int(.8 * sr); out[:, -f:] *= np.cos(np.linspace(0, np.pi / 2, f))
ref, _ = sf.read('bed_trade_v1.wav'); out *= np.sqrt(np.mean(ref ** 2)) / np.sqrt(np.mean(out ** 2)); out = np.tanh(out) if np.abs(out).max() > .98 else out; sf.write('bed_exp.wav', out.T, sr); print('peak', round(float(np.abs(out).max()), 2), ' '.join(f"{20 * np.log10(np.sqrt(np.mean(out[:, t:t + sr] ** 2)) + 1e-5):.0f}" for t in range(0, out.shape[1] - sr, sr)))
