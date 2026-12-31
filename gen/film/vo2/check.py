"""Listen back to the finished films: transcript against the script, silences, and how far the voice sits above the music."""
import json, re, subprocess as sp, sys, numpy as np, os
os.chdir(os.path.dirname(os.path.abspath(__file__))); from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8'); T = json.load(open('text.json')); O = {'trade': '^trade', 'earn': '^earn', 'launch': '^launch', 'exp': '^exp', 'different': '^(diff|hour|native|machine)'}
n = lambda s: re.sub('[^a-z]', '', s.lower().replace('90%', 'ninetypercent').replace('19%', 'nineteenpercent'))
for f in sys.argv[1:] or O:
    p = f'../../../v2/media/film_{f}.mp4'; raw = sp.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout; y = np.frombuffer(raw, np.float32)
    s, _ = m.transcribe(y, beam_size=5, word_timestamps=True); W = [w for g in s for w in g.words]; got = n(''.join(w.word for w in W)); want = n(''.join(v for k, v in T.items() if re.match(O[f], k)))
    import difflib; r = difflib.SequenceMatcher(None, got, want, False).ratio(); db = lambda a: 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9); sp_ = np.zeros(len(y), bool)
    for w in W: sp_[int(w.start * 16000):int(w.end * 16000)] = True
    g = [(round(W[i].end, 1), round(W[i + 1].start - W[i].end, 2)) for i in range(len(W) - 1) if W[i + 1].start - W[i].end > 1.0]
    print(f, 'match', round(r, 3), '| words', round(db(y[sp_]), 1), 'dB, between', round(db(y[~sp_]), 1), 'dB, peak', round(20 * np.log10(np.abs(y).max()), 1), '| gaps over 1s', g)
    if r < .985: print('   ', ' '.join(w.word for w in W))
