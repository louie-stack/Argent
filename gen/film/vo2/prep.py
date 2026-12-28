"""Chosen takes -> trimmed, levelled wavs + len.json (seconds) + words.json (when each script word is spoken)."""
import json, os, re, sys, difflib, numpy as np, librosa, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.chdir(os.path.dirname(os.path.abspath(__file__)))
from faster_whisper import WhisperModel
from lines import L
P = json.load(open('picks.json')); m = WhisperModel('small.en', device='cpu', compute_type='int8'); os.makedirs('cut', exist_ok=True)
n = lambda s: re.sub('[^a-z]', '', s.lower().replace('90', 'ninety').replace('19', 'nineteen'))
rd = lambda f: json.load(open(f)) if os.path.exists(f) else {}
Ln, W = rd('len.json'), rd('words.json')      # python prep.py [lines...]: only those are redone
for k, T in L.items():
    if sys.argv[1:] and k not in sys.argv[1:]: continue
    y, sr = librosa.load(P[k], sr=None); _, (a, b) = librosa.effects.trim(y, top_db=38, frame_length=1024, hop_length=128)
    a = max(0, a - int(.03 * sr)); b = min(len(y), b + int(.10 * sr)); y = y[a:b]; f = int(.012 * sr); y[:f] *= np.linspace(0, 1, f); f = int(.06 * sr); y[-f:] *= np.linspace(1, 0, f)
    v = y[np.abs(librosa.util.fix_length(librosa.feature.rms(y=y, hop_length=512)[0].repeat(512), size=len(y))) > .01]; y = y * (10 ** (-20 / 20) / (np.sqrt(np.mean(v ** 2)) + 1e-9)); y = np.tanh(y * 1.02) if np.abs(y).max() > .98 else y
    sf.write(f'cut/{k}.wav', y, sr); D = len(y) / sr; Ln[k] = round(D, 3)
    sg, _ = m.transcribe(librosa.resample(y, orig_sr=sr, target_sr=16000).astype('float32'), word_timestamps=True, beam_size=5); H = [(w.start, w.end, n(w.word)) for s in sg for w in s.words]
    S = [n(x) for x in T.split()]; t = [None] * len(S)
    for i, j, z in difflib.SequenceMatcher(None, S, [h[2] for h in H], False).get_matching_blocks():
        for q in range(z): t[i + q] = H[j + q][:2]
    c = [i for i, x in enumerate(t) if x]; miss = [S[i] for i, x in enumerate(t) if not x]
    s = np.interp(range(len(S)), [-1] + c + [len(S)], [0] + [t[i][0] for i in c] + [D]); W[k] = [[round(float(s[i]), 3), round(float(t[i][1] if t[i] else s[i] + .2), 3), S[i]] for i in range(len(S))]
    gaps = [round(H[i + 1][0] - H[i][1], 2) for i in range(len(H) - 1)]; print(f'{k:9} {D:5.2f}s  longest pause {max(gaps):.2f}  unmatched {miss}')
    json.dump(Ln, open('len.json', 'w')); json.dump(W, open('words.json', 'w'))
