"""Pick one take per line: word-perfect (faster-whisper) first, then most natural pitch movement + a landing that falls."""
import re, glob, json, os, sys, numpy as np, librosa
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from faster_whisper import WhisperModel
from lines import L
m = WhisperModel('small.en', device='cpu', compute_type='int8')
norm = lambda s: re.sub(r"[^a-z ]", '', s.lower().replace('-', ' ').replace("'", '').replace('a r g', 'arg').replace('lit v m', 'litvm').replace('90%', 'ninety percent').replace('19%', 'nineteen percent').replace('light vm','litvm').replace('lit vm','litvm')).split()
def prosody(p):
    y, sr = librosa.load(p, sr=16000); yt, _ = librosa.effects.trim(y, top_db=35)
    f0, v, _ = librosa.pyin(yt, fmin=60, fmax=300, sr=sr, frame_length=1024); ok = v & ~np.isnan(f0)
    st = np.full_like(f0, np.nan); st[ok] = 12 * np.log2(f0[ok] / np.nanmedian(f0[ok])); n = len(st)
    tail = st[int(n * .75):]; head = st[int(n * .45):int(n * .75)]
    land = float(np.nanmean(head) - np.nanmean(tail[-max(3, len(tail) // 2):])) if np.isfinite(tail).sum() > 3 else 0.0
    return float(np.nanstd(st)), land, len(yt) / sr
D = os.environ.get('D', 'takes'); picks = json.load(open('picks.json')) if os.path.exists('picks.json') else {}
for k in (sys.argv[1:] or list(L)):
    rows = []
    for p in sorted(glob.glob(f'{D}/{k}_*.wav')):
        segs, _ = m.transcribe(p, beam_size=5); txt = ' '.join(s.text.strip() for s in segs)
        ok = norm(txt) == norm(L[k]); sd, land, d = prosody(p)
        rows.append((ok, sd + 0.25 * land, p, d, txt))
    rows.sort(key=lambda r: (r[0], r[1]), reverse=True)
    best = rows[0]; picks[k] = best[2]
    print(k, 'OK' if best[0] else 'NOT WORD-PERFECT', f'{best[3]:.2f}s', best[2], '|', best[4])
json.dump(picks, open('picks.json', 'w'), indent=1)
