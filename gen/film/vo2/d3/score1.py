"""One line at a time, light on the processor: python score1.py <voice> <line> [line..]; keeps results in score1.json"""
import sys, os, re, glob, json, warnings; warnings.filterwarnings('ignore'); os.environ['HF_HUB_OFFLINE'] = '1'
import numpy as np, soundfile as sf, scipy.signal as ss
from faster_whisper import WhisperModel
from lines import L
m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4); F = 'score1.json'; R = json.load(open(F)) if os.path.exists(F) else {}
n = lambda s: re.sub(r'[^a-z0-9]', '', s.lower().replace('90%', 'ninetypercent').replace('90 percent', 'ninetypercent').replace('19%', 'nineteenpercent').replace('19 percent', 'nineteenpercent').replace('1%', 'one').replace('5%', 'fivepercent').replace('5 percent', 'fivepercent').replace('6 months', 'sixmonths').replace('1 to', 'oneto'))
for k in sys.argv[2:]:
    for p in sorted(glob.glob(f'{sys.argv[1]}/{k}_*.wav')):
        if p in R: continue
        y, sr = sf.read(p); y = ss.resample_poly(y, 2, 3).astype('float32'); s, _ = m.transcribe(y, beam_size=5, word_timestamps=True); W = [w for g in s for w in g.words]; t = ''.join(w.word for w in W).strip()
        R[p] = [n(t) == n(L[k]), round(len(y) / 16000, 2), round(max([W[i + 1].start - W[i].end for i in range(len(W) - 1)] + [0]), 2), round(float(np.mean([w.probability for w in W])), 3), t]; json.dump(R, open(F, 'w'))
        print(os.path.basename(p), *R[p][:4], '' if R[p][0] else '| ' + t, flush=True)
