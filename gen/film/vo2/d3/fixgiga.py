"""The recogniser hears "Giga Dex" as one word, so prep.py can only guess when it starts: measure it and write it into words.json."""
import json, os; os.environ['HF_HUB_OFFLINE'] = '1'; from faster_whisper import WhisperModel
H = os.path.dirname(os.path.abspath(__file__)) + '/../'; m = WhisperModel('small.en', device='cpu', compute_type='int8'); w = [x for s in m.transcribe(H + 'cut/exp2.wav', word_timestamps=True)[0] for x in s.words]; g = next(x for x in w if x.word.strip().lower().startswith('giga')); print([(x.word, round(x.start, 2), round(x.end, 2)) for x in w])
W = json.load(open(H + 'words.json')); a = next(x for x in w if x.word.strip().lower() == 'called').end
for x in W['exp2']:
    if x[2] == 'giga': x[0] = round(max(a, g.start), 3)
json.dump(W, open(H + 'words.json', 'w'))
