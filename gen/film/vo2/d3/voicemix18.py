"""Best take of each line per voice -> one mp3 per voice, treated and mixed over the Trade music as in the film."""
import json, os, subprocess as sp, numpy as np, librosa, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
O = '../../../../../Argent voice options/New voices 30 Dec'; os.makedirs(O, exist_ok=True); K = ['trade1', 'trade2', 'trade3', 'trade4']; SR = 24000
R = json.load(open('score_v18.json')); N = {'v_onyx': '1 - Deep American man', 'v_eric': '2 - Lighter American man', 'v_echo': '3 - Even American man', 'v_fable': '4 - British man', 'v_bella': '5 - American woman A', 'v_sarah': '6 - American woman B'}
def pick(v, k):
    r = [x for x in R if x[1].replace('\\', '/').startswith(v + '/') and x[0] == k]; ok = [x for x in r if x[2]]
    if not ok: print('NO CLEAN TAKE', v, k, [x[7] for x in r])
    return max(ok or r, key=lambda x: x[8] + .02 * min(x[3], 4) - .1 * max(0, x[6] - .7))[1]
def make(name, files):
    out = [np.zeros(int(.8 * SR))]
    for f in files:
        y, _ = librosa.load(f, sr=SR); y, _ = librosa.effects.trim(y, top_db=38); y = y * (.1 / np.sqrt(np.mean(y[np.abs(y) > .01] ** 2))); n = int(.02 * SR); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n); out += [y, np.zeros(int(.6 * SR))]
    y = np.concatenate(out + [np.zeros(SR)]); D = len(y) / SR; t = f'tmp_{name[:1]}.wav'; sf.write(t, y, SR)
    fc = f'[0:a]aresample=48000,highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=4200:t=q:w=1.2:g=1.5,acompressor=threshold=-22dB:ratio=2.2:attack=12:release=160:makeup=1.4,asplit[v][k];[1:a]volume=-15dB[m];[m][k]sidechaincompress=threshold=0.02:ratio=3.2:attack=40:release=380[d];[v][d]amix=inputs=2:normalize=0:weights=1 0.8,afade=t=out:st={D - 1.2}:d=1.2,loudnorm=I=-16:TP=-1.5'
    sp.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', t, '-i', 'soft_d.wav', '-filter_complex', fc, '-t', f'{D:.2f}', '-ar', '48000', '-b:a', '192k', f'{O}/{name}.mp3'], check=True); os.remove(t); print(name, round(D, 1), 's', [os.path.basename(f) for f in files])
P = json.load(open('../picks.json')); jobs = [('0 - Current voice', ['../' + P[k] for k in K])] + [(n, [pick(v, k) for k in K]) for v, n in N.items()]
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda j: make(*j), jobs))
