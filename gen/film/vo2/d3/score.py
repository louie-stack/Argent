"""Score takes: word-perfect, pitch movement, speed, longest pause. python score.py <dirs,comma>"""
import re, glob, sys, os, json, numpy as np, librosa
from faster_whisper import WhisperModel
from concurrent.futures import ThreadPoolExecutor
from lines import L
m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=3, num_workers=3)
def n(s): s = re.sub(r'[^a-z ]', '', s.lower().replace('19%', 'nineteen percent').replace('19 percent', 'nineteen percent').replace('-', ' ')); return s.replace('a r g', 'arg').replace('lit v m', 'litvm').replace('lit vm', 'litvm').replace('light vm', 'litvm').replace('thats', 'that is').replace('that is', 'thats').split()
def one(p):
    k = re.search(r'([a-z]+\d)_', os.path.basename(p)).group(1); y, sr = librosa.load(p, sr=16000); y, _ = librosa.effects.trim(y, top_db=35); D = len(y) / sr
    s, _ = m.transcribe(y, beam_size=5, word_timestamps=True); s = list(s); W = [w for g in s for w in g.words]; t = ' '.join(g.text.strip() for g in s)
    f0 = librosa.yin(y, fmin=60, fmax=300, sr=sr, frame_length=1024); e = librosa.feature.rms(y=y, frame_length=1024, hop_length=256)[0]; N = min(len(f0), len(e)); f0, e = f0[:N], e[:N]; q = f0[(e > .25 * e.max()) & (f0 < 290) & (f0 > 62)]; st = 12 * np.log2(q / np.median(q))
    gap = max([W[i + 1].start - W[i].end for i in range(len(W) - 1)] + [0]); print('.', end='', file=sys.stderr, flush=True); return k, p, n(t) == n(L[k]), round(float(np.std(st)), 2), round(D, 2), round(len(L[k].split()) / D, 2), round(gap, 2), t, round(float(np.exp(np.mean([w.probability for w in W and [w for w in W]] and np.log([w.probability + 1e-6 for w in W])))), 3)
fs = [f for d in sys.argv[1].split(',') for f in sorted(glob.glob(d + '/*.wav')) if len(sys.argv) < 3 or re.search(sys.argv[2], f)]
with ThreadPoolExecutor(3) as ex: R = list(ex.map(one, fs))
json.dump(R, open(f'score_{sys.argv[3] if len(sys.argv) > 3 else 0}.json', 'w'))
for k in L:
    print('##', k)
    for r in sorted([r for r in R if r[0] == k], key=lambda r: (-r[2], -r[3])): print(f'{r[1]:26} {"ok " if r[2] else "BAD"} pitch {r[3]:4} {r[4]:5}s {r[5]} w/s gap {r[6]} sure {r[8]}' + ('' if r[2] else ' | ' + r[7]))
