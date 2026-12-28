"""Music bed for "What makes Argent different": Pixabay 641826 ("Cinematic Electronic"), cut on its own bar lines (2.1 s) so its hits land on the film's:
13.1 s in the track = "Every hour", 101.3 = the finale, 109.7 = the last hit under the logo. python bed.py <time of "every"> <time of "so the more"> <film length>"""
import sys, numpy as np, librosa, soundfile as sf, os
T1, T2, N = map(float, sys.argv[1:4]); OUT = sys.argv[4] if len(sys.argv) > 4 else 'bed'; sr = 48000; H = os.path.dirname(os.path.abspath(__file__))
y, _ = librosa.load(os.path.expanduser('~/Desktop/Buildstitch/Film/music/tools/pbm/641826.mp3'), sr=sr, mono=False); BAR = 2.1; h1, h2 = T1 - .1, T2 - .1; n = (h2 - h1) / BAR; nb = round(n); print('bars between hits', round(n, 3))
m = librosa.resample(y.mean(0)[:int(95 * sr)], orig_sr=sr, target_sr=11025); C = librosa.feature.chroma_stft(y=m, sr=11025, hop_length=512); f = lambda t: int(t * 11025 / 512); best = []
for j in range(3, nb - 2):      # where to hop from the first half to the run-up: where the harmony on both sides of the join matches best
    a, b = 13.1 + j * BAR, 92.9 - (nb - j) * BAR; s = sum(np.mean([np.corrcoef(C[:, f(a + o) + i], C[:, f(b + o) + i])[0, 1] for i in range(f(BAR))]) for o in (-BAR, 0)); best.append((round(float(s), 3), j))
j = max(best)[1]; print(sorted(best, reverse=True)[:4]); out = np.zeros((2, int(N * sr) + sr)); F = int(.03 * sr)
def lay(a, b, at):      # track seconds a..b placed at film second `at`, 30 ms equal-power joins
    x = y[:, int(a * sr):int(b * sr) + F].copy(); w = np.sin(np.linspace(0, np.pi / 2, F)); x[:, :F] *= w; x[:, -F:] *= w[::-1]; i = int(at * sr); q = min(x.shape[1], out.shape[1] - i); out[:, i:i + q] += x[:, :q]
s0 = max(0, 13.1 - h1); A = 13.1 + j * BAR; g = 4.7 - 13.1 + h1; lay(s0, 4.7 - BAR, max(0, h1 - 13.1)); lay(21.5 - BAR, 21.5, g - BAR); lay(4.7, 13.1 - BAR, g); lay(21.5 - BAR, 21.5, h1 - BAR); lay(13.1, A, h1)
# the track goes silent for a moment before its early hits (4 s, 12 s) and the last big one (91 s): a full bar that also leads into a new phrase is used instead
lay(92.9 - (nb - j) * BAR, 92.9 - BAR, h1 + j * BAR); lay(88.7 - BAR, 88.7, h2 - BAR); lay(101.3, 114.2, h2)
out = out[:, :int(N * sr)]; k = int(1.3 * sr); out[:, -k:] *= np.cos(np.linspace(0, np.pi / 2, k)); sf.write(f'{H}/{OUT}.wav', out.T, sr); print('join at', round(h1 + j * BAR, 2), 'final hit', round(h2 + 8.4, 2), 'of', N)
