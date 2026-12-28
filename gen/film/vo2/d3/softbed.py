"""A calm bed: the track's opening joined once to its own ending, where the two match best. python softbed.py <mp3> <film length> <out name> [lead: seconds of the track to skip at least]"""
import sys, os, numpy as np, librosa, soundfile as sf
src, N, name = sys.argv[1], float(sys.argv[2]), sys.argv[3]; lead = float(sys.argv[4]) if len(sys.argv) > 4 else 0; H = os.path.dirname(os.path.abspath(__file__)); sr = 48000
y, _ = librosa.load(src, sr=sr, mono=False); y = np.vstack([y, y]) if y.ndim == 1 else y; m = librosa.resample(y.mean(0), orig_sr=sr, target_sr=16000); hp = 160
M = librosa.power_to_db(librosa.feature.melspectrogram(y=m, sr=16000, n_fft=1024, hop_length=hp, n_mels=48)); O = np.maximum(0, np.diff(M, axis=1, prepend=M[:, :1])); C = librosa.feature.chroma_stft(y=m, sr=16000, n_fft=2048, hop_length=hp)
F = np.vstack([(O - O.mean(1, keepdims=True)) / (O.std(1, keepdims=True) + 1e-6), 1.6 * (C - C.mean(1, keepdims=True)) / (C.std(1, keepdims=True) + 1e-6)])
db = librosa.amplitude_to_db(librosa.feature.rms(y=m, hop_length=hp)[0], ref=np.max); E = np.where(db > -42)[0][-1] / 100; best = (-9,)
nz = lambda a: a / (np.linalg.norm(a) + 1e-6); W = 300
for J in np.arange(12, N - 14, .5):                 # film time of the join
    for lag in np.arange(E - (N - .15) - lead - 6, E - (N - .15) - lead, .01):          # how much of the track is skipped there
        s0 = E - (N - .15) - lag; a = int((J + s0) * 100); b = int((J + s0 + lag) * 100)
        if lag < 4 or s0 < lead or a - W < 0 or b + W > F.shape[1]: continue
        c = float((nz(F[:, a - W:a + W:2]) * nz(F[:, b - W:b + W:2])).sum())
        if c > best[0]: best = (c, J, lag, s0)
c, J, lag, s0 = best; k = int(.05 * sr); i = lambda t: int(t * sr); A = y[:, i(s0):i(s0 + J) + k].copy(); B = y[:, i(s0 + J + lag):i(s0 + J + lag) + i(N - J)].copy(); w = np.sin(np.linspace(0, np.pi / 2, k))
o = np.zeros((2, i(N))); A[:, -k:] *= w[::-1]; B[:, :k] *= w; o[:, :A.shape[1]] += A; q = min(B.shape[1], o.shape[1] - i(J)); o[:, i(J):i(J) + q] += B[:, :q]
f = i(.25); o[:, :f] *= np.linspace(0, 1, f); f = i(.5); o[:, -f:] *= np.linspace(1, 0, f); ref, _ = sf.read(H + '/bed_trade_v1.wav'); o *= np.sqrt(np.mean(ref ** 2)) * 10 ** (-1.5 / 20) / np.sqrt(np.mean(o ** 2)); o = np.tanh(o) if np.abs(o).max() > .98 else o
sf.write(f'{H}/{name}.wav', o.T, sr); r = [20 * np.log10(np.sqrt(np.mean(o[:, t:t + sr] ** 2)) + 1e-5) for t in range(0, o.shape[1] - sr, 2 * sr)]
print(name, 'match', round(c, 2), 'join at', round(J, 2), 'skips', round(lag, 2), 'from', round(s0, 2), '|', ' '.join(f'{v:.0f}' for v in r))
