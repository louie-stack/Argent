"""python beats.py <bed.wav>: beat times and how strong each second is"""
import sys, librosa, numpy as np
for p in sys.argv[1:]:
    y, sr = librosa.load(p, sr=22050); t, b = librosa.beat.beat_track(y=y, sr=sr, tightness=400); b = librosa.frames_to_time(b, sr=sr); on = librosa.onset.onset_strength(y=y, sr=sr); T = librosa.times_like(on, sr=sr); pk = sorted(T[np.argsort(on)[-40:]]); g = [];
    for x in pk:
        if not g or x - g[-1] > .25: g.append(x)
    print(p, 'bpm', np.round(t, 2), 'first', np.round(b[:4], 2), 'step', round(float(np.median(np.diff(b))), 4), 'spread', round(float(np.std(np.diff(b))), 4)); print('  big hits', [round(float(x), 2) for x in g])
